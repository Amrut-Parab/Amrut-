import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BotanicalImage } from '../components/BotanicalImage';
import { BRAND, WHY_CHOOSE_US } from '../data/catalog';

const BUSINESS_MODEL_AREAS = [
  'Bulk food powder sourcing',
  'Wholesale distribution',
  'Food ingredient supply',
  'B2B enquiries and volume quotations',
  'Retail and bulk product enquiries (1 kg to 50 kg)',
  'Future private-label expansion',
];

export function AboutPage() {
  return (
    <div className="bg-transparent min-h-screen">
      <section className="py-16 md:py-24 border-b border-[#132A1E]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-wider text-[#B58E46]">
              About {BRAND.fullName} · {BRAND.location}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#132A1E] leading-tight">
              Rooted in Goa. Connected to Global Opportunities.
            </h1>
            <p className="text-base text-[#48564E] leading-relaxed">
              Amrut Sanjivani Naturals is an emerging food ingredients sourcing and wholesale distribution business based in Goa, India. Our focus is on connecting buyers with quality food powder products through reliable sourcing, transparent communication and professional business relationships.
            </p>
            <div className="pt-2 flex flex-wrap gap-3.5">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] transition-colors min-h-[44px]"
              >
                <span>View Ingredient Catalogue</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/wholesale"
                className="inline-flex items-center justify-center px-5 py-3 rounded-lg border border-[#DFD8CB] bg-white text-[#132A1E] text-sm font-semibold hover:bg-[#EFEAE0] transition-colors min-h-[44px]"
              >
                Wholesale Enquiries
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden border border-[#DFD8CB] bg-[#EFEAE0] aspect-[16/10]">
              <BotanicalImage
                src={BRAND.heroImage}
                alt="Amrut Sanjivani Naturals botanical and culinary food powders"
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Operating Focus */}
      <section className="py-16 bg-gradient-to-r from-[#CBE5D0]/65 via-[#FAF0B8]/65 to-[#FAD1A8]/65 border-b border-[#132A1E]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 space-y-3">
            <p className="text-xs font-semibold tracking-wider text-[#B58E46]">
              Commercial Scope
            </p>
            <h2 className="font-serif text-3xl font-semibold text-[#132A1E]">
              Focused Sourcing &amp; Transparent Distribution
            </h2>
            <p className="text-sm text-[#48564E] leading-relaxed">
              We operate as a dedicated ingredient sourcing and wholesale trade partner in Goa, India—building honest, responsive supply relationships without exaggerated claims.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {BUSINESS_MODEL_AREAS.map((area, idx) => (
              <div
                key={area}
                className="p-5 rounded-xl bg-[#F9F7F2] border border-[#DFD8CB] flex items-start gap-3"
              >
                <span className="text-xs font-mono tabular-nums text-[#B58E46] font-semibold mt-0.5">
                  0{idx + 1}.
                </span>
                <p className="text-sm font-medium text-[#132A1E]">{area}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 md:py-24 bg-white/35 backdrop-blur-[2px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#B58E46]">Why Choose Us</p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#132A1E]">
              Six Principles Guiding Every Order
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHY_CHOOSE_US.map((card) => (
              <div
                key={card.index}
                className="p-6 rounded-2xl bg-white border border-[#DFD8CB] space-y-2.5"
              >
                <p className="text-xs font-mono tabular-nums text-[#B58E46] font-medium">
                  {card.index}.
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#132A1E]">{card.title}</h3>
                <p className="text-sm text-[#48564E] leading-relaxed">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
