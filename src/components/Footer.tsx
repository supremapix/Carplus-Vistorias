import React, { type MouseEvent } from 'react';
import Logo from './Logo';
import type { AppSection } from '../types';

export default function Footer({ onNavigate }: { onNavigate?: (section: AppSection) => void }) {
  const navigate = (event: MouseEvent<HTMLAnchorElement>, section: AppSection) => {
    if (!onNavigate || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    onNavigate(section);
  };

  const action = 'flex min-h-12 items-center justify-center rounded-lg px-4 py-3 text-center text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';
  const item = 'flex min-h-11 items-center rounded-md px-2 py-2 text-base text-white underline-offset-4 hover:bg-zinc-800 hover:underline focus-visible:outline-2 focus-visible:outline-primary';

  return (
    <footer className="border-t border-zinc-700 bg-zinc-950 px-4 pb-24 pt-10 text-white sm:px-6 md:pb-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-4 text-center md:text-left">
            <Logo variant="dark" showText={false} className="justify-center md:justify-start" />
            <p className="mx-auto max-w-sm text-base leading-relaxed text-zinc-200 md:mx-0">
              Vistoria cautelar e perícia automotiva no bairro Portão, em Curitiba. Confirme o escopo, o preço e o prazo antes de agendar.
            </p>
          </div>
          <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-4 md:order-last">
            <h2 className="mb-2 text-xl font-bold">Agendamento e endereço</h2>
            <address className="mb-4 text-base not-italic leading-relaxed text-zinc-200">
              Av. Presidente Arthur da Silva Bernardes, 1323<br />Portão · Curitiba/PR
            </address>
            <div className="grid gap-2">
              <a href="https://wa.me/5541988740258?text=Ol%C3%A1!%20Gostaria%20de%20mais%20informa%C3%A7%C3%B5es%20sobre%20a%20vistoria%20cautelar.%20Vi%20no%20site%20(Rodap%C3%A9)." target="_blank" rel="noopener noreferrer"
                className={`${action} bg-emerald-800 text-white hover:bg-emerald-700`}>Agendar pelo WhatsApp</a>
              <a href="tel:+5541988740258" className={`${action} border border-zinc-500 hover:bg-zinc-800`}>Ligar: (41) 98874-0258</a>
              <a href="https://www.google.com/maps/dir/?api=1&destination=Av.+Presidente+Arthur+da+Silva+Bernardes,+1323,+Port%C3%A3o,+Curitiba,+PR" target="_blank" rel="noopener noreferrer" className={`${action} border border-zinc-500 hover:bg-zinc-800`}>Como chegar à sede</a>
            </div>
          </div>
          <nav aria-label="Links do rodapé" className="rounded-xl border border-zinc-700 p-4">
            <h2 className="mb-2 text-xl font-bold">Encontre no site</h2>
            <ul>
              <li><a href="/vistoria-cautelar-curitiba" className={item}>Guia de vistoria cautelar</a></li>
              <li><a href="/#servicos" onClick={(e) => navigate(e, 'servicos')} className={item}>Serviços de vistoria e perícia</a></li>
              <li><a href="/#sobre" onClick={(e) => navigate(e, 'sobre')} className={item}>Sobre a Carplus</a></li>
              <li><a href="/#faq" onClick={(e) => navigate(e, 'faq')} className={item}>Dúvidas frequentes</a></li>
              <li><a href="/blog/" className={item}>Blog de vistoria cautelar</a></li>
              <li><a href="/contato.html" className={item}>Página de contato</a></li>
              <li><a href="/mapa-do-site.html" className={item}>Mapa do site</a></li>
            </ul>
          </nav>
        </div>
        <div className="mt-8 border-t border-zinc-700 pt-5 text-center text-sm leading-relaxed text-white">
          <p>&copy; {new Date().getFullYear()} Carplus Vistorias. Todos os direitos reservados.</p>
          <p className="mt-1">Desenvolvido com ❤️ por <a href="https://supremasite.com.br" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-primary"><img src="https://img.supremamidia.com/suprema-img.png" alt="Suprema Sites Express" width={120} height={34} loading="lazy" style={{ display: 'inline-block', verticalAlign: 'middle' }} /></a></p>
        </div>
      </div>
    </footer>
  );
}
