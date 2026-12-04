import { CheckCircle2, MessageCircle, X } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { useBulkEnquiry } from '../context/BulkEnquiryContext';
import { BRAND, PACK_SIZES, buildWhatsAppEnquiryUrl, type PackSize } from '../data/catalog';
import { getProductTheme } from '../data/productThemes';
import { BotanicalImage } from './BotanicalImage';

export function QuickEnquiryModal() {
  const { quickProduct, closeQuickEnquiry, addItem } = useBulkEnquiry();
  const [selectedPack, setSelectedPack] = useState<PackSize>('10 kg');
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<{ referenceCode: string; emailDispatched: boolean } | null>(null);

  useEffect(() => {
    if (quickProduct) {
      setSelectedPack(quickProduct.initialPack);
      setError('');
      setSubmittedRef(null);
    }
  }, [quickProduct]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && quickProduct) {
        closeQuickEnquiry();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickProduct, closeQuickEnquiry]);

  if (!quickProduct) {
    return null;
  }

  const { product } = quickProduct;
  const theme = getProductTheme(product.id);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'product',
          customerName,
          companyName,
          email,
          whatsapp,
          enquiryCategory: 'Product Price Request',
          deliveryLocation,
          message,
          items: [
            {
              productId: product.id,
              productName: product.name,
              quantityKg: selectedPack,
            },
          ],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Please verify your details and try again.');
        return;
      }

      setSubmittedRef({
        referenceCode: data.enquiry.referenceCode,
        emailDispatched: Boolean(data.enquiry.emailDispatched),
      });
    } catch {
      setError('Unable to reach the enquiry server. Please use WhatsApp or email directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappDirectUrl = buildWhatsAppEnquiryUrl(
    `Hello ${BRAND.fullName}, I would like to request pricing for ${product.name} (${selectedPack} pack).`,
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-enquiry-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#132A1E]/60 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-xl bg-[#F9F7F2] border border-[#DFD8CB] rounded-2xl shadow-2xl overflow-hidden my-8">
        <div className={`h-1.5 w-full ${theme.topBar}`} aria-hidden="true" />
        <div className={`flex items-center justify-between px-6 py-4 ${theme.cardSurface} border-b ${theme.cardBorder}`}>
          <div>
            <p className={`text-xs font-medium ${theme.categoryText}`}>Price on Request</p>
            <h2 id="quick-enquiry-title" className="font-serif text-2xl font-semibold text-[#132A1E]">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeQuickEnquiry}
            aria-label="Close modal"
            className="w-10 h-10 rounded-lg inline-flex items-center justify-center text-[#132A1E] hover:bg-[#E3DCCF] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {submittedRef ? (
            <div className="space-y-5 py-2">
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#EFEAE0] border border-[#DFD8CB]">
                <CheckCircle2 className="w-5 h-5 text-[#132A1E] shrink-0 mt-0.5" />
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-[#132A1E]">
                    Price enquiry recorded — Ref{' '}
                    <span className="font-mono tabular-nums">{submittedRef.referenceCode}</span>
                  </p>
                  <p className="text-[#48564E]">
                    Your quotation request for {product.name} ({selectedPack}) has been saved to our enquiry desk.
                    {submittedRef.emailDispatched
                      ? ' An email notification has also been dispatched.'
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-sm font-semibold hover:bg-[#1E3D2B] transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#D6BA82]" />
                  <span>Follow up on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={closeQuickEnquiry}
                  className="px-4 py-2.5 rounded-lg border border-[#DFD8CB] text-sm font-medium text-[#132A1E] hover:bg-[#EFEAE0] transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-4 pb-4 border-b border-[#DFD8CB]">
                <BotanicalImage
                  src={product.image}
                  alt={product.name}
                  className="w-20 h-16 rounded-lg object-cover shrink-0 border border-[#DFD8CB]"
                />
                <div className="text-sm">
                  <p className="text-[#48564E]">{product.category}</p>
                  <p className="text-xs text-[#6A756E] mt-1">
                    Need multiple powders in one quote?{' '}
                    <button
                      type="button"
                      onClick={() => {
                        addItem(product, selectedPack);
                        closeQuickEnquiry();
                      }}
                      className="text-[#132A1E] font-semibold underline underline-offset-2 hover:text-[#B58E46]"
                    >
                      Add to Bulk Enquiry Builder
                    </button>
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#132A1E] mb-2">
                  Select Pack Quantity
                </label>
                <div className="flex flex-wrap gap-2">
                  {PACK_SIZES.map((pack) => (
                    <button
                      key={pack}
                      type="button"
                      onClick={() => setSelectedPack(pack)}
                      className={`px-3 py-2 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors min-h-[40px] ${
                        selectedPack === pack
                          ? `${theme.activePackBtn} border-transparent`
                          : 'bg-white text-[#132A1E] border-[#DFD8CB] hover:bg-[#EFEAE0]'
                      }`}
                    >
                      {pack}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="qe-name" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    Full Name *
                  </label>
                  <input
                    id="qe-name"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DFD8CB] text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="qe-company" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    Company / Business Name
                  </label>
                  <input
                    id="qe-company"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DFD8CB] text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="qe-email" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    Email Address *
                  </label>
                  <input
                    id="qe-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DFD8CB] text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="qe-whatsapp" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    id="qe-whatsapp"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DFD8CB] text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="qe-location" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Delivery Location
                </label>
                <input
                  id="qe-location"
                  value={deliveryLocation}
                  onChange={(e) => setDeliveryLocation(e.target.value)}
                  placeholder="City, State, or Country"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DFD8CB] text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="qe-message" className="block text-xs font-semibold text-[#132A1E] mb-1">
                  Additional Notes
                </label>
                <textarea
                  id="qe-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Mention order frequency, packaging preference, or target timeline"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-[#DFD8CB] text-sm text-[#14221B] focus:border-[#132A1E] focus:outline-none"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#132A1E] hover:text-[#B58E46] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Enquire via WhatsApp instead</span>
                </a>

                <button
                  type="submit"
                  disabled={submitting}
                  className={`px-5 py-2.5 rounded-lg text-sm font-semibold disabled:opacity-60 transition-colors min-h-[44px] ${theme.primaryBtn}`}
                >
                  {submitting ? 'Submitting...' : 'Submit Price Request'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
