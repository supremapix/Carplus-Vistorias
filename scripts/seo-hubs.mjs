// Hubs regionais de vistoria cautelar + reforço semântico das páginas locais.
// Roda depois de scripts/generate-seo.ts (que gera as páginas de bairro a partir do template)
// e antes dos scripts de convite de avaliação, fotos e layout. Idempotente.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const PUB = path.join(root, 'public');
const SITE = 'https://www.carplusvistorias.com.br';
const ORG_ID = SITE + '/#organization';
const WA = 'https://wa.me/5541988740258';
const PHONE = '(41) 98874-0258';
const ADDRESS = 'Av. Presidente Arthur da Silva Bernardes, 1323';
const ROUTE = 'https://www.google.com/maps/dir/?api=1&amp;destination=Av.+Presidente+Arthur+da+Silva+Bernardes,+1323,+Port%C3%A3o,+Curitiba,+PR';
const data = JSON.parse(fs.readFileSync(path.join(root, 'src', 'regioes.json'), 'utf8'));

const read = f => fs.readFileSync(path.join(PUB, f), 'utf8');
const exists = f => fs.existsSync(path.join(PUB, f));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = s => String(s).replace(/<[^>]+>/g, '');

// Nome e preposição de cada localidade, a partir do mapa do site (mesma fonte do generate-seo).
const names = {};
for (const m of read('mapa-do-site.html').matchAll(/href="\/vistoria-cautelar-([^".]+?)(?:\.html)?"[^>]*>Vistoria ([^<]+)<\/a>/g)) {
  if (names[m[1]]) continue;
  const label = m[2].trim();
  const pm = label.match(/^(no|na|nas|nos|em) (.+)$/);
  names[m[1]] = { prep: pm ? pm[1] : 'em', name: (pm ? pm[2] : label).replace(/\s*\(região\)$/, '') };
}
names.portao ||= { prep: 'no', name: 'Portão' };
const nm = s => names[s]?.name || s;
const loc = s => names[s] ? names[s].prep + ' ' + names[s].name : s;
const perto = s => ({ no: 'do', na: 'da', nas: 'das', nos: 'dos' }[names[s]?.prep] || 'de') + ' ' + nm(s);
const article = s => ({ no: 'O', na: 'A', nas: 'As', nos: 'Os' }[names[s]?.prep] || '');
const listPt = arr => arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];

const regionBySlug = {};
for (const r of data.regionais) for (const b of r.bairros) regionBySlug[b] = r;
const regionOf = s => regionBySlug[s] || regionBySlug[data.localidades[s]] || null;
const isCity = s => data.rmc.includes(s);
const hubSlug = r => 'vistoria-cautelar-regional-' + r.slug;
const RMC_HUB = 'vistoria-cautelar-regiao-metropolitana';
const pageUrl = s => SITE + '/vistoria-cautelar-' + s;
const href = s => '/vistoria-cautelar-' + s;

// Artigo local do blog, quando existir (escrito pela rotina de conteúdo).
const blogDirs = fs.existsSync(path.join(PUB, 'blog')) ? fs.readdirSync(path.join(PUB, 'blog')) : [];
const blogFor = s => blogDirs.find(d => d === 'vistoria-cautelar-no-' + s + '-curitiba' || d === 'vistoria-cautelar-' + s || d === 'vistoria-cautelar-na-' + s + '-curitiba')
  || (s === 'alto-boqueirado' && blogDirs.includes('vistoria-cautelar-no-alto-boqueirao-curitiba') ? 'vistoria-cautelar-no-alto-boqueirao-curitiba' : null);

