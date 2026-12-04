import { ArrowLeft, Check, MessageCircle, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BotanicalImage } from '../components/BotanicalImage';
import { useBulkEnquiry } from '../context/BulkEnquiryContext';
import {
  BRAND,
  PACK_SIZES,
  PRODUCTS,
  buildWhatsAppEnquiryUrl,
  type PackSize,
} from '../data/catalog';
import { getProductTheme } from '../data/productThemes';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const product = PRODUCTS.find((p) => p.slug === slug);
  const [selectedPack, setSelectedPack] = useState<PackSize>('10 kg');
  const { items, addItem, openQuickEnquiry } = useBulkEnquiry();

  if (!product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#132A1E]">Product Not Found</h1>
        <p className="text-sm text-[#48564E]">
          The requested ingredient could not be located in our current catalogue.
        </p>
        <Link
          to="/products"
          className="px-5 py-2.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold"
        >
          Return to Products
        </Link>
      </div>
    );
  }

  const theme = getProductTheme(product.id);
  const inBulk = items.some((i) => i.productId === product.id);
  const whatsappUrl = buildWhatsAppEnquiryUrl(
    `Hello ${BRAND.fullName}, I would like to request wholesale pricing for ${product.name} (${selectedPack} pack).`,
  );

  return (
    <div className="bg-transparent min-h-screen py-10 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#48564E] hover:text-[#132A1E] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to All Products</span>
          </Link>
        </div>

        {/* Contiguous PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6">
            <div className={`rounded-2xl overflow-hidden border ${theme.cardBorder} bg-[#EFEAE0] aspect-[4/3]`}>
              <div className={`h-1.5 w-full ${theme.topBar}`} aria-hidden="true" />
              <BotanicalImage
                src={product.image}
                alt={product.name}
                loading="eager"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className={`lg:col-span-6 space-y-6 ${theme.cardSurface} border ${theme.cardBorder} rounded-2xl overflow-hidden`}>
            <div className={`h-1.5 w-full ${theme.topBar}`} aria-hidden="true" />
            <div className="p-6 md:p-8 pt-4 space-y-6">
              <div className="space-y-2">
                <p className={`text-xs font-medium ${theme.categoryText}`}>
                  {product.category} <span aria-hidden="true">·</span> {BRAND.location}
                </p>
                <h1 className="font-serif text-3xl md:text-4xl font-semibold text-[#132A1E]">
                  {product.name}
                </h1>
                <p className={`text-sm font-mono tabular-nums font-medium ${theme.categoryText}`}>
                  {product.priceLabel}
                </p>
              </div>

              <p className="text-sm md:text-base text-[#48564E] leading-relaxed">
                {product.description}
              </p>

              {/* Pack Selector */}
              <div className={`space-y-2.5 pt-4 border-t ${theme.cardBorder}`}>
                <p className="text-xs font-semibold text-[#132A1E]">
                  Select Bulk Packaging Option
                </p>
                <div className="flex flex-wrap gap-2">
                  {PACK_SIZES.map((pack) => (
                    <button
                      key={pack}
                      type="button"
                      onClick={() => setSelectedPack(pack)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-mono tabular-nums font-medium transition-colors min-h-[40px] ${
                        selectedPack === pack
                          ? theme.activePackBtn
                          : `bg-white border ${theme.cardBorder} text-[#132A1E] hover:bg-[#EFEAE0]`
                      }`}
                    >
                      {pack}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Actions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openQuickEnquiry(product, selectedPack)}
                  className={`px-5 py-3 rounded-lg text-sm font-semibold transition-colors min-h-[46px] ${theme.primaryBtn}`}
                >
                  Request Price ({selectedPack})
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border ${theme.cardBorder} bg-white text-[#132A1E] text-sm font-semibold hover:bg-[#EFEAE0] transition-colors min-h-[46px]`}
                >
                  <MessageCircle className="w-4 h-4 text-[#1E3D2B]" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>

              <button
                type="button"
                onClick={() => addItem(product, selectedPack)}
                className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border ${theme.cardBorder} bg-white text-xs font-semibold text-[#132A1E] hover:bg-[#EFEAE0] transition-colors min-h-[42px]`}
              >
                {inBulk ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Combined Bulk Enquiry ({selectedPack})</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    <span>Add {selectedPack} to Combined Bulk Enquiry</span>
                  </>
                )}
              </button>

              {/* Specifications */}
              <div className={`pt-4 border-t ${theme.cardBorder} space-y-3`}>
                <h2 className="font-serif text-xl font-semibold text-[#132A1E]">
                  Product Specifications
                </h2>
                <dl className="divide-y divide-[#DFD8CB] text-sm">
                  {product.specifications.map((spec) => (
                    <div key={spec.label} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                      <dt className="font-semibold text-[#132A1E]">{spec.label}</dt>
                      <dd className="text-[#48564E] sm:text-right">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Industry Applications */}
              <div className={`pt-4 border-t ${theme.cardBorder} space-y-2`}>
                <p className="text-xs font-semibold text-[#132A1E]">Suitable Business Sectors</p>
                <p className="text-xs text-[#48564E] leading-relaxed">
                  {product.suitableFor.join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
