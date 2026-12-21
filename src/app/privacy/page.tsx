import { siteConfig } from "@/data/site-config";
import { generatePageMetadata } from "@/lib/metadata";

export const metadata = generatePageMetadata({
  title: "Privacy Policy",
  description: "Privacy policy for SourceRating inquiries and website communications.",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <section className="pt-28 pb-20 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-gray-950">Privacy Policy</h1>
        <p className="mt-4 text-gray-600 leading-relaxed">
          SourceRating collects only the information needed to respond to inquiries, send requested newsletter updates, and provide sourcing, inspection, and advisory services.
        </p>
        <div className="mt-10 space-y-8 text-gray-700 leading-relaxed">
          <div>
            <h2 className="text-xl font-bold text-gray-950 mb-3">Information we collect</h2>
            <p>When you contact us, we may collect your name, email address, company, country, supplier details, product information, and project requirements.</p>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-950 mb-3">How we use information</h2>
            <p>We use your information to respond to inquiries, scope services, prepare proposals, perform requested work, and maintain business records.</p>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-950 mb-3">Sharing</h2>
            <p>We do not sell personal information. Project information is shared only when needed to perform requested services or when required by law.</p>
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-950 mb-3">Newsletter subscriptions</h2>
            <p>If you subscribe, we store your email address, the page you subscribed from, any optional tender digest preferences you choose, the time and your subscription status in our database on Cloudflare, and use them only to send SR Insight updates and to manage your subscription. To limit abuse we also keep a short-lived one-way hash of your network address, not the address itself. Subscribing is optional and separate from the Google Analytics choice below. To unsubscribe, use the link in an email or contact us using the address below.</p>
          </div>
          <div><h2 className="text-xl font-bold text-gray-950 mb-3">Optional Google Analytics</h2><p>With your permission, Google Analytics uses cookies and receives page addresses, browser/device information and bounded interaction events. It stays off until you choose Allow analytics. Use the Analytics control to withdraw or change your choice. Advertising storage and personalization are disabled. See Google’s privacy policy for its processing practices. <a href="https://policies.google.com/privacy">Google privacy policy</a>.</p></div>
          <div>
            <h2 className="text-xl font-bold text-gray-950 mb-3">Contact</h2>
            <p>{siteConfig.operatorNotice} Contact:{" "}
              <a className="text-brand-700 font-medium" href={`mailto:${siteConfig.contact.email}`}>{siteConfig.contact.email}</a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