// ---------- blocos de HTML ----------
const C = {
  section: 'py-12 md:py-16 px-4 md:px-8 border-b border-zinc-800',
  h2: 'text-2xl md:text-3xl font-display font-bold text-white',
  p: 'text-base md:text-lg text-zinc-300 leading-relaxed',
  a: 'text-primary underline underline-offset-4',
  card: 'p-5 rounded-xl bg-zinc-900',
  h3: 'font-bold text-white text-xl mb-3'
};
const P = t => `<p class="${C.p}">${t}</p>`;
const sec = (id, title, body) => `<section${id ? ` id="${id}"` : ''} class="${C.section}"><div class="max-w-5xl mx-auto space-y-5"><h2 class="${C.h2}">${title}</h2>${body}</div></section>`;
const linkList = items => `<ul class="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">${items.map(([u, t]) => `<li><a class="flex min-h-11 items-center rounded-lg border border-zinc-700 px-4 py-2 text-base font-semibold text-white hover:border-primary hover:text-primary" href="${u}">${esc(t)}</a></li>`).join('')}</ul>`;
const crumbs = items => `<nav aria-label="Você está em" class="text-sm text-zinc-400"><ol class="flex flex-wrap gap-x-2 gap-y-1">${items.map(([u, t], i) => `<li>${i ? '<span aria-hidden="true" class="mr-2">›</span>' : ''}${u ? `<a class="${C.a}" href="${u}">${esc(t)}</a>` : `<span aria-current="page" class="text-zinc-200">${esc(t)}</span>`}</li>`).join('')}</ol></nav>`;
const ctas = origem => `<div class="flex flex-wrap gap-3"><a class="inline-flex min-h-12 items-center justify-center rounded-lg bg-emerald-700 px-6 py-3 font-bold text-white hover:bg-emerald-600" href="${WA}?text=${encodeURIComponent('Olá! Quero agendar uma vistoria cautelar (' + origem + ').')}" data-track-location="hub_regional" data-service="Vistoria Cautelar">Agendar pelo WhatsApp · ${PHONE}</a><a class="inline-flex min-h-12 items-center rounded-lg border border-zinc-600 px-6 py-3 font-semibold text-white hover:bg-zinc-800" href="tel:+5541988740258">Ligar</a><a class="inline-flex min-h-12 items-center rounded-lg border border-zinc-600 px-6 py-3 font-semibold text-white hover:bg-zinc-800" href="${ROUTE}" target="_blank" rel="noopener noreferrer">Rota até a base do Portão</a></div>`;

function checklistSection(where) {
  return sec('o-que-a-vistoria-confere', `O que a vistoria cautelar confere no carro usado ${esc(where)}`,
    P('A vistoria cautelar é a avaliação feita antes de comprar ou vender um veículo usado. O laudo registra o que foi observado na identificação, na estrutura, na pintura e no histórico disponível do carro, para você negociar sabendo o que está levando.') +
    `<div class="grid md:grid-cols-2 gap-6">` +
    `<article class="${C.card}"><h3 class="${C.h3}">Identificação do veículo</h3>${P('Conferência das numerações de chassi e de motor e dos demais identificadores, comparadas com o documento do carro.')}</article>` +
    `<article class="${C.card}"><h3 class="${C.h3}">Estrutura</h3>${P('Avaliação de pontos estruturais como chassi e longarinas, onde reparos de colisão costumam deixar sinais.')}</article>` +
    `<article class="${C.card}"><h3 class="${C.h3}">Pintura e lataria</h3>${P('Medição com espessímetro digital para indicar peças repintadas, e a leitura de cada apontamento no contexto do veículo.')}</article>` +
    `<article class="${C.card}"><h3 class="${C.h3}">Histórico</h3>${P('Consulta às bases disponíveis sobre leilão, sinistro, roubo e furto e pendências. Pergunte à equipe quais bases são consultadas.')}</article></div>` +
    P(`A vistoria cautelar não é avaliação mecânica nem garantia contra defeitos futuros, e não substitui a vistoria de transferência exigida pelo Detran-PR. Veja <a class="${C.a}" href="/blog/vistoria-cautelar-x-vistoria-de-transferencia/">a diferença entre vistoria cautelar e de transferência</a>, <a class="${C.a}" href="/blog/como-ler-o-laudo-cautelar/">como ler o laudo cautelar</a> e <a class="${C.a}" href="/blog/carro-de-leilao-vistoria-cautelar/">o que a vistoria revela em carro de leilão</a>.`));
}

