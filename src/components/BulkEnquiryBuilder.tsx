import { CheckCircle2, MessageCircle, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useBulkEnquiry } from '../context/BulkEnquiryContext';
import {
  BRAND,
  PACK_SIZES,
  PRODUCTS,
  buildWhatsAppEnquiryUrl,
  type PackSize,
} from '../data/catalog';
import { getProductTheme } from '../data/productThemes';
import { BotanicalImage } from './BotanicalImage';

export function BulkEnquiryBuilder() {
  const { items, addItem, updateItemPack, removeItem, clearItems } = useBulkEnquiry();

  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [enquiryCategory, setEnquiryCategory] = useState('Bulk Purchase');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    emailDispatched: boolean;
    summaryText: string;
  } | null>(null);

  const toggleProduct = (productId: string) => {
    const existing = items.find((i) => i.productId === productId);
    if (existing) {
      removeItem(productId);
    } else {
      const product = PRODUCTS.find((p) => p.id === productId);
      if (product) {
        addItem(product, '25 kg');
      }
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Please select at least one ingredient product in the Bulk Enquiry Builder.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'bulk',
          customerName,
          companyName,
          email,
          whatsapp,
          enquiryCategory,
          deliveryLocation,
          message,
          items: items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            quantityKg: item.quantityKg,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Please check your details and try again.');
        return;
      }

      const summaryText = items.map((i) => `${i.productName} (${i.quantityKg})`).join(', ');
      setSubmitted({
        referenceCode: data.enquiry.referenceCode,
        emailDispatched: Boolean(data.enquiry.emailDispatched),
        summaryText,
      });
      clearItems();
      setMessage('');
    } catch {
      setError('Unable to reach the server right now. Please try sending via WhatsApp below.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappSummary = buildWhatsAppEnquiryUrl(
    items.length > 0
      ? `Hello ${BRAND.fullName}, I would like a combined wholesale quote for:\n${items
          .map((i) => `- ${i.productName}: ${i.quantityKg}`)
          .join('\n')}${deliveryLocation ? `\nDelivery Location: ${deliveryLocation}` : ''}`
      : `Hello ${BRAND.fullName}, I would like to discuss a multi-product wholesale quotation.`,
  );

  return (
    <section
      id="bulk-builder"
      aria-labelledby="bulk-builder-heading"
      className="bg-white border border-[#DFD8CB] rounded-2xl p-6 md:p-8 lg:p-10"
    >
      <div className="max-w-3xl space-y-2 pb-6 border-b border-[#DFD8CB]">
        <p className="text-xs font-semibold tracking-wider text-[#B58E46]">
          Combined Multi-Product Quote
        </p>
        <h2 id="bulk-builder-heading" className="font-serif text-3xl font-semibold text-[#132A1E]">
          Bulk Enquiry Builder
        </h2>
        <p className="text-sm text-[#48564E] leading-relaxed">
          Select multiple natural food powders, assign pack quantities (<span className="font-mono">1 kg</span> to{' '}
          <span className="font-mono">50 kg</span>), and submit a single consolidated wholesale enquiry.
        </p>
      </div>

      {submitted ? (
        <div className="mt-6 p-6 rounded-xl bg-[#EFEAE0] border border-[#DFD8CB] space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#132A1E] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p className="text-base font-semibold text-[#132A1E]">
                Combined Bulk Enquiry Recorded — Reference{' '}
                <span className="font-mono tabular-nums">{submitted.referenceCode}</span>
              </p>
              <p className="text-sm text-[#48564E]">
                Items requested: <span className="font-medium text-[#132A1E]">{submitted.summaryText}</span>.
                {submitted.emailDispatched
                  ? ` Email confirmation sent to ${BRAND.email}.`
                  : ' Saved directly in our trade enquiry management desk.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href={buildWhatsAppEnquiryUrl(
                `Hello ${BRAND.fullName}, I just submitted Bulk Enquiry ${submitted.referenceCode} (${submitted.summaryText}).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#D6BA82]" />
              <span>Share Reference on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() => setSubmitted(null)}
              className="px-4 py-2.5 rounded-lg border border-[#DFD8CB] bg-white text-sm font-medium text-[#132A1E] hover:bg-[#F9F7F2] transition-colors"
            >
              Build Another Enquiry
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Left: Product Picker & Selected Quantities */}
          <div className="lg:col-span-6 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#132A1E]">
                1. Choose Ingredients to Include ({items.length} selected)
              </p>
              <div className="space-y-2.5">
                {PRODUCTS.map((product) => {
                  const selected = items.find((i) => i.productId === product.id);
                  const theme = getProductTheme(product.id);
                  return (
                    <div
                      key={product.id}
                      className={`rounded-xl border overflow-hidden transition-colors ${
                        selected
                          ? `${theme.cardSurface} ${theme.cardBorder}`
                          : 'bg-white border-[#DFD8CB] hover:bg-[#F9F7F2]/60'
                      }`}
                    >
                      <div className={`h-1 w-full ${theme.topBar}`} aria-hidden="true" />
                      <div className="p-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <BotanicalImage
                              src={product.image}
                              alt={product.name}
                              className={`w-12 h-12 rounded-lg object-cover shrink-0 border ${theme.cardBorder}`}
                            />
                            <div className="min-w-0">
                              <p className="font-serif text-lg font-semibold text-[#132A1E] truncate">
                                {product.name}
                              </p>
                              <p className={`text-xs ${theme.categoryText}`}>{product.priceLabel}</p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleProduct(product.id)}
                            aria-label={selected ? `Remove ${product.name}` : `Add ${product.name}`}
                            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors min-h-[38px] shrink-0 ${
                              selected
                                ? 'bg-white border border-[#DFD8CB] text-[#132A1E] hover:bg-[#EFEAE0]'
                                : theme.primaryBtn
                            }`}
                          >
                            {selected ? (
                              <>
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Remove</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>Select</span>
                              </>
                            )}
                          </button>
                        </div>

                        {selected && (
                          <div className={`mt-3 pt-3 border-t ${theme.cardBorder} flex flex-wrap items-center justify-between gap-2`}>
                            <span className="text-xs font-medium text-[#48564E]">Pack quantity:</span>
                            <div className="flex flex-wrap gap-1.5">
                              {PACK_SIZES.map((pack) => (
                                <button
                                  key={pack}
                                  type="button"
                                  onClick={() => updateItemPack(product.id, pack as PackSize)}
                                  className={`px-2.5 py-1 rounded text-xs font-mono tabular-nums transition-colors min-h-[32px] ${
                                    selected.quantityKg === pack
                                      ? theme.activePackBtn
                                      : 'bg-white border border-[#DFD8CB] text-[#132A1E] hover:bg-[#EFEAE0]'
                                  }`}
                                >
                                  {pack}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Buyer Details & Submission */}
          <form onSubmit={handleSubmit} className="lg:col-span-6 space-y-4">
            <p className="text-xs font-semibold text-[#132A1E]">
              2. Buyer &amp; Dispatch Details
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="bb-name" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Customer Name *
                </label>
                <input
                  id="bb-name"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="bb-company" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Company Name
                </label>
                <input
                  id="bb-company"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Business / Hotel / Distributor"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="bb-email" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Email *
                </label>
                <input
                  id="bb-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="bb-whatsapp" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  WhatsApp Number *
                </label>
                <input
                  id="bb-whatsapp"
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="bb-cat" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Enquiry Type
                </label>
                <select
                  id="bb-cat"
                  value={enquiryCategory}
                  onChange={(e) => setEnquiryCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                >
                  <option value="Bulk Purchase">Bulk Purchase Enquiry</option>
                  <option value="Wholesale Quotation">Wholesale Quotation</option>
                  <option value="Distributor Partnership">Distributor Enquiry</option>
                  <option value="Hotel & Restaurant Supply">Hotel &amp; Restaurant Supply</option>
                  <option value="Food Processing Industry">Food Processing Industry</option>
                  <option value="Long-Term Partnership">Long-Term Business Partnership</option>
                </select>
              </div>
              <div>
                <label htmlFor="bb-location" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Delivery Location *
                </label>
                <input
                  id="bb-location"
                  required
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  placeholder="City, State, or Country"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="bb-message" className="block text-xs font-semibold text-[#132A1E] mb-1">
                Additional Message
              </label>
              <textarea
                id="bb-message"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share expected monthly volume, delivery timeline, or packaging preferences..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <a
                href={whatsappSummary}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#132A1E] hover:text-[#B58E46] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Selection via WhatsApp</span>
              </a>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] disabled:opacity-60 transition-colors min-h-[44px]"
              >
                {submitting ? 'Submitting Quote...' : 'Submit Combined Bulk Enquiry'}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
