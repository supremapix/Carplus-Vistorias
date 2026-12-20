// Pré-renderiza o conteúdo da home em dist/index.html para que buscadores e
// robôs de IA que não executam JavaScript leiam o texto da página inicial.
// O React substitui esse HTML ao carregar (createRoot), então o visitante vê o mesmo conteúdo.
import fs from 'fs';
import path from 'path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { HelmetProvider } from 'react-helmet-async';
import App from '../src/App';

const file = path.resolve('dist/index.html');
try {
  const html = fs.readFileSync(file, 'utf8');
  const empty = '<div id="root"></div>';
  if (!html.includes(empty)) {
    console.log('Pré-renderização da home: raiz já preenchida, nada a fazer.');
  } else {
    const markup = renderToString(createElement(HelmetProvider, { context: {} }, createElement(App)));
    if (!markup.includes('Vistoria Cautelar') || !markup.includes('vistoria-cautelar-regional-')) {
      throw new Error('conteúdo esperado não encontrado no HTML renderizado');
    }
    fs.writeFileSync(file, html.replace(empty, () => '<div id="root">' + markup + '</div>'));
    console.log('Pré-renderização da home: ' + Math.round(markup.length / 1024) + ' KB de HTML inseridos em dist/index.html.');
  }
} catch (error) {
  // Não derruba a publicação: sem a pré-renderização a home continua funcionando como antes.
  console.warn('Aviso: pré-renderização da home não aplicada:', error instanceof Error ? error.message : error);
}