const faqHtml = qs => qs.map(([q, a]) => `<details class="rounded-xl border border-zinc-700 bg-zinc-900 p-5"><summary class="cursor-pointer font-bold text-white text-lg">${esc(q)}</summary><p class="mt-4 text-zinc-300 leading-relaxed">${esc(a)}</p></details>`).join('\n');
const faqLd = qs => qs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }));

const business = () => ({
  '@type': 'AutomotiveBusiness', '@id': ORG_ID, name: 'Carplus Vistorias', url: SITE + '/',
  telephone: '+55-41-98874-0258', email: 'laudo@carplusvistorias.com.br',
  image: SITE + '/images/carplus-identidade-og.png',
  address: { '@type': 'PostalAddress', streetAddress: ADDRESS, addressLocality: 'Curitiba', addressRegion: 'PR', postalCode: '80320-300', addressCountry: 'BR' },
  geo: { '@type': 'GeoCoordinates', latitude: -25.4636458, longitude: -49.300298 },
  sameAs: ['https://www.instagram.com/carpluscwb/']
});
const ld = obj => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;
const curitiba = { '@type': 'City', name: 'Curitiba', containedInPlace: { '@type': 'State', name: 'Paraná' } };

// ---------- shell (cabeçalho e rodapé do site) ----------
function shell() {
  const base = read('vistoria-cautelar-agua-verde.html');
  const i = base.indexOf('<main'), j = base.indexOf('</main>');
  if (i < 0 || j < 0) throw new Error('Shell sem <main>');
  return { pre: base.slice(0, i), post: base.slice(j + 7) };
}
function head(pre, { title, description, canonical, ldBlocks }) {
  let h = pre.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '');
  h = h.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${canonical}">`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(description)}" />`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${canonical}">`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(title)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(description)}" />`);
  return h.replace('</head>', ldBlocks.join('\n') + '\n</head>');
}
function save(slug, html) {
  if ((html.match(/<h1\b/g) || []).length !== 1) throw new Error('H1 inválido: ' + slug);
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  fs.mkdirSync(path.join(PUB, slug), { recursive: true });
  fs.writeFileSync(path.join(PUB, slug, 'index.html'), html);
  fs.writeFileSync(path.join(PUB, slug + '.html'), html);
}

