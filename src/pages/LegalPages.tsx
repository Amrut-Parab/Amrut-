import { BRAND } from '../data/catalog';

export function PrivacyPolicyPage() {
  return (
    <div className="bg-transparent min-h-screen py-14 md:py-20">
      <div className="max-w-3xl mx-auto px-6 sm:px-10 py-10 rounded-2xl bg-white/92 border border-[#132A1E]/15 space-y-8">
        <header className="space-y-2 border-b border-[#DFD8CB] pb-6">
          <p className="text-xs font-semibold tracking-wider text-[#9A4E0D]">Legal</p>
          <h1 className="font-serif text-4xl font-semibold text-[#132A1E]">Privacy Policy</h1>
          <p className="text-xs text-[#48564E]">
            {BRAND.fullName} · {BRAND.location}
          </p>
        </header>

        <div className="space-y-6 text-sm text-[#48564E] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              1. Information We Collect
            </h2>
            <p>
              When you submit a wholesale quotation, bulk enquiry, or general business enquiry on this website, we collect only the details you voluntarily provide—such as your name, company name, email address, WhatsApp or phone number, delivery location, requested products, and enquiry notes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              2. How We Use Enquiry Information
            </h2>
            <p>
              We use your submitted contact and order details solely to review your request, prepare wholesale or bulk quotations, coordinate logistics discussions, and communicate with you via email or WhatsApp. We do not sell, rent, or distribute buyer contact records to third-party marketing lists.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              3. Data Retention &amp; Access
            </h2>
            <p>
              Enquiry records are retained only as long as necessary to process trade correspondence and maintain business records. You may request correction or deletion of your enquiry details at any time by writing to{' '}
              <a href={`mailto:${BRAND.email}`} className="text-[#132A1E] font-semibold underline">
                {BRAND.email}
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              4. External Messaging Links
            </h2>
            <p>
              Clicking WhatsApp links on this website directs you to WhatsApp&apos;s platform, which operates under its own privacy terms and policies.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="bg-transparent min-h-screen py-14 md:py-20">
      <div className="max-w-3xl mx-auto px-6 sm:px-10 py-10 rounded-2xl bg-white/92 border border-[#132A1E]/15 space-y-8">
        <header className="space-y-2 border-b border-[#DFD8CB] pb-6">
          <p className="text-xs font-semibold tracking-wider text-[#9A4E0D]">Legal</p>
          <h1 className="font-serif text-4xl font-semibold text-[#132A1E]">Terms &amp; Conditions</h1>
          <p className="text-xs text-[#48564E]">
            {BRAND.fullName} · {BRAND.location}
          </p>
        </header>

        <div className="space-y-6 text-sm text-[#48564E] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              1. Wholesale &amp; Quotation Scope
            </h2>
            <p>
              All products listed on this website—including Moringa Leaf Powder, Onion Powder, Banana Powder, Ginger Powder, and Garlic Powder—are offered on a Price on Request basis. Submitting an enquiry form or Bulk Enquiry Builder request constitutes a quotation request and not a binding purchase contract.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              2. Pricing, Availability &amp; Packaging
            </h2>
            <p>
              Wholesale pricing, pack availability (1 kg, 5 kg, 10 kg, 25 kg, and 50 kg), dispatch timelines, and freight terms are confirmed individually in formal quotations issued by {BRAND.fullName} based on current stock and buyer delivery destination.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              3. Accuracy of Information
            </h2>
            <p>
              Product descriptions and packaging options on this website are provided for commercial trade reference. Specific commercial terms, batch details, and applicable regulatory documentation for specific trade shipments are agreed directly during order confirmation.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-serif text-2xl font-semibold text-[#132A1E]">
              4. Contact
            </h2>
            <p>
              Questions regarding these terms may be directed to{' '}
              <a href={`mailto:${BRAND.email}`} className="text-[#132A1E] font-semibold underline">
                {BRAND.email}
              </a>{' '}
              or via WhatsApp at {BRAND.whatsappDisplay}.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
