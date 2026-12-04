import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useBulkEnquiry } from '../context/BulkEnquiryContext';
import { BRAND } from '../data/catalog';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/products', label: 'Products' },
  { to: '/wholesale', label: 'Wholesale' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { items } = useBulkEnquiry();

  const ctaLabel = items.length > 0 ? `Bulk Quote (${items.length})` : 'Request Quote';

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#D5EAD8]/95 via-[#FBF0BE]/95 to-[#FAD4AA]/95 backdrop-blur-md border-b border-[#132A1E]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="font-serif text-xl md:text-2xl font-semibold tracking-tight text-[#132A1E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          {BRAND.fullName}
        </Link>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#48564E]"
        >
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#132A1E] font-semibold after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#B58E46]'
                    : 'hover:text-[#132A1E]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: 1 Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/wholesale#bulk-builder"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide text-[#F9F7F2] bg-[#132A1E] rounded-lg hover:bg-[#1E3D2B] transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums min-h-[40px]"
          >
            {ctaLabel}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-[#132A1E] hover:bg-[#EFEAE0] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DFD8CB] bg-[#F9F7F2] px-4 py-4 space-y-2">
          <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2.5 rounded-lg text-base font-medium transition-colors min-h-[44px] flex items-center ${
                    isActive
                      ? 'bg-[#EFEAE0] text-[#132A1E] font-semibold'
                      : 'text-[#48564E] hover:bg-[#EFEAE0]/60 hover:text-[#132A1E]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="pt-2 border-t border-[#DFD8CB]">
            <Link
              to="/wholesale#bulk-builder"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-[#F9F7F2] bg-[#132A1E] rounded-lg hover:bg-[#1E3D2B] transition-colors tabular-nums min-h-[44px]"
            >
              {ctaLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
