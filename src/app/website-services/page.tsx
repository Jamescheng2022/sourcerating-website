import Link from "next/link";
import { ArrowRight, Check, Globe2, MessageSquare, ShieldCheck } from "lucide-react";
import { generatePageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";

export const metadata = generatePageMetadata({
  title: "Website Services for Industrial & Small Businesses",
  description: "Professional, mobile-first multilingual websites for engineering, manufacturing and small businesses. Transparent launch pricing and a path to AI-enabled customer communication.",
  path: "/website-services",
  keywords: ["business website design", "industrial website design", "Arabic English website", "multilingual business website"],
});

const plans = [
  { name: "Essential", price: 199, renewal: 79, description: "A credible online presence.", items: ["Up to 5 pages", "One language", "Company, services and contact pages", "WhatsApp contact link"] },
  { name: "Business", price: 399, renewal: 129, description: "Built for international enquiries.", items: ["Up to 10 pages", "Two languages, including Arabic / English", "Products and project portfolio", "Enquiry and basic search optimization"] },
  { name: "Professional", price: 699, renewal: 199, description: "More room to grow.", items: ["Up to 20 pages", "Up to three languages", "Content management for agreed sections", "Integration-ready website architecture"] },
];
const principles = [
  { icon: ShieldCheck, title: "Your brand, your domain", text: "Your website should be a lasting business asset. The domain is registered in your name and your company retains its own content." },
  { icon: Globe2, title: "Local language. Global reach.", text: "Mobile-first layouts, multilingual content and right-to-left Arabic support help customers understand your business wherever they are." },
  { icon: MessageSquare, title: "From information to conversation", text: "Make it easy for customers to enquire today. Build a foundation for future AI assistance and business collaboration, without rebuilding your site." },
];

export default function WebsiteServicesPage() {
  const email = siteConfig.contact.email;
  const enquiry = `mailto:${email}?subject=Business%20website%20enquiry`;
  const partner = `mailto:${email}?subject=Website%20services%20partnership`;
  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3 py-5 text-sm text-gray-600">
        <Link href="/" className="hover:underline">← SourceRating articles</Link>
        <a href="#arabic" lang="ar" className="font-semibold text-[#23684f] underline underline-offset-4">العربية</a>
      </div>
      <section className="grid items-center gap-10 rounded-xl bg-[#173c30] px-6 py-12 text-white sm:px-10 md:grid-cols-[1.15fr_1fr] md:py-16">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#b9ded0]">WEBSITE SERVICES</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">Your website. Your brand. Your connection to the world.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#e3eee9] sm:text-lg">Professional websites for real businesses. We combine industry experience, AI-assisted production and proven web technology to make a strong digital presence accessible to smaller companies.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={enquiry} className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 font-semibold text-[#173c30]">Discuss your website <ArrowRight size={18}/></a>
            <a href="#plans" className="rounded-md border border-[#98b9aa] px-5 py-3 font-semibold">View pricing</a>
          </div>
        </div>
        <div aria-label="Illustration of a business website with a company profile, product catalogue and enquiry link" className="rounded-xl border border-white/30 bg-white p-3 text-[#173c30] shadow-xl">
          <div className="flex items-center gap-1.5 border-b border-gray-200 pb-3"><span className="h-2.5 w-2.5 rounded-full bg-[#b8c7bf]"/><span className="h-2.5 w-2.5 rounded-full bg-[#b8c7bf]"/><span className="h-2.5 w-2.5 rounded-full bg-[#b8c7bf]"/><span className="ml-2 rounded bg-gray-100 px-3 py-1 text-xs">your-company.com</span></div>
          <div className="rounded-md bg-[#e8efe9] p-5 mt-3">
            <div className="flex justify-between gap-2 text-xs font-semibold"><span>YOUR COMPANY</span><span>EN / AR</span></div>
            <Globe2 size={56} strokeWidth={1.1} className="my-5 text-[#23684f]"/>
            <p className="font-serif text-2xl font-bold">Built to do business.</p>
            <p className="mt-2 text-sm text-gray-600">Show what you do. Connect with the right customers.</p>
          </div>
          <div className="grid grid-cols-3 gap-2 py-3 text-center text-xs font-semibold">{["Services","Projects","Products"].map(item=><div key={item} className="rounded border border-gray-200 p-3">{item}</div>)}</div>
          <div className="rounded bg-[#23684f] py-3 text-center text-sm font-semibold text-white">Customer enquiries</div>
          <p className="mt-2 text-xs text-gray-500">Illustrative layout — not a client screenshot.</p>
        </div>
      </section>
      <section className="py-12 sm:py-16">
        <h2 className="font-serif text-3xl font-bold text-[#173c30]">More than a digital brochure.</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {principles.map(({icon: Icon,title,text})=><article key={title} className="rounded-lg border border-[#dfe6e0] bg-white p-6"><Icon size={26} className="text-[#23684f]"/><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-base leading-7 text-gray-600">{text}</p></article>)}
        </div>
        <p className="mt-5 max-w-3xl text-base leading-7 text-gray-600">We focus on engineering and construction companies, manufacturers, equipment suppliers, trading businesses and professional services. We use AI to assist content and implementation; your team approves all factual claims and translations before publication.</p>
      </section>
      <section id="plans" className="scroll-mt-5 border-t border-[#dfe6e0] py-12">
        <h2 className="font-serif text-3xl font-bold text-[#173c30]">Clear starting prices.</h2>
        <p className="mt-3 text-base leading-7 text-gray-600">Indicative launch packages in USD. Final scope and payment terms are confirmed in writing before work begins.</p>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {plans.map(plan=><article key={plan.name} className="flex flex-col rounded-lg border border-[#dfe6e0] bg-white p-6"><h3 className="text-xl font-bold">{plan.name}</h3><p className="mt-2 text-gray-600">{plan.description}</p><p className="mt-6 text-4xl font-bold text-[#173c30]">${plan.price}<span className="text-base font-normal text-gray-600"> / first year</span></p><p className="mt-2 text-sm text-gray-600">Renewal from ${plan.renewal}/year</p><ul className="my-6 flex-1 space-y-3">{plan.items.map(item=><li key={item} className="flex gap-2 text-sm leading-6"><Check size={17} className="mt-1 shrink-0 text-[#23684f]"/>{item}</li>)}</ul><a href={`mailto:${email}?subject=${encodeURIComponent(plan.name+" website enquiry")}`} className="rounded-md border border-[#23684f] px-4 py-3 text-center font-semibold text-[#23684f] hover:bg-[#edf5f0]">Request a quote</a></article>)}
        </div>
        <p className="mt-5 text-sm leading-6 text-gray-600">First-year scope includes a standard domain, hosting and basic technical maintenance. Premium domains, extensive content updates, custom integrations, taxes and paid third-party services are quoted separately. No guaranteed search rankings, sales or traffic. AI chatbot and SourceRating Chat integration are planned optional upgrades, not included live features.</p>
      </section>
      <section className="grid gap-6 border-t border-[#dfe6e0] py-12 md:grid-cols-2">
        <div className="rounded-lg bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold text-[#23684f]">LIVE EXAMPLE</p>
          <h2 className="mt-3 font-serif text-3xl font-bold">An-Thai Engineering</h2>
          <p className="mt-4 text-base leading-7 text-gray-600">See a real engineering business website with multilingual service information and project-oriented content.</p>
          <a href="https://an-thai.com/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#23684f] underline underline-offset-4">Visit an-thai.com <ArrowRight size={18}/></a>
        </div>
        <div className="rounded-lg bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold text-[#23684f]">HOW IT WORKS</p>
          <h2 className="mt-3 font-serif text-3xl font-bold">From brief to launch.</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-gray-600"><li>Share company information, services, photos and preferred languages.</li><li>Agree on scope, quote and initial payment.</li><li>Review the mobile-ready preview and approve content.</li><li>Launch on your domain and arrange ongoing maintenance.</li></ol>
        </div>
      </section>
      <section id="partners" className="rounded-lg border border-[#dfe6e0] bg-white p-6 sm:p-8">
        <h2 className="font-serif text-3xl font-bold text-[#173c30]">Work with us locally.</h2>
        <p className="mt-4 max-w-3xl leading-7 text-gray-600">We welcome independent business development partners who understand their local markets. You introduce and support customers; we handle technical delivery. Commission and territory arrangements are agreed separately in writing for confirmed, paid projects. No joining fee or guaranteed income.</p>
        <a href={partner} className="mt-5 inline-flex rounded-md bg-[#23684f] px-5 py-3 font-semibold text-white">Become a local partner</a>
      </section>
      <section id="arabic" dir="rtl" lang="ar" className="mt-8 scroll-mt-5 rounded-lg border border-[#dfe6e0] bg-white p-6 text-right sm:p-8">
        <h2 className="text-3xl font-bold text-[#173c30]">موقعك الإلكتروني، علامتك التجارية، بوابتك إلى العالم</h2>
        <p className="mt-4 text-base leading-8 text-gray-700">نصمم مواقع احترافية للشركات الهندسية والمصانع والموردين والشركات الصغيرة. مواقع متوافقة مع الهواتف، تدعم العربية والإنجليزية واللغات الأخرى حسب الاتفاق، وتتيح لعملائك التواصل معك بسهولة.</p>
        <p className="mt-3 leading-8 text-gray-700">تبدأ الباقات من 199 دولارًا للسنة الأولى، وباقة الأعمال من 399 دولارًا، والباقة الاحترافية من 699 دولارًا. تشمل الباقات نطاقًا عاديًا واستضافة وصيانة تقنية أساسية للسنة الأولى، وفق عرض السعر المتفق عليه. خدمات الذكاء الاصطناعي والتكامل مع SourceRating Chat ترقيات مستقبلية اختيارية وليست متاحة ضمن الباقات الحالية.</p>
        <p className="mt-3 leading-8 text-gray-700">نرحب أيضًا بشركاء تطوير الأعمال المحليين. يتم الاتفاق على العمولات وشروط التعاون كتابيًا لكل مشروع.</p>
        <div className="mt-5 flex flex-wrap gap-3"><a href={enquiry} className="rounded-md bg-[#23684f] px-5 py-3 font-semibold text-white">اطلب عرض سعر</a><a href={partner} className="rounded-md border border-[#23684f] px-5 py-3 font-semibold text-[#23684f]">كن شريكًا محليًا</a></div>
      </section>
      <p className="mt-6 text-sm leading-6 text-gray-600">Contact <a href={`mailto:${email}`} className="underline">{email}</a>. {siteConfig.operatorNotice} <Link href="/privacy" className="underline">Privacy</Link> · <Link href="/terms" className="underline">Terms</Link></p>
    </div>
  );
}
