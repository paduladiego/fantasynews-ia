import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '600', '800'],
  display: 'swap',
});

export const metadata = {
  title: 'Fantasy News IA - Em Breve',
  description:
    'Inteligência artificial aplicada a notícias, análises e estratégias de fantasy game.',
};

/**
 * Componente de layout raiz da aplicação.
 *
 * Responsabilidade: Configurar a fonte global (Inter), metadados base e encapsular a árvore de componentes da página.
 * Parâmetros:
 *  - props.children: Elementos filhos a serem renderizados no corpo da página.
 * Retorno: Elemento JSX correspondente ao documento HTML base.
 * Efeitos colaterais: Nenhum.
 */
export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
