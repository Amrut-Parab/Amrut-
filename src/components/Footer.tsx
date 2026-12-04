import { Link } from 'react-router-dom';
import { BRAND } from '../data/catalog';

const FOOTER_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/products', label: 'Products' },
  { to: '/wholesale', label: 'Wholesale' },
  { to: '/contact', label: 'Contact' },
  { to: '/privacy-policy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms' },
];

export function Footer() {
  return (
    <footer className="bg-gradient-to-br from-[#132A1E] via-[#1B4229] to-[#6B3E12] text-[#F9F7F2] border-t border-[#1E3D2B]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#F9F7F2]/15">
          <div className="md:col-span-5 space-y-3">
            <p className="font-serif text-xl sm:text-2xl font-semibold tracking-wide text-[#F9F7F2]">
              AMRUT SANJIVANI NATURALS
            </p>
            <p className="text-sm text-[#F4C44E] font-medium">
              &ldquo;{BRAND.tagline}&rdquo;
            </p>
            <p className="text-sm text-[#F9F7F2]/75 max-w-sm leading-relaxed">
              Food powder sourcing, bulk ingredient supply, and wholesale distribution from {BRAND.location}.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-[#D6BA82]">
              Direct Trade Desk
            </p>
            <p className="text-sm text-[#F9F7F2]/85">{BRAND.location}</p>
            <p className="text-sm">
              <a
                href={`mailto:${BRAND.email}`}
                className="text-[#F9F7F2]/85 hover:text-[#D6BA82] transition-colors underline underline-offset-4 decoration-[#F9F7F2]/30"
              >
                {BRAND.email}
              </a>
            </p>
            <p className="text-sm">
              <a
                href={BRAND.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F9F7F2]/85 hover:text-[#D6BA82] transition-colors tabular-nums"
              >
                WhatsApp: {BRAND.whatsappDisplay}
              </a>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-[#D6BA82]">
              Operations
            </p>
            <p className="text-sm text-[#F9F7F2]/75 leading-relaxed">
              Packaging options in 1 kg, 5 kg, 10 kg, 25 kg, and 50 kg formats.
            </p>
            <p className="text-sm pt-1">
              <Link
                to="/admin"
                className="text-xs text-[#F9F7F2]/65 hover:text-[#D6BA82] transition-colors underline underline-offset-4"
              >
                Enquiry Management Desk
              </Link>
            </p>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#F9F7F2]/80">
            {FOOTER_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="hover:text-[#D6BA82] transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <p className="text-xs text-[#F9F7F2]/60">
            &copy; {new Date().getFullYear()} {BRAND.fullName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
