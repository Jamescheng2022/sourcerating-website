import Link from "next/link";
import { ArrowRight, Check, Globe2, MessageSquare, ShieldCheck } from "lucide-react";
import { generatePageMetadata } from "@/lib/metadata";
import { siteConfig } from "@/data/site-config";
import { industryDemos } from "@/data/industry-website-demos";

export const metadata = generatePageMetadata({
  title: "B2B Websites That Grow With Your Business",
  description: "Build a multilingual B2B website, publish company updates, attract enquiries and add AI-enabled customer service as your business grows.",
  path: "/website-services",
  keywords: ["business website design", "industrial website design", "Arabic English Chinese website", "multilingual business website"],
});

const professional = {
  price: 699,
  renewal: 199,
  items: ["One complete professional B2B website, up to 20 agreed standard pages", "Arabic, English and Chinese website content for Iraq–China business; up to three agreed languages within the quoted content scope", "Choice of design template, adapted to your brand", "Company profile, products, services and project or case-study pages", "Domain and hosting configuration, HTTPS and first-year basic technical maintenance", "Content editor with separate company account and agreed publishing permissions", "Company updates, news and article publishing", "Basic SEO, privacy-aware analytics setup and enquiry links", "WhatsApp and email contact links", "Architecture ready for separately scoped AI and integration upgrades"],
};
const principles = [
  { icon: ShieldCheck, title: "Your brand, your domain", text: "Your website should be a lasting business asset. The domain is registered in your name and your company retains its own content." },
  { icon: Globe2, title: "Local language. Global reach.", text: "Arabic, English and Chinese content, mobile-first layouts and right-to-left Arabic support help companies communicate with local and international business partners." },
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
        <div className="flex gap-4"><a href="#arabic" lang="ar" className="font-semibold text-[#23684f] underline underline-offset-4">العربية</a><a href="#chinese" lang="zh-Hans" className="font-semibold text-[#23684f] underline underline-offset-4">中文</a></div>
      </div>
      <section className="grid items-center gap-10 rounded-xl bg-[#173c30] px-6 py-12 text-white sm:px-10 md:grid-cols-[1.15fr_1fr] md:py-16">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#b9ded0]">WEBSITE SERVICES</p>
          <h1 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">A website that grows with your business.</h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#e3eee9] sm:text-lg">From domain registration to launch and ongoing care, we deliver a complete B2B website. Publish company updates from familiar tools like WhatsApp or email with an optional content agent, and add AI-powered customer service as you grow.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={enquiry} className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 font-semibold text-[#173c30]">Discuss your website <ArrowRight size={18}/></a>
            <a href="#growth" className="rounded-md border border-[#98b9aa] px-5 py-3 font-semibold">See how it grows</a>
          </div>
        </div>
        <div className="overflow-hidden rounded-lg bg-white text-[#173c30]">
          <img src="/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg" alt="Industrial structural steel scene" className="h-64 w-full object-cover sm:h-80"/>
          <div className="p-5"><p className="text-xs font-semibold uppercase tracking-widest text-[#23684f]">B2B · OWNED MEDIA · CUSTOMER CONNECTIONS</p><p className="mt-2 font-serif text-xl font-bold">Built to publish. Built to connect.</p><p className="mt-2 text-sm text-gray-600">Illustrative industrial imagery.</p></div>
        </div>
      </section>
      <section id="delivery" className="py-12 sm:py-16">
        <h2 className="font-serif text-3xl font-bold text-[#173c30]">One partner. A complete website.</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-600">No need to manage servers or learn web development. We coordinate the entire setup, from your chosen domain to a working website and an agreed handover.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["Domain & hosting","Choose your preferred domain. We help register it in your name, then handle DNS, HTTPS, hosting and agreed backups."],
            ["Design & content","Choose a design, adapt your brand, organize services and products, and prepare approved multilingual content."],
            ["Ready-to-use delivery","Launch the website on your domain, verify mobile layouts and contact routes, and provide customer-specific source code, administrator access, database and media export, deployment instructions and a handover checklist. Shared platform services and third-party licenses remain subject to their respective terms."],
            ["Your own editor","Established CMS with role-based access, media management, drafts and publishing for agreed content sections."],
            ["Business email","Optional setup of your own domain email addresses, administrator access and a dedicated address for authorized content submissions. Subscription fees are separate."],
            ["Ongoing growth","Technical maintenance, search visibility foundations, content support and optional customer-service upgrades."]
          ].map(([title,detail])=><article key={title} className="rounded-lg border border-[#dfe6e0] bg-white p-5"><h3 className="text-lg font-bold text-[#173c30]">{title}</h3><p className="mt-2 text-sm leading-6 text-gray-600">{detail}</p></article>)}
        </div>
        <p className="mt-4 text-sm leading-6 text-gray-600">Domain registration and renewal, hosting, database infrastructure, mailbox subscriptions, AI usage and other third-party charges are separate from our service fee. Choose your domain at a registrar such as Cloudflare. Buy it yourself or ask us to arrange registration on your behalf at the confirmed price. We handle authorized technical setup; you retain ownership. Your company retains control of its domain and content.</p>
      </section>
      <section id="growth" className="scroll-mt-5 py-12 sm:py-16">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#23684f]">Your own digital channel</p>
        <h2 className="mt-3 font-serif text-3xl font-bold text-[#173c30] sm:text-4xl">Launch once. Keep building value.</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-600">A website should not go silent after launch. Keep your own audience informed, make content searchable and turn interest into conversations. Choose the capabilities you need now and add more later.</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["01 / Establish","Own your presence","A credible, mobile-first website on your domain. Company profile, services, products, projects and enquiries."],
            ["02 / Publish","Run your own media","An editor for updates, photos, case studies and articles. Publish to a company-owned feed and share links on social channels."],
            ["03 / Engage","AI-assisted customer service","Optional knowledge-base answers, website chat, enquiry collection and human handoff using established customer support tools."],
            ["04 / Connect","Business collaboration","Future SourceRating Chat integration to connect enquiries with teams, partners and ongoing projects."]
          ].map(([step,title,detail])=><article key={step} className="rounded-lg border border-[#dfe6e0] bg-white p-6"><p className="text-xs font-semibold uppercase tracking-wider text-[#23684f]">{step}</p><h3 className="mt-3 text-xl font-bold text-[#173c30]">{title}</h3><p className="mt-3 text-sm leading-6 text-gray-600">{detail}</p></article>)}
        </div>
        <div className="mt-6 grid gap-5 rounded-xl bg-[#e7eee8] p-6 md:grid-cols-2 md:p-9">
          <div><h3 className="font-serif text-2xl font-bold text-[#173c30]">Publish without a developer.</h3><p className="mt-3 leading-7 text-gray-700">The agreed content management setup gives your staff a separate editing entrance, with draft, preview and publishing workflows. We prefer mature CMS and customer-service software over rebuilding basic tools. AI assistance can help prepare updates; your team keeps editorial control.</p><p className="mt-4 text-sm leading-6 text-gray-600">Content management scope and optional customer service upgrades are agreed per project. We do not promise traffic or sales, and AI usage and third-party fees may apply.</p></div>
          <div aria-label="Illustration of a company content publishing dashboard" className="rounded-lg border border-[#c7d6cb] bg-white p-4">
            <div className="flex items-center justify-between border-b pb-3"><span className="font-bold text-[#173c30]">Company updates</span><span className="rounded bg-[#23684f] px-3 py-2 text-xs font-semibold text-white">New post</span></div>
            {[["Project progress","Draft"],["New product introduction","Ready for review"],["Company insights","Published"]].map(([title,state])=><div key={title} className="flex items-center justify-between gap-3 border-b py-4 text-sm"><span className="font-medium">{title}</span><span className="text-xs text-gray-600">{state}</span></div>)}
            <p className="mt-3 text-xs text-gray-500">Illustrative workflow — actual editor depends on the agreed CMS.</p>
          </div>
        </div>
      </section>
      <section id="publishing" className="rounded-xl border border-[#dfe6e0] bg-white p-6 sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#23684f]">Optional content agent</p>
        <h2 className="mt-3 font-serif text-3xl font-bold text-[#173c30]">Send an update. Let your website grow.</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-600">Share a photo from a project, a product announcement or a document through an approved channel. An optional publishing agent prepares an update for your website without requiring a new messaging app.</p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {["WhatsApp Business · messages, photos and supported voice notes","Dedicated email · documents and attachments","Your CMS · edit and upload directly"].map(channel=><div key={channel} className="rounded-md bg-[#edf3ef] p-4 text-sm font-semibold leading-6 text-[#173c30]">{channel}</div>)}
        </div>
        <div className="my-4 text-center text-lg text-[#23684f]" aria-hidden="true">↓</div>
        <div className="rounded-md border border-[#c7d6cb] p-5 text-center"><h3 className="font-bold">Content agent → Draft → Your approval → Publish</h3><p className="mt-2 text-sm leading-6 text-gray-600">Organize, translate and format approved material, then publish to the company news feed through the CMS.</p></div>
        <p className="mt-4 text-sm leading-6 text-gray-600">Example: send a job-site photo and a short note from your phone. Receive a draft, approve the content and publish a company update. This is an optional implementation workflow, not a live feature of this demo. WhatsApp Business setup, supported media, verified senders, tenant isolation, costs and publishing permissions must be confirmed before activation.</p>
      </section>
      <section className="mt-8 grid gap-5 rounded-xl bg-[#173c30] p-6 text-white sm:p-9 md:grid-cols-[1.2fr_1fr]">
        <div><p className="text-sm font-semibold tracking-wider text-[#b9ded0]">CROSS-BORDER BUSINESS</p><h2 className="mt-3 font-serif text-3xl font-bold">Three languages. One website.</h2><p className="mt-4 leading-7 text-[#e3eee9]">Connect with Arabic-speaking customers, international buyers and Chinese business partners. We combine multilingual website design with experience in international engineering, sourcing and trade. Local-language review and customer approval are part of the agreed delivery.</p></div>
        <div className="grid gap-3">{[["العربية","Arabic","ar"],["English","International business","en"],["中文","Chinese business partners","zh-Hans"]].map(([name,detail,lang])=><div key={lang} className="flex items-center justify-between gap-3 rounded-md border border-white/25 p-4"><span lang={lang} className="text-xl font-semibold">{name}</span><span className="text-sm text-[#e3eee9]">{detail}</span></div>)}</div>
      </section>
      <section id="templates" className="scroll-mt-5 py-12 sm:py-16">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#23684f]">Explore the design collection</p>
        <h2 className="mt-3 font-serif text-3xl font-bold text-[#173c30] sm:text-4xl">Choose a design that fits your business.</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-600">Choose a starting point based on how you do business: service-led, project-led or product-led. These structures can be adapted across B2B sectors. Open each demo to explore the layout.</p>
        <div className="mt-7 grid gap-5 md:grid-cols-3">
          {industryDemos.map(d=><article key={d.slug} className="overflow-hidden rounded-lg border border-[#dfe6e0] bg-white">
            <Link href={`/website-services/demo/${d.slug}`} className="block p-3" style={{background:d.color}}>
              <div className="rounded-t bg-white px-3 py-2 text-[10px] font-semibold tracking-wide" style={{color:d.color}}>{d.brand}</div>
              <div className="relative h-48 overflow-hidden"><img src={d.image} alt="" loading="lazy" className="h-full w-full object-cover"/><div className="absolute bottom-0 left-0 right-0 bg-black/70 p-4 text-white"><p className="text-lg font-bold leading-tight">{d.headline}</p></div></div>
            </Link>
            <div className="p-5"><p className="text-xs font-semibold uppercase tracking-wide text-[#23684f]">{d.style}</p><h3 className="mt-2 text-xl font-bold">{d.name}</h3><p className="mt-2 text-sm leading-6 text-gray-600">{d.audience}</p><Link href={`/website-services/demo/${d.slug}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-[#23684f] underline underline-offset-4">Open demo <ArrowRight size={16}/></Link></div>
          </article>)}
        </div>
        <p className="mt-4 text-sm leading-6 text-gray-600">These are original illustrative demo layouts with fictional brands and illustrative imagery, not completed client projects.</p>
      </section>
      <section className="grid gap-6 border-y border-[#dfe6e0] py-12 md:grid-cols-[1fr_1fr]">
        <div><p className="text-sm font-semibold uppercase tracking-wide text-[#23684f]">Business experience, not just web design</p><h2 className="mt-3 font-serif text-3xl font-bold text-[#173c30]">We understand how B2B customers make decisions.</h2><p className="mt-4 leading-7 text-gray-600">Our experience in engineering, procurement and international trade informs our approach across B2B sectors. Buyers need clear capabilities, evidence of experience, reliable information and an easy way to start a conversation. Engineering is one example, not a limit on who we serve.</p><ul className="mt-5 space-y-3 leading-7 text-gray-700"><li>• Engineering: methods, applicable standards, instruments and deliverables.</li><li>• Contractors: project scope, construction capability, safety and quality evidence.</li><li>• Manufacturers: materials, specifications, production capacity and RFQ requirements.</li></ul></div>
        <div className="rounded-lg border border-[#dfe6e0] bg-white p-6"><p className="text-xs font-semibold uppercase tracking-wide text-[#23684f]">Real operating business · affiliated example</p><h3 className="mt-3 font-serif text-2xl font-bold">An-Thai Engineering</h3><p className="mt-3 leading-7 text-gray-600">Our engineering business in Thailand provides a practical reference for multilingual service pages, testing and inspection, steel and industrial solutions, and technical equipment information. It is an affiliated example, not an independent paying client.</p><a href="https://an-thai.com/" target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 font-semibold text-[#23684f] underline underline-offset-4">Explore the actual website <ArrowRight size={18}/></a></div>
      </section>
      <section className="py-12 sm:py-16">
        <h2 className="font-serif text-3xl font-bold text-[#173c30]">More than a digital brochure.</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {principles.map(({icon: Icon,title,text})=><article key={title} className="rounded-lg border border-[#dfe6e0] bg-white p-6"><Icon size={26} className="text-[#23684f]"/><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-base leading-7 text-gray-600">{text}</p></article>)}
        </div>
        <p className="mt-5 max-w-3xl text-base leading-7 text-gray-600">For B2B businesses of all kinds — trading, logistics, consulting, technology, engineering, manufacturing and professional services. We use AI to assist content and implementation; your team approves factual claims and translations before publication.</p>
      </section>
      <section id="plans" className="scroll-mt-5 border-t border-[#dfe6e0] py-12">
        <h2 className="font-serif text-3xl font-bold text-[#173c30]">One professional package. Your choice of design.</h2>
        <p className="mt-3 max-w-3xl leading-7 text-gray-600">Every business deserves a complete website, not a stripped-down entry-level plan. Select a design and we adapt it to your company. Indicative USD pricing; scope and delivery schedule are confirmed before work begins.</p>
        <div className="mt-7 grid gap-6 rounded-xl border border-[#dfe6e0] bg-white p-6 sm:p-8 md:grid-cols-[1fr_1.5fr]">
          <div className="flex flex-col items-start">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#23684f]">Professional B2B website</p>
            <p className="mt-4 text-5xl font-bold text-[#173c30]">${professional.price}<span className="text-base font-normal text-gray-600"> / first year</span></p>
            <p className="mt-3 text-base text-gray-600">Annual basic technical maintenance: ${professional.renewal}</p>
            <a href={enquiry} className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#23684f] px-5 py-3 font-semibold text-white">Discuss your website <ArrowRight size={18}/></a>
            <a href="#templates" className="mt-4 font-semibold text-[#23684f] underline underline-offset-4">Explore design styles</a>
          </div>
          <ul className="space-y-3">{professional.items.map(item=><li key={item} className="flex gap-2 text-base leading-6"><Check size={17} className="mt-1 shrink-0 text-[#23684f]"/>{item}</li>)}</ul>
        </div>
        <p className="mt-5 text-sm leading-6 text-gray-600">The service fee covers the agreed website implementation, CMS setup, deployment, handover and basic technical maintenance. Domain registration and renewal, hosting, database infrastructure, paid CMS licenses, mailbox subscriptions, custom integrations, extensive revisions, AI usage, WhatsApp Business API and other third-party fees are quoted separately. Customers may purchase third-party services directly or authorize us to arrange them at separately confirmed prices. AI content agents and AI customer support require separate setup and acceptance testing. SourceRating Chat integration is a future option. No guaranteed traffic, sales or search rankings.</p>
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
          <ol className="mt-4 list-decimal space-y-3 pl-5 leading-7 text-gray-600"><li>Choose a design and share company information, photos and preferred languages.</li><li>Choose your domain, approve the written quote and arrange payment.</li><li>Review the complete preview, including language versions, with two consolidated revision rounds within the agreed scope.</li><li>Approve the final website; we launch it, set up your administrator access and deliver the handover package.</li><li>Publish your own updates and contact us for technical support or optional upgrades.</li></ol>
        </div>
      </section>
      <section id="partners" className="rounded-lg border border-[#dfe6e0] bg-white p-6 sm:p-8">
        <h2 className="font-serif text-3xl font-bold text-[#173c30]">Work with us locally.</h2>
        <p className="mt-4 max-w-3xl leading-7 text-gray-600">We welcome independent business development partners who understand their local markets. Authorized local resellers handle customer communication, local-language review, sales and lawful local billing and collection; we handle technical delivery and support. Reseller pricing, payment terms and responsibilities are agreed privately in writing, subject to local business and banking eligibility. No joining fee or guaranteed income.</p>
        <a href={partner} className="mt-5 inline-flex rounded-md bg-[#23684f] px-5 py-3 font-semibold text-white">Become a local partner</a>
      </section>
      <section id="arabic" dir="rtl" lang="ar" className="mt-8 scroll-mt-5 rounded-lg border border-[#dfe6e0] bg-white p-6 text-right sm:p-8">
        <h2 className="text-3xl font-bold text-[#173c30]">موقعك الإلكتروني، علامتك التجارية، بوابتك إلى العالم</h2>
        <p className="mt-4 text-base leading-8 text-gray-700">نصمم مواقع احترافية للشركات التي تتعامل مع الشركات الأخرى في مختلف القطاعات. موقعك ليس مجرد صفحة تعريفية، بل منصة قابلة للتطوير لنشر الأخبار والمنتجات والمشاريع والتواصل مع العملاء، مع دعم الهواتف واللغات العربية والإنجليزية والصينية حسب نطاق العمل المتفق عليه.</p>
        <p className="mt-3 leading-8 text-gray-700">نقدم باقة احترافية واحدة بسعر إرشادي قدره 699 دولارًا للسنة الأولى، وتجديد الصيانة السنوية الأساسية بسعر 199 دولارًا. تشمل الباقة موقعًا باللغات العربية والإنجليزية والصينية لعملائنا في العراق ضمن نطاق المحتوى المتفق عليه، مع اختيار التصميم وإعداد نظام لإدارة المحتوى والنشر والصيانة التقنية الأساسية، وفق نطاق العمل المتفق عليه. تُحسب تكاليف تسجيل النطاق وتجديده والاستضافة وقاعدة البيانات والبريد الإلكتروني واستخدام الذكاء الاصطناعي والخدمات الخارجية بشكل منفصل. يمكن للعميل شراء النطاق والخدمات مباشرة باسمه أو تفويضنا بإتمام التسجيل بالسعر المتفق عليه. نتولى الإعداد الفني وتسليم الموقع وحساب الإدارة. نقدم خدمة متكاملة من تسجيل النطاق باسم شركتك إلى إطلاق الموقع وتسليمه. ويمكن الاتفاق بشكل منفصل على إدارة المحتوى واستقبال المواد عبر واتساب للأعمال أو بريد إلكتروني مخصص، وإعداد مسودات يوافق عليها فريقك قبل النشر، إضافة إلى خدمة العملاء بالذكاء الاصطناعي، بعد التنفيذ والاختبار. التكامل مع SourceRating Chat خيار مستقبلي وليس ضمن الباقات الحالية.</p>
        <p className="mt-3 leading-8 text-gray-700">نرحب أيضًا بشركاء تطوير الأعمال المحليين. يتولى الموزع المحلي المعتمد التواصل مع العملاء ومراجعة اللغة العربية والتحصيل المحلي وفق الأنظمة المعمول بها، ويتم الاتفاق على أسعار الموزعين وشروط التعاون كتابيًا.</p>
        <div className="mt-5 flex flex-wrap gap-3"><a href={enquiry} className="rounded-md bg-[#23684f] px-5 py-3 font-semibold text-white">اطلب عرض سعر</a><a href={partner} className="rounded-md border border-[#23684f] px-5 py-3 font-semibold text-[#23684f]">كن شريكًا محليًا</a></div>
      </section>
      <section id="chinese" lang="zh-Hans" className="mt-8 scroll-mt-5 rounded-lg border border-[#dfe6e0] bg-white p-6 sm:p-8">
        <h2 className="text-3xl font-bold text-[#173c30]">专业企业官网，连接全球商业伙伴</h2>
        <p className="mt-4 leading-8 text-gray-700">面向各行业 B2B 企业，提供阿拉伯语、英语、中文网站服务。从模板选型、企业资料整理、域名注册协助到网站部署、管理后台和成品交付，统一协调。专业建站首年参考服务费为 699 美元，次年基础技术维护费为 199 美元。域名、托管、数据库、企业邮箱及 AI 等第三方费用单独核算。</p>
        <p className="mt-3 leading-8 text-gray-700">企业可自主更新产品、项目和新闻，也可按需选配 WhatsApp 或邮箱投稿、AI 内容运营和智能客服。选配功能须另行配置并验收；SourceRating Chat 为未来可选升级。</p>
        <a href={enquiry} className="mt-5 inline-flex rounded-md bg-[#23684f] px-5 py-3 font-semibold text-white">咨询建站服务</a>
      </section>
      <p className="mt-6 text-sm leading-6 text-gray-600">Contact <a href={`mailto:${email}`} className="underline">{email}</a>. {siteConfig.operatorNotice} <Link href="/privacy" className="underline">Privacy</Link> · <Link href="/terms" className="underline">Terms</Link></p>
    </div>
  );
}
