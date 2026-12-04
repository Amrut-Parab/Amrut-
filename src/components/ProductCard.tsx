import { Check, ChevronDown, ChevronUp, MessageCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBulkEnquiry } from '../context/BulkEnquiryContext';
import { BRAND, buildWhatsAppEnquiryUrl, type PackSize, type Product } from '../data/catalog';
import { getProductTheme } from '../data/productThemes';
import { BotanicalImage } from './BotanicalImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [selectedPack, setSelectedPack] = useState<PackSize>('10 kg');
  const [specsOpen, setSpecsOpen] = useState(false);
  const { items, addItem, openQuickEnquiry } = useBulkEnquiry();
  const theme = getProductTheme(product.id);

  const inBuilder = items.some((entry) => entry.productId === product.id);
  const whatsappUrl = buildWhatsAppEnquiryUrl(
    `Hello ${BRAND.fullName}, I am interested in ${product.name} (${selectedPack} pack). Please share wholesale pricing and availability.`,
  );

  return (
    <article
      className={`group flex flex-col ${theme.cardSurface} border ${theme.cardBorder} rounded-2xl overflow-hidden transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div className={`h-1.5 w-full ${theme.topBar}`} aria-hidden="true" />

      <Link to={`/products/${product.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-[#EFEAE0]">
        <BotanicalImage
          src={product.image}
          alt={`${product.name} studio photograph`}
          title={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex-1 flex flex-col p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className={`font-medium ${theme.categoryText}`}>{product.category}</span>
            <span className="font-mono tabular-nums text-[#132A1E] font-medium">
              {product.priceLabel}
            </span>
          </div>

          <h3 className="font-serif text-2xl font-semibold text-[#132A1E] leading-snug">
            <Link to={`/products/${product.slug}`} className="hover:opacity-80 transition-opacity">
              {product.name}
            </Link>
          </h3>

          <p className="text-sm text-[#48564E] leading-relaxed">{product.description}</p>
        </div>

        {/* Bulk Packaging Options */}
        <div className={`space-y-2 pt-3 border-t ${theme.cardBorder}`}>
          <p className="text-xs font-semibold text-[#132A1E]">Bulk Packaging Options</p>
          <div className="flex flex-wrap gap-1.5">
            {product.packSizes.map((pack) => (
              <button
                key={pack}
                type="button"
                onClick={() => setSelectedPack(pack)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-mono tabular-nums transition-colors min-h-[36px] ${
                  selectedPack === pack
                    ? `${theme.activePackBtn} font-medium`
                    : `bg-white text-[#132A1E] border ${theme.cardBorder} hover:bg-[#EFEAE0]/70`
                }`}
              >
                {pack}
              </button>
            ))}
          </div>
        </div>

        {/* Expandable Specifications */}
        <div className={`border-t ${theme.cardBorder} pt-3`}>
          <button
            type="button"
            onClick={() => setSpecsOpen((v) => !v)}
            aria-expanded={specsOpen}
            className="w-full flex items-center justify-between text-xs font-semibold text-[#132A1E] py-1 hover:opacity-75 transition-opacity"
          >
            <span>Product Specifications</span>
            {specsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {specsOpen && (
            <dl className="mt-3 space-y-2 text-xs">
              {product.specifications.map((spec) => (
                <div
                  key={spec.label}
                  className={`flex flex-col gap-0.5 pb-2 border-b ${theme.cardBorder} last:border-b-0 last:pb-0`}
                >
                  <dt className="font-semibold text-[#132A1E]">{spec.label}</dt>
                  <dd className="text-[#48564E]">{spec.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Action Controls */}
        <div className={`mt-auto pt-3 border-t ${theme.cardBorder} space-y-2.5`}>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => openQuickEnquiry(product, selectedPack)}
              className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap min-h-[42px] ${theme.primaryBtn}`}
            >
              Request Price
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-lg border ${theme.cardBorder} bg-white text-[#132A1E] text-xs font-semibold hover:bg-[#EFEAE0]/60 transition-colors whitespace-nowrap min-h-[42px]`}
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#1E3D2B] shrink-0" aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>

          <button
            type="button"
            onClick={() => addItem(product, selectedPack)}
            className={`w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[40px] ${
              inBuilder
                ? `bg-white text-[#132A1E] border ${theme.cardBorder} font-semibold`
                : `text-[#48564E] hover:bg-white border ${theme.cardBorder}`
            }`}
          >
            {inBuilder ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#132A1E]" aria-hidden="true" />
                <span>Added to Bulk Quote ({selectedPack})</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add {selectedPack} to Bulk Enquiry</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
