import LegalLayout from "@/components/LegalLayout";

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" lastUpdated="May 2026">
      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">1. Data Collection</h2>
        <p>
          We collect information that you provide directly to us, such as when you create an account, 
          make a purchase, or sign up for our newsletter. This includes your name, email, and shipping address.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">2. How We Use Your Data</h2>
        <p>
          Your data allows us to process orders, improve our website experience, and send you updates about 
          new collections (if you opt-in). We never sell your personal information to third parties.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">3. Cookies</h2>
        <p>
          Our website uses cookies to enhance browsing experience and analyze site traffic. 
          You can choose to disable cookies through your browser settings.
        </p>
      </section>

      <section>
        <h2 className="text-lg font-bold text-black uppercase tracking-tight mb-4">4. Security</h2>
        <p>
          We implement industry-standard security measures (SSL encryption) to protect your personal data. 
          However, no method of transmission over the internet is 100% secure.
        </p>
      </section>
    </LegalLayout>
  );
}