import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('public');
const brandMark='<span class="cv-static-brand"><img src="/favicon.svg" alt="" width="42" height="42" decoding="async"><span>Car<strong>plus</strong><small>VISTORIAS</small></span></span>';
const route='blog/checklist-compra-carro-usado-curitiba/index.html';
const canonical='https://www.carplusvistorias.com.br/blog/checklist-compra-carro-usado-curitiba';
const ids=['antes-de-ver-o-carro','documento-e-identificacao','estrutura-e-pintura','funcionamento-e-test-drive','depois-do-laudo'];
const labels=['Anúncio e histórico','Documento e identificação','Estrutura e pintura','Funcionamento e pneus','Laudo e negociação'];

export function prepareChecklist(html){
 if(html.includes('data-carplus-checklist')) return html;
 const article=html.match(/<article\b[^>]*>[\s\S]*?<\/article>/i)?.[0];
 if(!article) throw Error('Checklist: artigo não localizado');
 const heads=[...article.matchAll(/<h2\b[^>]*>([1-5])\.\s*([\s\S]*?)<\/h2>/gi)];
 if(heads.length!==5) throw Error('Checklist: são esperadas cinco etapas');
 const firstOther=article.indexOf('<section', heads[4].index+heads[4][0].length);
 if(firstOther<0) throw Error('Checklist: final das etapas não localizado');
 let intro=article.slice(0,heads[0].index)
  .replace(/<article\b[^>]*>/i,'<article class="cv-guide">')
  .replace(/<div class="max-w-4xl mx-auto">/i,'<div class="cv-guide-inner"><div class="cv-intro">')
  .replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/i,'')
  .replace(/<p\b[^>]*>(\s*<strong[^>]*>Resposta direta:)/i,'<p class="cv-lead">$1');
 const toc='<nav class="cv-toc" aria-label="Etapas do checklist"><strong>Vá direto ao ponto</strong><ol>'+labels.map((s,i)=>'<li><a href="#'+ids[i]+'"><span aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span> '+s+'</a></li>').join('')+'</ol></nav>';
 const cards=heads.map((match,i)=>{
   let content=article.slice(match.index+match[0].length,heads[i+1]?.index??firstOther);
   if(i===3){
     const photo=content.match(/<figure\b[^>]*>[\s\S]*?carplus-pneus-checklist\.webp[\s\S]*?<\/figure>/i)?.[0];
     if(!photo) throw Error('Checklist: foto autorizada não localizada');
     content='<div class="cv-media-grid"><div>'+content.replace(photo,'')+'</div>'+photo.replace(/<figure\b[^>]*>/i,'<figure class="cv-photo">')+'</div>';
   }
   return '<section class="cv-step" id="'+ids[i]+'" aria-labelledby="cv-heading-'+i+'"><h2 id="cv-heading-'+i+'"><span class="cv-index" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span>'+match[2]+'</h2>'+content+'</section>';
 }).join('');
 return html.replace(article,intro+'</div>'+toc+'<div class="cv-steps">'+cards+'</div>'+article.slice(firstOther))
  .replace(/<script\b[^>]*src=["']https:\/\/cdn\.tailwindcss\.com\/?["'][^>]*>\s*<\/script>/gi,'')
  .replace(/<script>\s*tailwind\.config\s*=[\s\S]*?<\/script>/i,'')
  .replace(/<body\b/i,'<body data-carplus-checklist')
  .replaceAll(canonical+'/',canonical);
}

export function refineLayout(root) {
 let n=0;
 function walk(dir){
  for(const e of fs.readdirSync(dir,{withFileTypes:true})){
   const f=path.join(dir,e.name);
   if(e.isDirectory()){if(!['images','assets','img'].includes(e.name))walk(f);continue;}
   if(!e.isFile()||!e.name.endsWith('.html'))continue;
   const html=fs.readFileSync(f,'utf8');
   if(!/<\/head>/i.test(html)||!/<main\b/i.test(html)||!/site-chrome\.css/.test(html)||/name=["']robots["'][^>]*noindex/i.test(html))continue;
   let next=path.relative(root,f).split(path.sep).join('/')===route?prepareChecklist(html):html;
   next = next.replace(/<img\b[^>]*src=["']https:\/\/img\.carplusvistorias\.com\.br\/carplus-vistorias-portao-logo\.png["'][^>]*>/gi,()=>brandMark);
   if(!next.includes('/carplus-layout.css'))next=next.replace(/<\/head>/i,'<link rel="stylesheet" href="/carplus-layout.css?v=20261215d"></head>');
   if(next!==html){fs.writeFileSync(f,next);n++;}
  }
 }
 walk(root);
 return n;
}
if (process.argv[1] && path.resolve(process.argv[1])===new URL(import.meta.url).pathname) console.log('Layout Carplus atualizado em',refineLayout(root),'páginas.');
