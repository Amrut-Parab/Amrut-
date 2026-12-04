import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { useBulkEnquiry } from '../context/BulkEnquiryContext';
import { PRODUCTS, PRODUCT_CATEGORIES, type ProductCategory } from '../data/catalog';

export function ProductsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('All');
  const { items } = useBulkEnquiry();

  const filtered = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortTagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="bg-transparent min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#132A1E]/15 pb-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-[#9A4E0D]">
              Product Catalogue
            </p>
            <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#132A1E]">
              Natural Food Powders
            </h1>
            <p className="text-sm md:text-base text-[#2E3E33] leading-relaxed">
              Browse all wholesale and bulk food powder offerings available in 1 kg, 5 kg, 10 kg, 25 kg, and 50 kg packaging options. Pricing is provided on request.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search
                className="w-4 h-4 text-[#48564E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Filter products by keyword"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ingredients..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/95 border border-[#132A1E]/20 text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none min-h-[44px]"
              />
            </div>

            {items.length > 0 && (
              <Link
                to="/wholesale#bulk-builder"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-xs font-semibold whitespace-nowrap min-h-[44px] tabular-nums"
              >
                Review Bulk Quote ({items.length})
              </Link>
            )}
          </div>
        </header>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Category filter">
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors min-h-[40px] whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#132A1E] text-[#F9F7F2]'
                  : 'bg-white/85 text-[#132A1E] border border-[#132A1E]/15 hover:bg-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center bg-white border border-[#DFD8CB] rounded-2xl space-y-3">
            <p className="font-serif text-2xl font-semibold text-[#132A1E]">
              No matching food powders found
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-xs font-semibold"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