// ---------- hubs ----------
function otherHubs(current) {
  return linkList([
    ...data.regionais.filter(r => r.slug !== current).map(r => ['/' + hubSlug(r), 'Regional ' + r.nome]),
    ...(current === 'rmc' ? [] : [['/' + RMC_HUB, 'Região Metropolitana de Curitiba']]),
    ['/vistoria-cautelar-curitiba', 'Guia de vistoria cautelar em Curitiba']
  ]);
}
function buildRegionalHub(r, sh) {
  const slug = hubSlug(r), url = SITE + '/' + slug;
  const bairros = r.bairros.filter(b => names[b]);
  const locais = Object.keys(data.localidades).filter(l => names[l] && r.bairros.includes(data.localidades[l]));
  const title = `Vistoria Cautelar na Regional ${r.nome}, Curitiba | Carplus Vistorias`;
  const description = `Vistoria cautelar para quem compra carro usado na Regional ${r.nome} de Curitiba (${listPt(bairros.slice(0, 4).map(nm))}): estrutura, pintura, chassi e histórico. Base no Portão. ${PHONE}.`;
  const faqs = [
    [`Onde fazer vistoria cautelar na Regional ${r.nome}?`, `A Carplus Vistorias atende na base do Portão, na ${ADDRESS}, em Curitiba. Quem está em ${listPt(bairros.slice(0, 3).map(nm))} ou em outro bairro da Regional ${r.nome} agenda pelo WhatsApp ${PHONE} e leva o carro à base no horário combinado.`],
    [`A Carplus vai até o carro na Regional ${r.nome}?`, `O atendimento é feito na base do Portão, sem taxa de deslocamento. Se o veículo precisar ser vistoriado fora da região do Portão, consulte antes a disponibilidade e o valor da taxa.`],
    ['Quanto custa a vistoria cautelar?', 'O valor depende do veículo e do serviço escolhido. Informe modelo, ano e finalidade pelo WhatsApp para receber o orçamento e confirmar o que está incluído antes de agendar.'],
    ['A vistoria cautelar substitui a vistoria de transferência?', 'Não. A vistoria cautelar informa a decisão de compra ou venda. A vistoria de transferência é outro procedimento, exigido pelo Detran-PR para transferir a propriedade.']
  ];
  const main = `<main class="pt-[76px] sm:pt-[88px] lg:pt-[104px]" data-carplus-hub="${r.slug}">
<section class="relative py-16 md:py-24 px-4 md:px-8 bg-zinc-950 border-b border-zinc-800"><div class="max-w-5xl mx-auto space-y-6">
${crumbs([['/', 'Início'], ['/vistoria-cautelar-curitiba', 'Vistoria cautelar em Curitiba'], [null, 'Regional ' + r.nome]])}
<p class="text-primary font-bold uppercase tracking-wide">Carplus Vistorias · Base no Portão</p>
<h1 class="text-3xl md:text-5xl font-display font-black text-white">Vistoria cautelar na Regional ${esc(r.nome)}, em Curitiba</h1>
${P(`A Regional ${esc(r.nome)} reúne ${esc(r.resumo)}. Para quem vai comprar ou vender um carro usado nesses ${bairros.length} bairros, a Carplus Vistorias faz a vistoria cautelar na base do Portão, na ${ADDRESS}: conferência de chassi e motor, avaliação de estrutura e pintura e consulta do histórico disponível.`)}
${r.slug === 'portao' ? P('A base da Carplus fica dentro desta regional, no bairro Portão.') : P('Escolha o seu bairro abaixo para ver as orientações de agendamento e combine pelo WhatsApp o horário de levar o carro à base.')}
${ctas('Regional ' + r.nome)}
</div></section>
${sec('bairros', `Bairros da Regional ${esc(r.nome)} atendidos na base do Portão`, linkList(bairros.map(b => [href(b), 'Vistoria cautelar ' + loc(b)])) + (locais.length ? `<h3 class="${C.h3} mt-6">Localidades conhecidas pelo nome popular</h3>` + linkList(locais.map(l => [href(l), `${nm(l)} (${nm(data.localidades[l])})`])) : '') + P(`<small class="text-zinc-400">Divisão por regionais conforme ${esc(data.fonte)}.</small>`))}
${checklistSection('na Regional ' + r.nome)}
${sec('como-agendar', 'Como agendar a vistoria cautelar', `<ol class="list-decimal pl-6 space-y-3 ${C.p}"><li>Chame a Carplus no WhatsApp ${PHONE} e informe modelo, ano, finalidade (compra ou venda) e o bairro onde o carro está.</li><li>Confirme o escopo, o orçamento e os documentos que precisam ser apresentados.</li><li>Combine com o vendedor quem leva o carro à base do Portão e em que horário.</li><li>Ao receber o laudo, peça explicação sobre cada apontamento antes de fechar negócio.</li></ol>`)}
${sec('outras-regioes', 'Vistoria cautelar em outras regiões', otherHubs(r.slug))}
${sec('perguntas', `Dúvidas sobre vistoria cautelar na Regional ${esc(r.nome)}`, faqHtml(faqs))}
</main>`;
  const graph = {
    '@context': 'https://schema.org', '@graph': [
      business(),
      { '@type': 'Service', '@id': url + '#servico', name: `Vistoria cautelar na Regional ${r.nome}, Curitiba`, serviceType: 'Vistoria cautelar veicular', url, provider: { '@id': ORG_ID },
        areaServed: bairros.map(b => ({ '@type': 'Place', name: nm(b) + ', Curitiba', containedInPlace: curitiba })) },
      { '@type': 'CollectionPage', '@id': url, url, name: title, about: { '@id': url + '#servico' },
        mainEntity: { '@type': 'ItemList', itemListElement: bairros.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: 'Vistoria cautelar ' + loc(b), url: pageUrl(b) })) } },
      { '@type': 'BreadcrumbList', itemListElement: [['Início', SITE + '/'], ['Vistoria cautelar em Curitiba', SITE + '/vistoria-cautelar-curitiba'], ['Regional ' + r.nome, url]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) },
      { '@type': 'FAQPage', mainEntity: faqLd(faqs) }
    ]
  };
  save(slug, head(sh.pre, { title, description, canonical: url, ldBlocks: [ld(graph)] }) + main + '\n' + sh.post);
}
function buildRmcHub(sh) {
  const url = SITE + '/' + RMC_HUB;
  const cities = data.rmc.filter(c => names[c]);
  const title = 'Vistoria Cautelar na Região Metropolitana de Curitiba | Carplus';
  const description = `Vistoria cautelar para quem compra carro usado em ${listPt(cities.slice(0, 4).map(nm))} e outras cidades da Grande Curitiba. Base no Portão, Curitiba. ${PHONE}.`;
  const faqs = [
    ['A Carplus tem unidade nas cidades da região metropolitana?', `Não. O atendimento é na base do Portão, na ${ADDRESS}, em Curitiba. Quem vem de ${listPt(cities.slice(0, 3).map(nm))} ou de outra cidade agenda pelo WhatsApp e leva o carro até a base.`],
    ['Posso pedir a vistoria no local onde o carro está?', 'Fora da região do Portão o deslocamento tem taxa e depende de disponibilidade. Consulte antes pelo WhatsApp, informando a cidade e o endereço do veículo.'],
    ['O que levar no dia da vistoria cautelar?', 'Leve o veículo e o documento do carro. Confirme com a equipe, no agendamento, se é preciso apresentar mais algum documento.'],
    ['A vistoria cautelar substitui a vistoria de transferência?', 'Não. A vistoria de transferência é exigida pelo Detran-PR para transferir a propriedade. A cautelar serve para decidir a compra ou a venda.']
  ];
  const main = `<main class="pt-[76px] sm:pt-[88px] lg:pt-[104px]" data-carplus-hub="rmc">
<section class="relative py-16 md:py-24 px-4 md:px-8 bg-zinc-950 border-b border-zinc-800"><div class="max-w-5xl mx-auto space-y-6">
${crumbs([['/', 'Início'], ['/vistoria-cautelar-curitiba', 'Vistoria cautelar em Curitiba'], [null, 'Região Metropolitana']])}
<p class="text-primary font-bold uppercase tracking-wide">Carplus Vistorias · Base no Portão</p>
<h1 class="text-3xl md:text-5xl font-display font-black text-white">Vistoria cautelar na Região Metropolitana de Curitiba</h1>
${P(`Muita compra de carro usado em Curitiba envolve um vendedor de ${listPt(cities.slice(0, 5).map(nm))} ou outra cidade da Grande Curitiba. A Carplus Vistorias faz a vistoria cautelar na base do Portão, em Curitiba: conferência de chassi e motor, avaliação de estrutura e pintura e consulta do histórico disponível do veículo.`)}
${ctas('Região Metropolitana')}
</div></section>
${sec('cidades', 'Cidades da Grande Curitiba com orientação de agendamento', linkList(cities.map(c => [href(c), 'Vistoria cautelar ' + loc(c)])))}
${checklistSection('na Grande Curitiba')}
${sec('outras-regioes', 'Vistoria cautelar nas regionais de Curitiba', otherHubs('rmc'))}
${sec('perguntas', 'Dúvidas de quem vem da região metropolitana', faqHtml(faqs))}
</main>`;
  const graph = { '@context': 'https://schema.org', '@graph': [
    business(),
    { '@type': 'Service', '@id': url + '#servico', name: 'Vistoria cautelar na Região Metropolitana de Curitiba', serviceType: 'Vistoria cautelar veicular', url, provider: { '@id': ORG_ID },
      areaServed: cities.map(c => ({ '@type': 'City', name: nm(c), containedInPlace: { '@type': 'State', name: 'Paraná' } })) },
    { '@type': 'CollectionPage', '@id': url, url, name: title, about: { '@id': url + '#servico' },
      mainEntity: { '@type': 'ItemList', itemListElement: cities.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: 'Vistoria cautelar ' + loc(c), url: pageUrl(c) })) } },
    { '@type': 'BreadcrumbList', itemListElement: [['Início', SITE + '/'], ['Vistoria cautelar em Curitiba', SITE + '/vistoria-cautelar-curitiba'], ['Região Metropolitana', url]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) },
    { '@type': 'FAQPage', mainEntity: faqLd(faqs) }
  ] };
  save(RMC_HUB, head(sh.pre, { title, description, canonical: url, ldBlocks: [ld(graph)] }) + main + '\n' + sh.post);
}

