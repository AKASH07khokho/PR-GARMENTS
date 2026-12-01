function InfoLayout({ title, subtitle, children }) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <p className="text-xs uppercase tracking-[0.25em] text-neutral-500">{subtitle}</p>
      <h1 className="font-serif text-3xl sm:text-4xl mt-1 mb-8 pb-6 border-b border-[#E6DEC8]">{title}</h1>
      <div className="space-y-5 text-sm text-neutral-700 leading-relaxed">{children}</div>
    </div>
  );
}

export function AboutPage() {
  return (
    <InfoLayout title="About PR GARMENTS" subtitle="Our Heritage">
      <p>Founded with a singular vision, PR GARMENTS crafts minimalist, architectural clothing for men, women, and kids using breathable organic cotton and ethically sourced blends.</p>
      <p>Every piece is designed in-house with attention to drape, stitch density, and enduring comfort—bridging international luxury aesthetics with everyday wearability.</p>
    </InfoLayout>
  );
}

export function ContactPage() {
  return (
    <InfoLayout title="Contact Us" subtitle="Client Concierge">
      <p><strong>Owner:</strong> R. Surendar</p>
      <p><strong>WhatsApp & Orders:</strong> <a href="https://wa.me/919791305883" target="_blank" rel="noreferrer" className="underline">+91 9791305883</a></p>
      <p><strong>Mobile Numbers:</strong> +91 9791305883 / +91 9025611804</p>
      <p className="capitalize"><strong>Atelier Address:</strong> No.86, Sri Sakthi Nagar, Vadakuthu, Gandhi Nagar (Po), Neyveli, Cuddalore - 607801.</p>
    </InfoLayout>
  );
}

export function FaqPage() {
  return (
    <InfoLayout title="Frequently Asked Questions" subtitle="Help Center">
      <div><h3 className="font-serif text-lg text-[#0E0E0E]">How long does delivery take?</h3><p>Express orders are dispatched within 24 hours and delivered in 2–5 business days across India.</p></div>
      <div><h3 className="font-serif text-lg text-[#0E0E0E]">What is your return policy?</h3><p>We offer a 14-day hassle-free return and exchange policy for unworn garments with original tags.</p></div>
      <div><h3 className="font-serif text-lg text-[#0E0E0E]">Which payment methods do you accept?</h3><p>We accept Cash on Delivery (COD) and online payments via Razorpay (UPI, Cards, NetBanking).</p></div>
    </InfoLayout>
  );
}

export function PrivacyPolicyPage() {
  return (
    <InfoLayout title="Privacy Policy" subtitle="Legal">
      <p>PR GARMENTS respects your privacy. We collect only the information necessary to process orders, personalize your shopping experience, and communicate order updates.</p>
      <p>We never store credit card or payment credentials directly; all online transactions are processed securely through Razorpay.</p>
    </InfoLayout>
  );
}

export function TermsPage() {
  return (
    <InfoLayout title="Terms & Conditions" subtitle="Legal">
      <p>By accessing and placing an order with PR GARMENTS, you agree to our terms of service, pricing accuracy, and intellectual property guidelines.</p>
    </InfoLayout>
  );
}

export function ReturnPolicyPage() {
  return (
    <InfoLayout title="Return & Refund Policy" subtitle="Client Care">
      <p>Items may be returned within 14 days of delivery provided they are unworn, unwashed, and have all original tags attached. Refunds are processed within 5–7 business days.</p>
    </InfoLayout>
  );
}
