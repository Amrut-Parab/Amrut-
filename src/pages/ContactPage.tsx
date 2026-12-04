import { CheckCircle2, Globe, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { BRAND, buildWhatsAppEnquiryUrl } from '../data/catalog';

export function ContactPage() {
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<{
    referenceCode: string;
    emailDispatched: boolean;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'contact',
          customerName,
          companyName,
          email,
          whatsapp,
          enquiryCategory: 'General Business Enquiry',
          deliveryLocation,
          message,
          items: [],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || 'Please check your contact fields and try again.');
        return;
      }

      setSubmitted({
        referenceCode: data.enquiry.referenceCode,
        emailDispatched: Boolean(data.enquiry.emailDispatched),
      });
      setMessage('');
    } catch {
      setError('Unable to reach the server. Please message us directly via WhatsApp or email.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappUrl = buildWhatsAppEnquiryUrl(
    `Hello ${BRAND.fullName}, I am reaching out regarding a business enquiry.`,
  );

  return (
    <div className="bg-transparent min-h-screen py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <header className="space-y-3 border-b border-[#132A1E]/15 pb-8 max-w-3xl">
          <p className="text-xs font-semibold tracking-wider text-[#9A4E0D]">
            Contact AMRUT SANJIVANI NATURALS
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-semibold text-[#132A1E]">
            Connect With Our Goa Trade Desk
          </h1>
          <p className="text-sm md:text-base text-[#48564E] leading-relaxed">
            Reach out directly for wholesale pricing, sample packs, bulk availability, or long-term supply conversations.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Direct Channels & Map Placeholder */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-2xl bg-white border border-[#DFD8CB] space-y-5">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
                  AMRUT SANJIVANI NATURALS
                </h2>
                <p className="text-xs text-[#48564E] mt-0.5">{BRAND.tagline}</p>
              </div>

              <div className="space-y-4 text-sm pt-2 border-t border-[#DFD8CB]">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#B58E46] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#132A1E]">Business Location</p>
                    <p className="text-[#48564E]">{BRAND.location}</p>
                    <p className="text-xs text-[#6A756E] mt-0.5">
                      Registered street address: To be added prior to launch
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-[#1E3D2B] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#132A1E]">WhatsApp Business Desk</p>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#132A1E] underline underline-offset-4 hover:text-[#B58E46] tabular-nums"
                    >
                      {BRAND.whatsappDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#1E3D2B] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#132A1E]">Email Enquiry</p>
                    <a
                      href={`mailto:${BRAND.email}`}
                      className="text-[#132A1E] underline underline-offset-4 hover:text-[#B58E46]"
                    >
                      {BRAND.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="w-4 h-4 text-[#1E3D2B] shrink-0 mt-1" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#132A1E]">Social Media Channels</p>
                    <p className="text-xs text-[#6A756E] mt-0.5">
                      LinkedIn · Instagram · Trade Directory — Official profile URLs to be configured
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-xs font-semibold hover:bg-[#1E3D2B] transition-colors min-h-[42px]"
                >
                  <MessageCircle className="w-4 h-4 text-[#D6BA82]" />
                  <span>Message on WhatsApp</span>
                </a>
                <a
                  href={`mailto:${BRAND.email}?subject=Business%20Enquiry%20-%20Amrut%20Sanjivani%20Naturals`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#DFD8CB] bg-[#F9F7F2] text-[#132A1E] text-xs font-semibold hover:bg-[#EFEAE0] transition-colors min-h-[42px]"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send Email</span>
                </a>
              </div>
            </div>

            {/* Map Location Section (To Be Configured) */}
            <div className="p-6 rounded-2xl bg-white/90 border border-[#132A1E]/15 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold text-[#132A1E]">
                  Location &amp; Map
                </h2>
                <span className="text-xs font-mono text-[#48564E]">Goa, India</span>
              </div>
              <div className="rounded-xl bg-[#FDF7E4] border border-[#E7D59F] p-6 text-center space-y-2">
                <MapPin className="w-7 h-7 text-[#132A1E] mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-[#132A1E]">
                  Goa Operations Location — Map Coordinates Pending Configuration
                </p>
                <p className="text-xs text-[#48564E] max-w-sm mx-auto leading-relaxed">
                  Exact warehouse and office pin coordinates will be published here once finalized. Connect via WhatsApp or email for dispatch and pickup coordination.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Business Enquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#DFD8CB] rounded-2xl p-6 md:p-8">
            <div className="space-y-1 pb-5 mb-5 border-b border-[#DFD8CB]">
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-[#132A1E]">
                Business Enquiry Form
              </h2>
              <p className="text-sm text-[#48564E]">
                Send your message directly to our trade desk. All submissions receive a tracked reference code.
              </p>
            </div>

            {submitted ? (
              <div className="p-6 rounded-xl bg-[#EFEAE0] border border-[#DFD8CB] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#132A1E] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-2xl font-semibold text-[#132A1E]">
                      Message Recorded
                    </h3>
                    <p className="text-sm text-[#48564E]">
                      Reference:{' '}
                      <span className="font-mono tabular-nums font-semibold text-[#132A1E]">
                        {submitted.referenceCode}
                      </span>
                    </p>
                    <p className="text-sm text-[#48564E]">
                      Thank you for contacting {BRAND.fullName}.
                      {submitted.emailDispatched
                        ? ` Email copy dispatched to ${BRAND.email}.`
                        : ' Your enquiry is logged in our management desk.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSubmitted(null)}
                  className="px-4 py-2.5 rounded-lg bg-[#132A1E] text-[#F9F7F2] text-xs font-semibold"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ct-name" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Your Name *
                    </label>
                    <input
                      id="ct-name"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-company" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Company / Organization
                    </label>
                    <input
                      id="ct-company"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ct-email" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      Email Address *
                    </label>
                    <input
                      id="ct-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="ct-whatsapp" className="block text-xs font-semibold text-[#132A1E] mb-1">
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      id="ct-whatsapp"
                      type="tel"
                      required
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ct-location" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    City / Region
                  </label>
                  <input
                    id="ct-location"
                    value={deliveryLocation}
                    onChange={(e) => setDeliveryLocation(e.target.value)}
                    placeholder="Where is your business located?"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#F9F7F2] border border-[#DFD8CB] text-sm text-[#14221B] focus:bg-white focus:border-[#132A1E] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ct-message" className="block text-xs font-semibold text-[#132A1E] mb-1">
                    Enquiry Message *
                  </label>
                  <textarea
                    id="ct-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell us about the ingredients, quantities, or business partnership you would like to discuss..."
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
                    {submitting ? 'Sending Message...' : 'Send Business Enquiry'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
