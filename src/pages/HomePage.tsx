import { ArrowRight, MessageCircle, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BotanicalImage } from '../components/BotanicalImage';
import { FindYourIngredient } from '../components/FindYourIngredient';
import { ProductCard } from '../components/ProductCard';
import {
  BRAND,
  PRODUCTS,
  PRODUCT_CATEGORIES,
  WHY_CHOOSE_US,
  buildWhatsAppEnquiryUrl,
  type ProductCategory,
} from '../data/catalog';
import { getProductTheme } from '../data/productThemes';

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      const matchesCat = activeCategory === 'All' || product.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [searchQuery, activeCategory]);

  const heroWhatsAppUrl = buildWhatsAppEnquiryUrl(
    `Hello ${BRAND.fullName}, I would like to request wholesale pricing and product details.`,
  );

  return (
    <div>
      {/* 1. Full-Screen Cinematic Hero Section */}
      <section className="relative min-h-[calc(100vh-72px)] flex items-center bg-transparent overflow-hidden border-b border-[#132A1E]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-7">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider text-[#9A4E0D]">
                  {BRAND.fullName} · {BRAND.location}
                </p>

                <h1 className="font-serif text-[clamp(2.5rem,4.5vw,4.15rem)] font-semibold text-[#132A1E] leading-[1.06] tracking-tight">
                  Nature&apos;s Finest Ingredients. Delivered with Trust.
                </h1>

                <p className="text-base md:text-lg text-[#48564E] leading-relaxed max-w-xl">
                  Discover premium-quality natural food powders for food businesses, retailers, distributors and ingredient buyers.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href="#catalogue"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] transition-colors whitespace-nowrap min-h-[48px]"
                >
                  <span>Explore Our Products</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <Link
                  to="/wholesale"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg border border-[#132A1E]/25 bg-white text-[#132A1E] text-sm font-semibold hover:bg-[#EFEAE0] transition-colors whitespace-nowrap min-h-[48px]"
                >
                  Request Wholesale Pricing
                </Link>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#48564E]">
                <a
                  href={heroWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-semibold text-[#132A1E] hover:text-[#B58E46] transition-colors tabular-nums"
                >
                  <MessageCircle className="w-4 h-4 text-[#1E3D2B]" aria-hidden="true" />
                  <span>Contact on WhatsApp {BRAND.whatsappDisplay}</span>
                </a>
                <span aria-hidden="true" className="hidden sm:inline text-[#DFD8CB]">|</span>
                <span className="text-xs text-[#48564E]">
                  Bulk &amp; trial packs: 1 kg · 5 kg · 10 kg · 25 kg · 50 kg
                </span>
              </div>
            </div>

            {/* Right Cinematic Visual + Floating Ingredient Showcase */}
            <div className="lg:col-span-6 relative flex flex-col justify-center">
              <div className="relative rounded-2xl overflow-hidden border border-[#DFD8CB] bg-[#EFEAE0] aspect-[4/3] lg:aspect-auto lg:h-[520px] shadow-sm">
                <BotanicalImage
                  src={BRAND.heroImage}
                  alt="Artisanal stoneware bowls of moringa, banana, onion, ginger, and garlic powders on natural travertine stone"
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#132A1E]/80 via-[#132A1E]/15 to-transparent pointer-events-none" />

                {/* Floating Botanical Powder Thumbnails Strip */}
                <div className="absolute bottom-4 left-4 right-4 grid grid-cols-5 gap-2">
                  {PRODUCTS.map((item, idx) => {
                    const theme = getProductTheme(item.id);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: idx * 0.06 }}
                        whileHover={{ y: -4 }}
                      >
                        <Link
                          to={`/products/${item.slug}`}
                          className={`block rounded-xl overflow-hidden ${theme.cardSurface} border ${theme.cardBorder} shadow-sm transition-colors`}
                        >
                          <div className={`h-1 w-full ${theme.topBar}`} aria-hidden="true" />
                          <div className="p-1.5">
                            <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#EFEAE0]">
                              <BotanicalImage
                                src={item.image}
                                alt={item.name}
                                loading="eager"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <p className={`mt-1.5 text-[11px] font-semibold ${theme.categoryText} truncate text-center`}>
                              {item.name.replace(' Powder', '').replace(' Leaf', '')}
                            </p>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Catalogue Section */}
      <section id="catalogue" aria-labelledby="catalogue-heading" className="py-16 md:py-24 bg-white/35 backdrop-blur-[2px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#132A1E]/15 pb-8">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-[#9A4E0D]">
                Core Ingredient Portfolio
              </p>
              <h2 id="catalogue-heading" className="font-serif text-3xl md:text-4xl font-semibold text-[#132A1E]">
                Natural Food Powders for Bulk &amp; Trade Supply
              </h2>
              <p className="text-sm md:text-base text-[#2E3E33]">
                Explore our five core botanical, culinary, fruit, and spice powders. All quotations are prepared transparently on request based on volume and delivery location.
              </p>
            </div>

            {/* Search Input */}
            <div className="w-full lg:w-80 relative">
              <Search
                className="w-4 h-4 text-[#48564E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search natural food powders"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search moringa, ginger, garlic..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/95 border border-[#132A1E]/20 text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none min-h-[44px]"
              />
            </div>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter products by category">
            {PRODUCT_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[40px] whitespace-nowrap ${
                  activeCategory === category
                    ? 'bg-[#132A1E] text-[#F9F7F2]'
                    : 'bg-white/85 text-[#132A1E] border border-[#132A1E]/15 hover:bg-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="p-10 text-center bg-white border border-[#DFD8CB] rounded-2xl space-y-3">
              <p className="font-serif text-2xl font-semibold text-[#132A1E]">
                No ingredients matched your search
              </p>
              <p className="text-sm text-[#48564E]">
                Try clearing your filter or enquire directly about custom bulk sourcing.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('All');
                }}
                className="px-4 py-2 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 3. FIND YOUR INGREDIENT */}
      <FindYourIngredient />

      {/* 4. About & Why Choose Us */}
      <section aria-labelledby="about-home-heading" className="py-16 md:py-24 bg-white/35 backdrop-blur-[2px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#132A1E]/15 pb-10">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[#9A4E0D]">
                About Amrut Sanjivani Naturals
              </p>
              <h2 id="about-home-heading" className="font-serif text-3xl md:text-4xl font-semibold text-[#132A1E]">
                Rooted in Goa. Connected to Global Opportunities.
              </h2>
            </div>
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm md:text-base text-[#2E3E33] leading-relaxed">
                Amrut Sanjivani Naturals is an emerging food ingredients sourcing and wholesale distribution business based in Goa, India. Our focus is on connecting buyers with quality food powder products through reliable sourcing, transparent communication and professional business relationships.
              </p>
              <Link
                to="/about"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#132A1E] hover:text-[#9A4E0D] transition-colors"
              >
                <span>Read more about our business model</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="space-y-6">
            <h3 className="font-serif text-2xl md:text-3xl font-semibold text-[#132A1E]">
              Why Partner With Us
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {WHY_CHOOSE_US.map((item) => (
                <div
                  key={item.index}
                  className="p-6 rounded-2xl bg-white/92 border border-[#132A1E]/15 space-y-2.5"
                >
                  <p className="text-xs font-mono tabular-nums text-[#9A4E0D] font-semibold">
                    {item.index}.
                  </p>
                  <h4 className="font-serif text-xl font-semibold text-[#132A1E]">{item.title}</h4>
                  <p className="text-sm text-[#48564E] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Wholesale Conversion Band */}
      <section className="py-16 bg-gradient-to-r from-[#163826] via-[#264E29] to-[#8C4D14] text-[#F9F7F2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#F4C44E]">
              B2B &amp; Bulk Distribution
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-semibold text-[#F9F7F2]">
              Your Trusted Partner for Bulk Food Ingredients.
            </h2>
            <p className="text-sm md:text-base text-[#F9F7F2]/85">
              Build a multi-product quotation request or speak directly with our Goa trade desk on WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3.5 shrink-0">
            <Link
              to="/wholesale"
              className="px-6 py-3.5 rounded-lg bg-[#F4C44E] text-[#132A1E] text-sm font-semibold hover:bg-[#F8D374] transition-colors whitespace-nowrap min-h-[48px] inline-flex items-center"
            >
              Open Wholesale Desk
            </Link>
            <a
              href={heroWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg border border-[#F9F7F2]/30 text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] transition-colors whitespace-nowrap min-h-[48px]"
            >
              <MessageCircle className="w-4 h-4 text-[#D6BA82]" />
              <span>{BRAND.whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
