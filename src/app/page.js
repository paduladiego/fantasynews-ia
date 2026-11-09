/**
 * Página principal de exibição da landing page inicial 'Em Breve'.
 *
 * Responsabilidade: Renderizar o cartão central com badge informativo, título principal e descrição introdutória do projeto.
 * Parâmetros: Nenhum.
 * Retorno: Elemento JSX contendo a marcação estrutural do site.
 * Efeitos colaterais: Nenhum.
 */
export default function HomePage() {
  return (
    <main className="container">
      <div className="content-card">
        <div className="badge">Fantasy News IA</div>
        <h1>EM BREVE</h1>
        <p>Inteligência artificial aplicada a notícias, análises e estratégias de fantasy game.</p>
      </div>
    </main>
  );
}

