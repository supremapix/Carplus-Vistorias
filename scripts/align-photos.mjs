import fs from 'node:fs';
import path from 'node:path';

const origin = 'https://www.carplusvistorias.com.br';
const brandCard = origin + '/images/carplus-identidade-og.png';
const oldPhotography = /(?:https?:\/\/img\.carplusvistorias\.com\.br\/(?![^ "'<>\]]*(?:logo|favicon))[^ "'<>\])]+?\.(?:png|jpg|jpeg|webp)|(?:https?:\/\/www\.carplusvistorias\.com\.br)?\/blog\/img\/capa-[a-z0-9-]+\.svg|\/images\/atendimento-vistoria\/quadro-[1-4]\.webp)/i;
const gradient = 'radial-gradient(ellipse at 80% 15%,#4c3417 0%,transparent 42%),linear-gradient(135deg,#09090b,#19191d 65%,#141113)';
const bgUtility = /(?:md:)?bg-\[url\(&?(?:quot;|#x27;|#39;|'|")?(https?:\/\/img\.carplusvistorias\.com\.br\/[^"\s'<>)]+?)(?:&quot;|&#x27;|&#39;|'|")?\)\]/gi;
const bgStyle = /url\(\s*(?:&quot;|&#x27;|&#39;|'|")?(https?:\/\/img\.carplusvistorias\.com\.br\/[^"\s'<>)]+?)(?:&quot;|&#x27;|&#39;|'|")?\s*\)/gi;
const legacyRef = /(?:https?:\/\/img\.carplusvistorias\.com\.br\/(?![^ "'<>]*(?:logo|favicon))[^ "'<>\])]+?\.(?:png|jpg|jpeg|webp)|(?:https?:\/\/www\.carplusvistorias\.com\.br)?\/blog\/img\/capa-[a-z0-9-]+\.svg|\/images\/atendimento-vistoria\/quadro-[1-4]\.webp)/gi;
const imgSrc = tag => tag.match(/\s(?:src|href)\s*=\s*(['"])(.*?)\1/i)?.[2] || '';

export function alignPhotos(html) {
  let injected = false;
  let result = html.replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/gi, f => {
    const tag = [...f.matchAll(/<img\b[^>]*>/gi)];
    if (tag.length !== 1 || !oldPhotography.test(imgSrc(tag[0][0]))) return f;
    const text = f.replace(/<img\b[^>]*>/gi,'').replace(/<[^>]+>/g,'').trim();
    return !text || /^(imagem|foto|ilustração)\s/i.test(text) ? '' : f;
  });
  result = result.replace(/<img\b[^>]*>|<link\b[^>]*\bas=(?:"image"|'image')[^>]*>/gi,
    tag => oldPhotography.test(imgSrc(tag)) ? '' : tag);
  result = result.replace(bgUtility, (m, u) => {
    if (!oldPhotography.test(u)) return m;
    injected = true;
    return 'carplus-static-sem-foto';
  });
  result = result.replace(bgStyle, (m,u) => oldPhotography.test(u) ? gradient : m);
  result = result.replace(/<meta\b[^>]*>/gi, tag => {
    if (!/\b(?:property|name)=['"](?:og:image|twitter:image)(?:['"]|\b)/i.test(tag)) return tag;
    if (/\bog:image:(?:width|height|alt)['"]/i.test(tag)) return '';
    return tag.replace(legacyRef,brandCard);
  });
  result = result.replace(/<script\b[^>]*type=['"]application\/ld\+json['"][^>]*>[\s\S]*?<\/script>/gi, tag => tag.replace(legacyRef,brandCard));
  if (injected && !result.includes('id="carplus-static-photo-style"')) {
    result = result.replace(/<\/head>/i, '<style id="carplus-static-photo-style">.carplus-static-sem-foto{background-image:'+gradient+'}</style></head>');
  }
  return result;
}
export function alignPublishedPhotos(root) {
  let pages = 0;
  function visit(dir) {
    for (const entry of fs.readdirSync(dir,{withFileTypes:true})) {
      const f=path.join(dir,entry.name);
      if(entry.isDirectory())visit(f);
      if(!entry.isFile() || !entry.name.endsWith('.html'))continue;
      const original=fs.readFileSync(f,'utf8'),edited=alignPhotos(original);
      if(original!==edited){fs.writeFileSync(f,edited);pages++;}
    }
  }
  visit(root);
  return pages;
}
if (process.argv[1] && new URL(import.meta.url).pathname === path.resolve(process.argv[1])) {
  console.log('Fotos editoriais selecionadas: '+alignPublishedPhotos(path.resolve('public'))+' páginas ajustadas.');
}
