import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useBulkEnquiry } from '../context/BulkEnquiryContext';
import { BUSINESS_CATEGORIES, PRODUCTS, type BusinessCategory } from '../data/catalog';
import { getProductTheme } from '../data/productThemes';
import { BotanicalImage } from './BotanicalImage';

export function FindYourIngredient() {
  const [selectedCategory, setSelectedCategory] = useState<BusinessCategory>('Hotel');
  const { items, addItem, openQuickEnquiry } = useBulkEnquiry();

  const currentMeta = BUSINESS_CATEGORIES.find((c) => c.id === selectedCategory)!;
  const matchingProducts = PRODUCTS.filter((p) => p.suitableFor.includes(selectedCategory));

  return (
    <section
      id="find-your-ingredient"
      aria-labelledby="find-ingredient-heading"
      className="py-16 md:py-24 bg-gradient-to-br from-[#CBE5D0]/65 via-[#FAF0B8]/65 to-[#FAD1A8]/65 border-y border-[#132A1E]/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Selector Controls */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[#B58E46]">
                Find Your Ingredient
              </p>
              <h2
                id="find-ingredient-heading"
                className="font-serif text-3xl md:text-4xl font-semibold text-[#132A1E] leading-tight"
              >
                Tailored Ingredient Sourcing for Your Business
              </h2>
              <p className="text-sm md:text-base text-[#48564E] leading-relaxed">
                Select your industry category to explore practical powder pairings, application ideas, and bulk pack formats suited to your operation.
              </p>
            </div>

            <div role="tablist" aria-label="Business category selector" className="grid grid-cols-2 gap-2.5">
              {BUSINESS_CATEGORIES.map((cat) => {
                const active = cat.id === selectedCategory;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-3 rounded-xl text-left text-sm font-medium transition-colors min-h-[48px] border ${
                      active
                        ? 'bg-[#132A1E] text-[#F9F7F2] border-[#132A1E] shadow-sm'
                        : 'bg-[#F9F7F2] text-[#132A1E] border-[#DFD8CB] hover:bg-white'
                    }`}
                  >
                    {cat.title}
                  </button>
                );
              })}
            </div>

            <div className="p-5 rounded-xl bg-[#F9F7F2] border border-[#DFD8CB] space-y-2">
              <p className="text-xs font-semibold text-[#132A1E]">
                Focus for {currentMeta.title} Buyers
              </p>
              <p className="text-sm text-[#48564E] leading-relaxed">{currentMeta.summary}</p>
            </div>
          </div>

          {/* Right: Recommended Products */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between border-b border-[#DFD8CB] pb-3">
              <p className="text-sm font-semibold text-[#132A1E]">
                Recommended Powders for {currentMeta.title}
              </p>
              <span className="text-xs font-mono tabular-nums text-[#48564E]">
                {matchingProducts.length} ingredients
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {matchingProducts.map((product) => {
                const inBulk = items.some((entry) => entry.productId === product.id);
                const theme = getProductTheme(product.id);
                const recommendedPack =
                  selectedCategory === 'Retail Shop'
                    ? '5 kg'
                    : selectedCategory === 'Food Manufacturer' || selectedCategory === 'Distributor'
                      ? '25 kg'
                      : '10 kg';

                return (
                  <div
                    key={product.id}
                    className={`flex flex-col ${theme.cardSurface} border ${theme.cardBorder} rounded-xl overflow-hidden`}
                  >
                    <div className={`h-1 w-full ${theme.topBar}`} aria-hidden="true" />
                    <div className={`flex items-center gap-3.5 p-4 border-b ${theme.cardBorder}`}>
                      <BotanicalImage
                        src={product.image}
                        alt={product.name}
                        className={`w-16 h-16 rounded-lg object-cover shrink-0 border ${theme.cardBorder}`}
                      />
                      <div className="min-w-0">
                        <h3 className="font-serif text-xl font-semibold text-[#132A1E] truncate">
                          <Link to={`/products/${product.slug}`} className="hover:opacity-80 transition-opacity">
                            {product.name}
                          </Link>
                        </h3>
                        <p className="text-xs text-[#48564E] mt-0.5">
                          Suggested pack:{' '}
                          <span className={`font-mono tabular-nums font-semibold ${theme.categoryText}`}>
                            {recommendedPack}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                      <p className="text-xs text-[#48564E] leading-relaxed">
                        {product.businessUseNotes[selectedCategory] || product.shortTagline}
                      </p>

                      <div className={`flex items-center justify-between gap-2 pt-2 border-t ${theme.cardBorder}`}>
                        <button
                          type="button"
                          onClick={() => openQuickEnquiry(product, recommendedPack)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${theme.categoryText} hover:opacity-75 transition-opacity py-1`}
                        >
                          <span>Request Price</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => addItem(product, recommendedPack)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            inBulk
                              ? theme.activePackBtn
                              : `bg-white border ${theme.cardBorder} text-[#132A1E] hover:bg-[#EFEAE0]`
                          }`}
                        >
                          {inBulk ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>In Bulk Quote</span>
                            </>
                          ) : (
                            <span>+ Bulk Builder</span>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
