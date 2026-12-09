/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, type MouseEvent } from 'react';
import Logo from './Logo';
import { AppSection } from '../types';

interface HeaderProps {
  activeSection?: AppSection;
  onNavigate?: (section: AppSection) => void;
}

export default function Header({ activeSection, onNavigate }: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'home', label: 'Início' },
    { id: 'servicos', label: 'Serviços' },
    { id: 'sobre', label: 'Sobre a Carplus' },
    { id: 'cidades', label: 'Áreas atendidas' },
    { id: 'faq', label: 'Dúvidas' },
  ];

  const hrefFor = (id: AppSection) => id === 'home' ? '/' : '/#' + id;
  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, id: AppSection) => {
    if (!onNavigate || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    onNavigate(id);
  };

  return (
    <>
      <header
        id="main-header"
        className={`${
          (isScrolled || !onNavigate)
            ? 'scrolled bg-zinc-950/95 py-3 shadow-xl shadow-black/30' 
            : 'bg-gradient-to-b from-black/80 to-transparent py-5'
        } fixed top-0 left-0 w-full z-[1000] transition-all duration-300 ${
          (isLoaded || !onNavigate) ? 'opacity-100' : 'opacity-0'
        } duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)]`}
      >
        {(isScrolled || !onNavigate) && <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 backdrop-blur-md" />}
        <div className="max-w-7xl mx-auto flex min-w-0 items-center justify-between gap-2 px-3 sm:px-6">
          
          {/* Logo with clean scaling */}
          <a
            className="cursor-pointer transition-transform duration-300 active:scale-95 flex min-w-0 items-center"
            href="/"
            onClick={(event) => handleLinkClick(event, 'home')}
          >
            <Logo 
              variant="dark" 
              isHeader={true} 
              className={`origin-left transition-all duration-300 ${isScrolled ? 'scale-90' : 'scale-100'}`} 
            />
          </a>

          {/* Desktop Navigation Links */}
          <nav aria-label="Menu principal" className="hidden lg:flex items-center gap-5 xl:gap-8">
            {navItems.map((item, index) => (
              <a key={item.id} href={hrefFor(item.id)} onClick={(event) => handleLinkClick(event, item.id)}
                className={`nav-link text-[9px] min-[1100px]:text-[9.5px] xl:text-[10px] uppercase tracking-[0.2em] font-medium font-display transition-all py-1 cursor-pointer transform duration-500 delay-[${index * 50}ms] ${
                  (isLoaded || !onNavigate) ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'
                } ${
                  activeSection === item.id ? 'active text-primary font-bold' : 'text-white hover:text-primary'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a href="/blog/" className="nav-link text-[9px] min-[1100px]:text-[9.5px] xl:text-[10px] uppercase tracking-[0.2em] font-medium font-display transition-all py-1 cursor-pointer transform duration-500 delay-[250ms] text-white hover:text-primary">Blog</a>
          </nav>

          {/* Header Action Button (Shaking) */}
          <div className={`hidden md:flex flex-col items-center gap-1 transition-all duration-700 delay-300 transform ${(isLoaded || !onNavigate) ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}`}>
            <a
              href="/contato.html"
              className="premium-btn-green flex items-center gap-2 font-display font-extrabold text-[11px] uppercase tracking-[0.12em] py-2 px-4 rounded-lg transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-whatsapp text-[#25D366]"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 1.83.49 3.55 1.34 5.03L2 22l5.14-1.31C8.57 21.49 10.24 22 12 22c5.52 0 10-4.48 10-10Z"/></svg>
              CONTATO
            </a>
            <span className="text-[7.5px] text-zinc-400 uppercase font-mono tracking-widest font-semibold block leading-none">
              Fale Conosco · Profissional & Premium
            </span>
          </div>

          <details data-carplus-mobile-menu className="group relative shrink-0 lg:hidden">
            <summary className="relative z-[1001] flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-zinc-600 bg-zinc-950 px-3 text-base font-bold text-white group-open:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&::-webkit-details-marker]:hidden">
              <span aria-hidden="true" className="text-lg leading-none group-open:hidden">☰</span>
              <span className="group-open:hidden">Menu</span>
              <span aria-hidden="true" className="hidden text-xl leading-none group-open:inline">×</span>
              <span className="hidden group-open:inline">Fechar</span>
            </summary>
            <div data-carplus-menu-backdrop aria-hidden="true" className="fixed inset-0 bg-black/65" />
            <div className="fixed inset-y-0 right-0 w-full max-w-[360px] overflow-y-auto overscroll-contain border-l border-zinc-700 bg-zinc-950 px-4 pb-8 pt-24 text-white shadow-2xl">
              <p className="mb-4 text-lg font-bold">Carplus Vistorias</p>
              <div className="mb-5 grid gap-2">
                <a href="https://wa.me/5541988740258?text=Ol%C3%A1%21%20Gostaria%20de%20agendar%20uma%20vistoria%20cautelar." data-track-location="menu_mobile" data-service="Vistoria Cautelar"
                  className="flex min-h-12 items-center justify-center rounded-lg bg-emerald-800 px-3 py-2 text-center text-base font-bold text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  Agendar pelo WhatsApp
                </a>
                <a href="tel:+5541988740258" className="flex min-h-12 items-center justify-center rounded-lg border border-zinc-500 px-3 py-2 text-center text-base font-semibold hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-primary">
                  Ligar: (41) 98874-0258
                </a>
              </div>
              <nav aria-label="Menu móvel" className="grid gap-2">
                {navItems.map((item) => (
                  <a key={item.id} href={hrefFor(item.id)} onClick={(event) => handleLinkClick(event, item.id)}
                    aria-current={activeSection === item.id ? 'page' : undefined}
                    className={`flex min-h-12 items-center rounded-lg border px-4 py-2 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${activeSection === item.id ? 'border-primary text-primary' : 'border-zinc-700 text-white hover:bg-zinc-800'}`}>
                    {item.label}
                  </a>
                ))}
                <a href="/blog/" className="flex min-h-12 items-center rounded-lg border border-zinc-700 px-4 py-2 text-base font-semibold hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-primary">Blog</a>
                <a href="/vistoria-cautelar-curitiba" className="flex min-h-12 items-center rounded-lg border border-zinc-700 px-4 py-2 text-base font-semibold hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-primary">Guia de vistoria</a>
              </nav>
              <div className="mt-5 border-t border-zinc-700 pt-4 text-base">
                <p>Av. Presidente Arthur da Silva Bernardes, 1323 · Portão</p>
                <a href="https://www.google.com/maps/dir/?api=1&destination=Av.+Presidente+Arthur+da+Silva+Bernardes,+1323,+Port%C3%A3o,+Curitiba,+PR" className="inline-flex min-h-11 items-center font-semibold text-primary underline focus-visible:outline-2 focus-visible:outline-primary">Como chegar à Carplus</a>
              </div>
            </div>
          </details>
        </div>
      </header>
    </>
  );
}
