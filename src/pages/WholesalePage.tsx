import { CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { BulkEnquiryBuilder } from '../components/BulkEnquiryBuilder';
import {
  BRAND,
  PACK_SIZES,
  PRODUCTS,
  buildWhatsAppEnquiryUrl,
  type PackSize,
} from '../data/catalog';

const WHOLESALE_CHANNELS = [
  {
    index: '01',
    title: 'Bulk Purchase Enquiries',
    description:
      'Commercial-grade bulk pack enquiries starting from 10 kg, 25 kg, and 50 kg volumes for single or multi-SKU orders.',
  },
  {
    index: '02',
    title: 'Wholesale Quotations',
    description:
      'Transparent, volume-aligned wholesale quotes tailored to your order size, delivery destination, and dispatch frequency.',
  },
  {
    index: '03',
    title: 'Distributor Enquiries',
    description:
      'Regional trade and distribution supply partnerships across all five natural food powder lines.',
  },
  {
    index: '04',
    title: 'Hotel & Restaurant Supply',
    description:
      'Dependable kitchen-ready culinary powders engineered for consistent daily prep across hospitality outlets.',
  },
  {
    index: '05',
    title: 'Food Processing Industry',
    description:
      'Consistent dry powder ingredients suited for seasoning blenders, snack makers, bakeries, and beverage formulators.',
  },
  {
    index: '06',
    title: 'Long-Term Business Partnerships',
    description:
      'Structured recurring procurement support and future private-label collaboration as your volume grows.',
  },
];

export function WholesalePage() {
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [enquiryType, setEnquiryType] = useState('Wholesale Quotation');
  const [selectedProductId, setSelectedProductId] = useState(PRODUCTS[0].id);
  const [requiredQuantity, setRequiredQuantity] = useState<PackSize | 'Custom Bulk'>('25 kg');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    emailDispatched: boolean;
  } | null>(null);

  const selectedProduct = PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'wholesale',
          customerName,
          companyName,
          email,
          whatsapp,
          enquiryCategory: enquiryType,
          deliveryLocation,
          message,
          items: [
            {
              productId: selectedProduct.id,
              productName: selectedProduct.name,
              quantityKg: requiredQuantity,
            },
          ],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Please check the required fields and try again.');
        return;
      }

      setSubmitted({
        referenceCode: data.enquiry.referenceCode,
        emailDispatched: Boolean(data.enquiry.emailDispatched),
      });
      setMessage('');
    } catch {
      setError('Unable to reach the enquiry server. Please try WhatsApp or email directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-transparent min-h-screen">
      {/* Header */}
      <section className="bg-gradient-to-r from-[#163826] via-[#264E29] to-[#8C4D14] text-[#F9F7F2] py-16 md:py-20 border-b border-[#1E3D2B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-semibold tracking-wider text-[#F4C44E]">
            Wholesale &amp; B2B Supply · {BRAND.location}
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#F9F7F2] max-w-3xl leading-tight">
            Your Trusted Partner for Bulk Food Ingredients.
          </h1>
          <p className="text-sm md:text-base text-[#F9F7F2]/85 max-w-2xl leading-relaxed">
            Direct wholesale quotations for hotels, restaurants, bakeries, food processors, specialty retailers, and ingredient distributors. Pricing is tailored on request by volume and delivery location.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 md:py-20 space-y-16">
        {/* 6 Wholesale Partnership Pillars */}
        <section aria-labelledby="b2b-streams-heading" className="space-y-6">
          <div className="space-y-2">
            <h2 id="b2b-streams-heading" className="font-serif text-3xl font-semibold text-[#132A1E]">
              Wholesale Supply Programmes
            </h2>
            <p className="text-sm text-[#48564E]">
              Structured trade support across hospitality, food manufacturing, and distribution channels.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHOLESALE_CHANNELS.map((channel) => (
              <div
                key={channel.index}
                className="p-6 rounded-2xl bg-white border border-[#DFD8CB] space-y-2"
              >
                <p className="text-xs font-mono tabular-nums text-[#B58E46] font-medium">
                  {channel.index}.
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#132A1E]">{channel.title}</h3>
                <p className="text-sm text-[#48564E] leading-relaxed">{channel.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Single-Product / Primary Wholesale Enquiry Form */}
        <section
          aria-labelledby="wholesale-form-heading"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
        >
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[#B58E46]">
                Direct Trade Desk
              </p>
              <h2 id="wholesale-form-heading" className="font-serif text-3xl font-semibold text-[#132A1E]">
                Request a Wholesale Quotation
              </h2>
              <p className="text-sm text-[#48564E] leading-relaxed">
                Complete the enquiry form with your product and pack requirement. Every submission is recorded with a reference number for transparent follow-up.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white/90 border border-[#132A1E]/15 space-y-4">
              <p className="text-xs font-semibold text-[#132A1E]">Direct Desk Contacts</p>
              <div className="space-y-3 text-sm">
                <a
                  href={`mailto:${BRAND.email}`}
                  className="flex items-center gap-2.5 text-[#132A1E] hover:text-[#B58E46] transition-colors"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>{BRAND.email}</span>
                </a>
                <a
                  href={buildWhatsAppEnquiryUrl(
                    `Hello ${BRAND.fullName}, I would like to discuss a wholesale food powder order.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 text-[#132A1E] hover:text-[#B58E46] transition-colors tabular-nums"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>WhatsApp: {BRAND.whatsappDisplay}</span>
                </a>
              </div>
              <p className="text-xs text-[#48564E] pt-2 border-t border-[#DFD8CB]">
                Ordering multiple powders together? Use the{' '}
                <a href="#bulk-builder" className="font-semibold text-[#132A1E] underline underline-offset-2">
                  Bulk Enquiry Builder
                </a>{' '}
                below to submit one combined request.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DFD8CB] rounded-2xl p-6 md:p-8">
            {submitted ? (
              <div className="p-6 rounded-xl bg-[#EFEAE0] border border-[#DFD8CB] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#132A1E] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-2xl font-semibold text-[#132A1E]">
                      Wholesale Enquiry Submitted
                    </h3>
                    <p className="text-sm text-[#48564E]">
                      Reference Number:{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#132A1E]">
                        {submitted.referenceCode}
                      </span>
                    </p>
                    <p className="text-sm text-[#48564E]">
                      Your enquiry for {selectedProduct.name} ({requiredQuantity}) has been saved to our trade desk.
                      {submitted.emailDispatched
                        ? ` Email notification dispatched to ${BRAND.email}.`
                        : ''}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppEnquiryUrl(
                      `Hello ${BRAND.fullName}, I submitted Wholesale Enquiry ${submitted.referenceCode} for ${selectedProduct.name} (${requiredQuantity}).`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold"
                  >
                    <MessageCircle className="w-4 h-4 text-[#D6BA82]" />
                    <span>Connect on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(null)}
                    className="px-4 py-2.5 rounded-lg border border-[#DFD8CB] bg-white text-sm font-medium text-[#132A1E]"
                  >
                    Submit Another Request
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ws-name" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Customer Name *
                    </label>
                    <input
                      id="ws-name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ws-company" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Company Name
                    </label>
                    <input
                      id="ws-company"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Hotel, Bakery, Distributor, etc."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ws-email" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Email Address *
                    </label>
                    <input
                      id="ws-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ws-whatsapp" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      WhatsApp Number *
                    </label>
                    <input
                      id="ws-whatsapp"
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="ws-type" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Enquiry Category
                    </label>
                    <select
                      id="ws-type"
                      value={enquiryType}
                      onChange={(e) => setEnquiryType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    >
                      <option value="Wholesale Quotation">Wholesale Quotation</option>
                      <option value="Bulk Purchase">Bulk Purchase</option>
                      <option value="Distributor Enquiry">Distributor Enquiry</option>
                      <option value="Hotel & Restaurant Supply">Hotel &amp; Restaurant Supply</option>
                      <option value="Food Processing Industry">Food Processing Industry</option>
                      <option value="Long-Term Business Partnership">Long-Term Partnership</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ws-product" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Product Selection *
                    </label>
                    <select
                      id="ws-product"
                      value={selectedProductId}
                      onChange={(e) => setSelectedProductId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    >
                      {PRODUCTS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="ws-qty" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Required Quantity *
                    </label>
                    <select
                      id="ws-qty"
                      value={requiredQuantity}
                      onChange={(e) => setRequiredQuantity(e.target.value as PackSize | 'Custom Bulk')}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm font-mono text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    >
                      {PACK_SIZES.map((pack) => (
                        <option key={pack} value={pack}>
                          {pack}
                        </option>
                      ))}
                      <option value="Custom Bulk">Custom Bulk (50 kg+)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="ws-location" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    Delivery Location *
                  </label>
                  <input
                    id="ws-location"
                    required
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    placeholder="City, State, or Country"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ws-message" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    Additional Message
                  </label>
                  <textarea
                    id="ws-message"
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share order frequency, packaging requirements, or delivery timelines..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {error}
                  </p>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] disabled:opacity-60 transition-colors min-h-[46px]"
                  >
                    {submitting ? 'Submitting Enquiry...' : 'Submit Wholesale Enquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Combined Multi-Product Bulk Enquiry Builder */}
        <BulkEnquiryBuilder />
      </div>
    </div>
  );
}
