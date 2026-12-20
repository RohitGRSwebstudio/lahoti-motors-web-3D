import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface Props {
  onBookTestDrive: () => void;
}

const NAV_LINKS = [
  { href: '#showroom', label: 'Showroom' },
  { href: '#lineup', label: 'Lineup' },
  { href: '#console', label: 'Tools' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#visit', label: 'Visit' },
];

export function Navbar({ onBookTestDrive }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`no-print sticky top-0 z-40 border-b transition-colors duration-300 ${
        scrolled
          ? 'border-[#0B0D11]/10 bg-[#F6F5F1]/92 backdrop-blur-xl'
          : 'border-[#0B0D11]/[0.06] bg-[#F6F5F1]/80 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Clean single-line brand lockup */}
        <a
          href="#showroom"
          className="flex shrink-0 items-center gap-3 whitespace-nowrap text-[#0B0D11] transition-opacity hover:opacity-80"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <path d="M16 2L29 10V22L16 30L3 22V10L16 2Z" stroke="#0B0D11" strokeWidth="1.8" />
            <path d="M10 11L16 22L22 11" stroke="#0B0D11" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M12 11H20" stroke="#C5A47E" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <span className="font-display text-[15px] font-bold tracking-[0.14em] whitespace-nowrap">
            LAHOTI MOTORS
          </span>
        </a>

        {/* Zone 2: 5 concise single-line navigation links */}
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="group relative shrink-0 whitespace-nowrap py-1 text-[13px] font-medium tracking-[0.01em] text-[#0B0D11]/65 transition-colors hover:text-[#0B0D11]"
            >
              {link.label}
              <span className="absolute bottom-0 left-0 h-[1px] w-0 bg-[#0B0D11] transition-all duration-300 ease-out group-hover:w-full" />
            </a>
          ))}
        </nav>

        {/* Zone 3: Sharp monochrome luxury CTA */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onBookTestDrive}
            className="hidden shrink-0 whitespace-nowrap bg-[#0B0D11] px-5 py-2.5 text-[12px] font-semibold tracking-[0.03em] text-[#F9F8F6] transition-colors duration-200 hover:bg-[#C5A47E] hover:text-[#0B0D11] sm:inline-flex"
          >
            Book Test Drive
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center border border-[#0B0D11]/12 text-[#0B0D11] lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#0B0D11]/10 bg-[#F6F5F1] px-6 pb-6 pt-3 lg:hidden">
          <nav className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#0B0D11]/[0.06] py-3 text-[15px] font-medium text-[#0B0D11]"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookTestDrive();
            }}
            className="mt-5 w-full bg-[#0B0D11] px-5 py-3.5 text-[13px] font-semibold tracking-[0.03em] text-[#F9F8F6]"
          >
            Book Doorstep Test Drive
          </button>
        </div>
      )}
    </header>
  );
}
