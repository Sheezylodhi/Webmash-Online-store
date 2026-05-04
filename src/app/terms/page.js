import LegalLayout from "@/components/LegalLayout";

export default function TermsPage() {
  return (
    <LegalLayout title="Terms & Conditions" lastUpdated="May 2026">
      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">1. Agreement to Terms</h2>
        <p>
          Welcome to MYSHOP. By accessing our website, you agree to be bound by these Terms and Conditions. 
          If you disagree with any part of these terms, please do not use our services.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">2. Intellectual Property</h2>
        <p>
          The content, logo, designs, and graphics on this site are the exclusive property of MYSHOP Studio. 
          Unauthorized use or reproduction is strictly prohibited.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">3. Purchases & Payment</h2>
        <p>
          We reserve the right to refuse any order you place with us. Prices for our products are subject to change without notice. 
          All payments are processed through secure encrypted gateways.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">4. Shipping & Returns</h2>
        <p>
          Please refer to our Shipping Policy for details. Returns are accepted within 15 days of delivery, 
          provided the items are in original condition with tags intact.
        </p>
      </section>
    </LegalLayout>
  );
}