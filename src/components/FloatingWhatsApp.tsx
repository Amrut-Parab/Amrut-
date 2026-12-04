import { MessageCircle } from 'lucide-react';
import { buildWhatsAppEnquiryUrl } from '../data/catalog';

export function FloatingWhatsApp() {
  const url = buildWhatsAppEnquiryUrl(
    'Hello Amrut Sanjivani Naturals, I would like to enquire about your natural food powders and wholesale options.',
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact Amrut Sanjivani Naturals on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#132A1E] text-[#F9F7F2] border border-[#B58E46]/50 shadow-lg hover:bg-[#1E3D2B] transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B58E46]"
    >
      <MessageCircle className="w-5 h-5 text-[#D6BA82] shrink-0" aria-hidden="true" />
      <span className="text-xs font-semibold tracking-wide whitespace-nowrap hidden sm:inline">
        WhatsApp Desk
      </span>
    </a>
  );
}
