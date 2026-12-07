import { Suspense } from 'react';
import ConfettiEffect from '@/components/ConfettiEffect';

const TABNEWS_CONTENTS_ENDPOINT =
  'https://www.tabnews.com.br/api/v1/contents?strategy=new&page=1&per_page=1';
const REVALIDATE_INTERVAL_SECONDS = 300;
const REQUEST_TIMEOUT_MS = 3000;
const FALLBACK_TOTAL_CONTENTS = '0000';

const ptBrNumberFormatter = new Intl.NumberFormat('pt-BR');

const tabNewsFallback = (
  <p className="tabnews-highlight" aria-busy="true">
    Será tão grande quanto os <strong>...</strong> postagens do TabNews.
  </p>
);

/**
 * Consulta a quantidade total de conteúdos públicos na API do TabNews.
 *
 * Responsabilidade: Consultar o endpoint público do TabNews com timeout controlado e extrair o cabeçalho X-Pagination-Total-Rows.
 * Parâmetros: Nenhum.
 * Retorno: Promise<string> com o total formatado em pt-BR ou FALLBACK_TOTAL_CONTENTS em caso de indisponibilidade.
 * Efeitos colaterais: Executa requisição HTTP GET no servidor com revalidação ISR configurada.
 * Regras de negócio: Aplica timeout de 3000ms e cache com revalidação a cada 300 segundos; retorna valor padrão seguro em falhas.
 */
async function getTabNewsTotalContents() {
  try {
    const response = await fetch(TABNEWS_CONTENTS_ENDPOINT, {
      next: { revalidate: REVALIDATE_INTERVAL_SECONDS },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      return FALLBACK_TOTAL_CONTENTS;
    }

    const totalRowsHeader = response.headers.get('x-pagination-total-rows');
    if (!totalRowsHeader) {
      return FALLBACK_TOTAL_CONTENTS;
    }

    const totalRows = Number(totalRowsHeader);
    if (!Number.isFinite(totalRows) || totalRows < 0) {
      return FALLBACK_TOTAL_CONTENTS;
    }

    return ptBrNumberFormatter.format(totalRows);
  } catch (error) {
    console.error('Erro ao consultar API do TabNews:', error);
    return FALLBACK_TOTAL_CONTENTS;
  }
}

/**
 * Componente assíncrono responsável por buscar e renderizar a métrica do TabNews.
 *
 * Responsabilidade: Aguardar a contagem de postagens de forma isolada dentro de um limite Suspense.
 * Parâmetros: Nenhum.
 * Retorno: Promise<JSX.Element> contendo o destaque numérico do TabNews.
 * Efeitos colaterais: Executa busca de dados assíncrona no servidor.
 * Regras de negócio: Mantém a latência da API externa isolada para evitar bloqueio do HTML inicial da página.
 */
async function TabNewsMetric() {
  const totalContents = await getTabNewsTotalContents();

  return (
    <p className="tabnews-highlight">
      Será tão grande quanto os <strong>{totalContents}</strong> postagens do
      TabNews.
    </p>
  );
}

/**
 * Página principal de exibição da landing page inicial 'Em Breve'.
 *
 * Responsabilidade: Renderizar imediatamente a estrutura estática principal e realizar streaming da métrica do TabNews via Suspense.
 * Parâmetros: Nenhum.
 * Retorno: Elemento JSX contendo a estrutura da página.
 * Efeitos colaterais: Nenhum (Server Component síncrono).
 * Regras de negócio: Prioriza o carregamento imediato do conteúdo acima da dobra (LCP) antes da resolução de APIs externas.
 */
export default function HomePage() {
  return (
    <>
      <ConfettiEffect />
      <main className="container">
        <div className="content-card">
          <div className="badge">Fantasy News IA</div>
          <h1>HOME QUEBRADA DE PROPÓSITO</h1>
          <p>
            Estamos neste exato momento reconstruindo o FantasyNews. Um lugar na
            internet para quem de consumir conteúdos com valor e criatividade.
          </p>
          <Suspense fallback={tabNewsFallback}>
            <TabNewsMetric />
          </Suspense>
        </div>
      </main>
    </>
  );
}