// ---------- páginas locais (bairros, localidades e cidades) ----------
const TPL_H1 = '>Vistoria cautelar para clientes de ';
function neighbors(s) {
  const r = regionOf(s);
  if (isCity(s)) {
    return sec('perto-de-voce', `Vistoria cautelar em outras cidades da Grande Curitiba`,
      linkList(data.rmc.filter(c => c !== s && names[c]).map(c => [href(c), 'Vistoria cautelar ' + loc(c)])) +
      P(`Veja também a página da <a class="${C.a}" href="/${RMC_HUB}">Região Metropolitana de Curitiba</a> e o <a class="${C.a}" href="/vistoria-cautelar-curitiba">guia de vistoria cautelar em Curitiba</a>.`));
  }
  if (!r) {
    return sec('perto-de-voce', 'Vistoria cautelar por região de Curitiba', otherHubs(''));
  }
  const parent = data.localidades[s];
  const sib = r.bairros.filter(b => b !== s && names[b]);
  return sec('perto-de-voce', `Bairros vizinhos na Regional ${esc(r.nome)}`,
    (parent ? P(`${esc(nm(s))} é um nome popular de localidade no bairro <a class="${C.a}" href="${href(parent)}">${esc(nm(parent))}</a>.`) : '') +
    linkList(sib.map(b => [href(b), 'Vistoria cautelar ' + loc(b)])) +
    P(`Veja todos os bairros da <a class="${C.a}" href="/${hubSlug(r)}">Regional ${esc(r.nome)}</a>, as outras regiões no <a class="${C.a}" href="/vistoria-cautelar-curitiba">guia de vistoria cautelar em Curitiba</a> e a página da <a class="${C.a}" href="/vistoria-cautelar-portao">base no Portão</a>.`));
}
function enhanceLocal(s, file) {
  let h = fs.readFileSync(file, 'utf8');
  if (!h.includes(TPL_H1) || h.includes('data-carplus-local="v2"')) return false;
  const n = nm(s), L = loc(s), r = regionOf(s), city = isCity(s);
  const where = city ? L : `${L}, Curitiba`;
  let title = `Vistoria Cautelar ${L} | Agende na Carplus, Portão`;
  if (title.length > 66) title = `Vistoria Cautelar ${L} | Carplus Vistorias`;
  const description = `Vistoria cautelar ${where}: chassi, motor, estrutura, pintura e histórico de leilão, sinistro e roubo antes de comprar o usado. Base no Portão. ${PHONE}.`;
  const metaReplace = (re, val) => { h = h.replace(re, val); };
  metaReplace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  metaReplace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(description)}">`);
  metaReplace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(title)}" />`);
  metaReplace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(description)}" />`);
  metaReplace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(title)}" />`);
  metaReplace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(description)}" />`);
  // H1 e abertura
  h = h.replace(new RegExp('(<h1[^>]*>)Vistoria cautelar para clientes de [^<]*(</h1>)'), `$1Vistoria cautelar ${esc(where)}$2`);
  const regionText = city ? `${esc(n)} faz parte da Região Metropolitana de Curitiba. ` :
    r ? (data.localidades[s] ? `${esc(n)} fica no bairro ${esc(nm(data.localidades[s]))}, na Regional ${esc(r.nome)} de Curitiba. ` :
      `${article(s)} ${esc(n)} faz parte da Regional ${esc(r.nome)} de Curitiba, ao lado de ${esc(listPt(r.bairros.filter(b => b !== s && names[b]).slice(0, 4).map(nm)))}. `) : '';
  h = h.replace(/<p class="text-base md:text-lg text-zinc-300 leading-relaxed">Para quem negocia um veículo em [^<]*<\/p>/,
    () => P(`Vai comprar ou vender um carro usado ${esc(L)}? ${regionText}A Carplus Vistorias faz a vistoria cautelar na base do Portão, em Curitiba: conferência de chassi, motor e demais identificadores, avaliação de estrutura e pintura com espessímetro e consulta do histórico disponível (leilão, sinistro, roubo e furto, pendências). Confirme o escopo, o valor e o horário pelo WhatsApp antes de levar o veículo.`));
  // breadcrumb visível
  const trail = city ? [['/', 'Início'], ['/' + RMC_HUB, 'Região Metropolitana'], [null, n]]
    : r ? [['/', 'Início'], ['/vistoria-cautelar-curitiba', 'Vistoria cautelar em Curitiba'], ['/' + hubSlug(r), 'Regional ' + r.nome], [null, n]]
      : [['/', 'Início'], ['/vistoria-cautelar-curitiba', 'Vistoria cautelar em Curitiba'], [null, n]];
  h = h.replace('<p class="text-primary font-bold uppercase tracking-wide">Carplus Vistorias · Portão</p>', () => crumbs(trail) + '\n<p class="text-primary font-bold uppercase tracking-wide" data-carplus-local="v2">Carplus Vistorias · Portão</p>');
  // títulos com preposição correta
  h = h.replaceAll('para quem compra no ' + n + '</h2>', 'para quem compra ' + esc(L) + '</h2>');
  h = h.replace(`<h2 class="${C.h2}">Dúvidas sobre vistoria cautelar em Curitiba</h2>`, `<h2 class="${C.h2}">Dúvidas sobre vistoria cautelar ${esc(L)}</h2>`);
  // bloco semântico depois da seção de avaliação
  h = h.replace(/(<section id="avaliacao"[\s\S]*?<\/section>)/, (m) => m + '\n' + checklistSection(L));
  // artigo local do blog
  const post = blogFor(s);
  const postBlock = post ? P(`Leia também o guia <a class="${C.a}" href="/blog/${post}/">vistoria cautelar ${esc(L)}</a>, com orientações para quem compra carro usado na região.`) : '';
  // vizinhos antes do passo a passo / FAQ
  const anchor = h.includes('<!-- carplus-hq-start -->') ? '<!-- carplus-hq-start -->' : '<section id="perguntas"';
  h = h.replace(anchor, () => neighbors(s).replace('</div></section>', postBlock + '</div></section>') + '\n' + anchor);
  // perguntas locais (HTML + JSON-LD)
  const extra = [
    [`Onde fazer vistoria cautelar perto ${perto(s)}?`, `A base da Carplus Vistorias fica na ${ADDRESS}, no Portão, em Curitiba. Quem está ${L} agenda pelo WhatsApp ${PHONE} e leva o carro à base no horário combinado. Fora da região do Portão, o deslocamento tem taxa: consulte antes.`],
    [`O que a vistoria cautelar avalia num carro usado ${L}?`, 'A identificação do veículo (chassi, motor e demais numerações), a estrutura, a pintura e o histórico disponível sobre leilão, sinistro, roubo e furto e pendências. Não inclui avaliação mecânica nem garante ausência de defeitos futuros.']
  ];
  h = h.replace(/(<section id="perguntas"[\s\S]*?)(<\/div><\/section>)/, (m, a, b) => a + '\n' + faqHtml(extra) + b);
  h = h.replace(/("@type": "FAQPage", "mainEntity": \[)/, (m) => m + faqLd(extra).map(q => JSON.stringify(q)).join(', ') + ', ');
  // schema principal da página
  const url = pageUrl(s);
  const place = city ? { '@type': 'City', name: n, containedInPlace: { '@type': 'State', name: 'Paraná' } } : { '@type': 'Place', name: n + ', Curitiba', containedInPlace: curitiba };
  const crumbLd = trail.map(([u, t], i) => ({ '@type': 'ListItem', position: i + 1, name: t === n ? 'Vistoria cautelar ' + L : t, item: u ? SITE + (u === '/' ? '/' : u) : url }));
  const main = { '@context': 'https://schema.org', '@graph': [
    business(),
    { '@type': 'Service', '@id': url + '#servico', name: 'Vistoria cautelar ' + where, serviceType: 'Vistoria cautelar veicular', url, provider: { '@id': ORG_ID }, areaServed: place,
      description: 'Conferência de chassi e motor, avaliação de estrutura e pintura e consulta do histórico disponível do veículo, na base do Portão, em Curitiba.' },
    { '@type': 'BreadcrumbList', itemListElement: crumbLd }
  ] };
  h = h.replace(/<script type="application\/ld\+json">\[[\s\S]*?<\/script>/, () => ld(main));
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
  fs.writeFileSync(file, h);
  return true;
}

// ---------- blocos nas páginas centrais ----------
const REG_START = '<!-- carplus-regioes-start -->', REG_END = '<!-- carplus-regioes-end -->';
function regionsBlock() {
  const cards = data.regionais.map(r => `<article class="${C.card}"><h3 class="${C.h3}"><a class="${C.a}" href="/${hubSlug(r)}">Regional ${esc(r.nome)}</a></h3><p class="text-zinc-300 leading-relaxed">${r.bairros.filter(b => names[b]).map(b => `<a class="hover:text-primary underline-offset-4 hover:underline" href="${href(b)}">${esc(nm(b))}</a>`).join(' · ')}</p></article>`).join('');
  const rmc = `<article class="${C.card}"><h3 class="${C.h3}"><a class="${C.a}" href="/${RMC_HUB}">Região Metropolitana</a></h3><p class="text-zinc-300 leading-relaxed">${data.rmc.filter(c => names[c]).map(c => `<a class="hover:text-primary underline-offset-4 hover:underline" href="${href(c)}">${esc(nm(c))}</a>`).join(' · ')}</p></article>`;
  return REG_START + sec('regioes', 'Vistoria cautelar por região de Curitiba',
    P('Escolha a regional do bairro onde o carro está. Em todas elas o atendimento é na base do Portão, com agendamento pelo WhatsApp.') + `<div class="grid md:grid-cols-2 gap-6">${cards}${rmc}</div>`) + REG_END;
}
function insertBlock(file, block) {
  if (!fs.existsSync(file)) return false;
  let h = fs.readFileSync(file, 'utf8');
  h = h.replace(new RegExp(REG_START + '[\\s\\S]*?' + REG_END + '\\n?', 'g'), '');
  const anchor = h.includes('<!-- carplus-hq-start -->') ? '<!-- carplus-hq-start -->' : '<section id="perguntas"';
  if (!h.includes(anchor)) { console.warn('Aviso: âncora ausente, bloco de regiões não inserido em ' + path.relative(root, file)); return false; }
  fs.writeFileSync(file, h.replace(anchor, () => block + '\n' + anchor));
  return true;
}

// ---------- execução ----------
const sh = shell();
for (const r of data.regionais) buildRegionalHub(r, sh);
buildRmcHub(sh);
let local = 0;
for (const s of Object.keys(names)) {
  if (s === 'portao' || s === 'curitiba') continue;
  for (const f of [path.join(PUB, 'vistoria-cautelar-' + s + '.html'), path.join(PUB, 'vistoria-cautelar-' + s, 'index.html')]) {
    if (fs.existsSync(f) && enhanceLocal(s, f)) local++;
  }
}
insertBlock(path.join(PUB, 'vistoria-cautelar-curitiba.html'), regionsBlock());
const portaoBlock = REG_START + neighbors('portao') + REG_END;
for (const f of [path.join(PUB, 'vistoria-cautelar-portao.html'), path.join(PUB, 'vistoria-cautelar-portao', 'index.html')]) insertBlock(f, portaoBlock);
console.log(`Hubs: ${data.regionais.length} regionais + região metropolitana. Páginas locais reforçadas: ${local}.`);
