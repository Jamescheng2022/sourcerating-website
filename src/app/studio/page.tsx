import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { STUDIO_TEMPLATES } from "@/lib/studio/core";
import { generatePageMetadata } from "@/lib/metadata";
import "./studio.css";

export const metadata: Metadata = generatePageMetadata({
  title: "SourceRating Studio - B2B websites, built from your material",
  description:
    "Professional B2B websites and product films. See real client work, open live demo templates, then get a free private preview built from your own company material.",
  path: "/studio",
  keywords: ["B2B website design", "industrial website", "factory website preview", "multilingual website"],
});

type Lang = "en" | "es" | "th" | "zh" | "ar";

const copy: Record<Lang, {
  navWork: string; navTemplates: string; navVideo: string; navContact: string; navCta: string;
  kicker: string; h1a: string; h1b: string; h1em: string; intro: string; cta: string; secondary: string;
  heroExample: string; workKicker: string; workH: string; workSub: string; workNote: string; choose: string; openDemo: string;
  caseKicker: string; caseH: string; caseSub: string;
  anthaiBadge: string; anthaiBody: string; anthaiLink: string;
  newmedaBadge: string; newmedaBody: string; newmedaLink: string;
  stepsKicker: string; stepsH: string;
  steps: [string, string][];
  videoKicker: string; videoH: string; videoBody: string; videoExample: string; videoPoints: string[];
  finalKicker: string; finalH: string; finalBody: string; finalCta: string;
  footerNote: string; demoWord: string;
}> = {
  en: {
    navWork: "Work", navTemplates: "Templates", navVideo: "Video", navContact: "Contact", navCta: "Get a free preview",
    kicker: "Digital presence for B2B",
    h1a: "A website buyers", h1b: "can judge fast.", h1em: "Free private preview.",
    intro: "A professional website for factories, traders and engineering companies - built from your own material, in your language, ready for real buyers.",
    cta: "Get a free website preview", secondary: "Explore designs",
    heroExample: "Real client preview: NEWMEDA Materials",
    workKicker: "02 / Template collection", workH: "Open a demo. It behaves like a real site.",
    workSub: "Six industry directions, each with its own navigation, products, services and contact pages.",
    workNote: "Demo companies are fictional and labelled. Your preview uses your own approved content and identity.",
    choose: "Choose this direction", openDemo: "Open demo",
    caseKicker: "01 / Actual work", caseH: "Real sites, live today.",
    caseSub: "Only work with confirmed permission is shown as a case.",
    anthaiBadge: "Actual site · Live", anthaiBody: "Engineering testing, steel structures and industrial procurement - multilingual, project-led design.", anthaiLink: "Visit an-thai.com",
    newmedaBadge: "Client preview site · Live on preview domain", newmedaBody: "Precast concrete supplies and steel coils: specification-led product pages with an RFQ cart, in English and Spanish.", newmedaLink: "Open the NEWMEDA preview",
    stepsKicker: "03 / How it works", stepsH: "From your material to a private preview.",
    steps: [
      ["Send your material", "Company name, logo, profile or PDF, photos, product and service lists, contacts, preferred language. Never passwords."],
      ["Review a private preview", "A private, expiring link built only from facts you supplied. Every claim is checked before publishing."],
      ["Approve, then launch", "You approve the design and every claim first. Nothing goes live without your sign-off."],
    ],
    videoKicker: "04 / Video add-on", videoH: "Films that start on paper.",
    videoExample: "See the real project film on our An-Thai Engineering site",
    videoBody: "Product and factory films begin with a script and storyboard. You approve the storyboard and a fixed quote before any rendering starts - no surprise costs, no rendering from an email alone.",
    videoPoints: ["Script and storyboard preview first", "Fixed quote approved before production", "Your real footage and products, properly licensed"],
    finalKicker: "Ready to start?", finalH: "Tell us about your company.", finalBody: "Pick a direction above, send your material, and receive a private preview - free, with no login and no upfront payment.", finalCta: "Get a free website preview",
    footerNote: "Operated by AnThai Ventures LLC", demoWord: "Demo",
  },
  es: {
    navWork: "Trabajo", navTemplates: "Plantillas", navVideo: "Video", navContact: "Contacto", navCta: "Vista previa gratuita",
    kicker: "Presencia digital B2B",
    h1a: "Un sitio que los compradores", h1b: "juzgan en segundos.", h1em: "Vista previa gratuita.",
    intro: "Un sitio web profesional para fábricas, comerciantes y empresas de ingeniería: creado con su propio material, en su idioma, listo para compradores reales.",
    cta: "Obtener una vista previa gratuita", secondary: "Ver diseños",
    heroExample: "Vista previa real de cliente: NEWMEDA Materials",
    workKicker: "02 / Colección de plantillas", workH: "Abra una demo. Se comporta como un sitio real.",
    workSub: "Seis direcciones por industria, cada una con su navegación, productos, servicios y páginas de contacto.",
    workNote: "Las empresas de demostración son ficticias y están identificadas. Su vista previa usa su propio contenido aprobado.",
    choose: "Elegir esta dirección", openDemo: "Abrir demo",
    caseKicker: "01 / Trabajo real", caseH: "Sitios reales, en vivo hoy.",
    caseSub: "Solo se muestra como caso el trabajo con permiso confirmado.",
    anthaiBadge: "Sitio real · En vivo", anthaiBody: "Ensayos de ingeniería, estructuras de acero y compras industriales: diseño multilingüe centrado en proyectos.", anthaiLink: "Visitar an-thai.com",
    newmedaBadge: "Sitio de vista previa de cliente · En dominio de vista previa", newmedaBody: "Suministros de hormigón prefabricado y bobinas de acero: páginas de producto con especificaciones y carrito de RFQ, en inglés y español.", newmedaLink: "Abrir la vista previa de NEWMEDA",
    stepsKicker: "03 / Cómo funciona", stepsH: "De su material a una vista previa privada.",
    steps: [
      ["Envíe su material", "Nombre, logotipo, perfil o PDF, fotos, listas de productos y servicios, contactos, idioma preferido. Nunca contraseñas."],
      ["Revise una vista previa privada", "Un enlace privado con caducidad, creado solo con los datos que usted envió. Cada afirmación se revisa antes de publicar."],
      ["Apruebe y lance", "Usted aprueba el diseño y cada afirmación primero. Nada se publica sin su aprobación."],
    ],
    videoKicker: "04 / Video adicional", videoH: "Videos que empiezan en papel.",
    videoExample: "Vea el video real de proyectos en el sitio de An-Thai Engineering",
    videoBody: "Los videos de productos y fábricas comienzan con un guion y un guion gráfico. Usted aprueba el guion gráfico y un presupuesto fijo antes de producir nada: sin costos sorpresa.",
    videoPoints: ["Guion y guion gráfico primero", "Presupuesto fijo aprobado antes de producir", "Su material real, con licencia adecuada"],
    finalKicker: "¿Listo para empezar?", finalH: "Cuéntenos sobre su empresa.", finalBody: "Elija una dirección, envíe su material y reciba una vista previa privada: gratis, sin registro y sin pago inicial.", finalCta: "Obtener una vista previa gratuita",
    footerNote: "Operado por AnThai Ventures LLC", demoWord: "Demo",
  },
  th: {
    navWork: "ผลงาน", navTemplates: "เทมเพลต", navVideo: "วิดีโอ", navContact: "ติดต่อ", navCta: "รับตัวอย่างฟรี",
    kicker: "การปรากฏตัวดิจิทัลสำหรับ B2B",
    h1a: "เว็บไซต์ที่ผู้ซื้อ", h1b: "ตัดสินได้ในไม่กี่วินาที", h1em: "ตัวอย่างส่วนตัวฟรี",
    intro: "เว็บไซต์มืออาชีพสำหรับโรงงาน ผู้ค้า และบริษัทวิศวกรรม สร้างจากสื่อของคุณเอง ในภาษาของคุณ พร้อมสำหรับผู้ซื้อจริง",
    cta: "รับตัวอย่างเว็บไซต์ฟรี", secondary: "ดูดีไซน์",
    heroExample: "ตัวอย่างลูกค้าจริง: NEWMEDA Materials",
    workKicker: "02 / คอลเลกชันเทมเพลต", workH: "เปิดเดโม มันทำงานเหมือนเว็บไซต์จริง",
    workSub: "หกทิศทางตามอุตสาหกรรม แต่ละแบบมีเมนู สินค้า บริการ และหน้าติดต่อของตัวเอง",
    workNote: "บริษัทเดโมเป็นเรื่องสมมติและมีป้ายกำกับ ตัวอย่างของคุณใช้เนื้อหาและอัตลักษณ์ที่คุณอนุมัติ",
    choose: "เลือกทิศทางนี้", openDemo: "เปิดเดโม",
    caseKicker: "01 / ผลงานจริง", caseH: "เว็บไซต์จริง เปิดใช้งานวันนี้",
    caseSub: "แสดงเฉพาะงานที่ได้รับอนุญาตยืนยันเท่านั้น",
    anthaiBadge: "เว็บไซต์จริง · ใช้งานอยู่", anthaiBody: "การทดสอบทางวิศวกรรม โครงสร้างเหล็ก และการจัดซื้ออุตสาหกรรม ดีไซน์หลายภาษาเน้นโครงการ", anthaiLink: "เยี่ยมชม an-thai.com",
    newmedaBadge: "ตัวอย่างลูกค้า · โดเมนตัวอย่างที่ใช้งานอยู่", newmedaBody: "วัสดุคอนกรีตสำเร็จรูปและเหล coils หน้าเสนอสินค้าเชิงสเปกพร้อมตะกร้า RFQ ภาษาอังกฤษและสเปน", newmedaLink: "เปิดตัวอย่าง NEWMEDA",
    stepsKicker: "03 / วิธีทำงาน", stepsH: "จากสื่อของคุณสู่ตัวอย่างส่วนตัว",
    steps: [
      ["ส่งสื่อของคุณ", "ชื่อบริษัท โลโก้ โปรไฟล์หรือ PDF รูปภาพ รายการสินค้าและบริการ ผู้ติดต่อ ภาษาที่ต้องการ ห้ามส่งรหัสผ่าน"],
      ["ตรวจตัวอย่างส่วนตัว", "ลิงก์ส่วนตัวที่มีวันหมดอายุ สร้างจากข้อเท็จจริงที่คุณส่งเท่านั้น ทุกคำกล่าวอ้างถูกตรวจสอบก่อนเผยแพร่"],
      ["อนุมัติแล้วเปิดตัว", "คุณอนุมัติการออกแบบและทุกคำกล่าวอ้างก่อน ไม่มีอะไรเปิดโดยไม่ได้รับความเห็นชอบจากคุณ"],
    ],
    videoKicker: "04 / วิดีโอเสริม", videoH: "ภาพยนตร์ที่เริ่มบนกระดาษ",
    videoExample: "ชมภาพยนตร์โครงการจริงบนเว็บไซต์ An-Thai Engineering",
    videoBody: "ภาพยนตร์สินค้าและโรงงานเริ่มจากบทและสตอรี่บอร์ด คุณอนุมัติสตอรี่บอร์ดและราคาคงที่ก่อนเริ่มผลิต ไม่มีค่าใช้จ่ายไม่คาดฝัน",
    videoPoints: ["บทและสตอรี่บอร์ดก่อนเสมอ", "ราคาคงที่อนุมัติก่อนผลิต", "ภาพจริงของคุณ มีสิทธิ์ใช้ถูกต้อง"],
    finalKicker: "พร้อมเริ่มต้น?", finalH: "เล่าเกี่ยวกับบริษัทของคุณ", finalBody: "เลือกทิศทางด้านบน ส่งสื่อของคุณ และรับตัวอย่างส่วนตัว ฟรี ไม่ต้องสมัคร ไม่ต้องชำระเงินล่วงหน้า", finalCta: "รับตัวอย่างเว็บไซต์ฟรี",
    footerNote: "ดำเนินการโดย AnThai Ventures LLC", demoWord: "เดโม",
  },
  zh: {
    navWork: "案例", navTemplates: "模板", navVideo: "视频", navContact: "联系", navCta: "免费预览",
    kicker: "B2B 数字形象",
    h1a: "让买家", h1b: "快速判断的网站。", h1em: "免费私密预览。",
    intro: "为工厂、贸易商和工程公司打造的专业网站——使用您自己的资料，以您的语言，为真实买家而建。",
    cta: "免费获取网站预览", secondary: "查看设计",
    heroExample: "真实客户预览：NEWMEDA Materials",
    workKicker: "02 / 模板系列", workH: "打开一个演示，像真实网站一样运行。",
    workSub: "六个行业方向，各有自己的导航、产品、服务和联系页面。",
    workNote: "演示公司为虚构并有标注。您的预览使用您批准的内容与品牌。",
    choose: "选择此方向", openDemo: "打开演示",
    caseKicker: "01 / 真实案例", caseH: "今天上线的真实网站。",
    caseSub: "仅展示已确认授权的真实案例。",
    anthaiBadge: "真实网站 · 在线", anthaiBody: "工程测试、钢结构与工业采购——多语言、项目导向设计。", anthaiLink: "访问 an-thai.com",
    newmedaBadge: "客户预览站 · 预览域名在线", newmedaBody: "预制混凝土材料与钢卷：规格导向的产品页与询价车，英文与西班牙文。", newmedaLink: "打开 NEWMEDA 预览",
    stepsKicker: "03 / 工作方式", stepsH: "从您的资料到私密预览。",
    steps: [
      ["发送您的资料", "公司名称、标志、简介或 PDF、照片、产品与服务清单、联系方式、首选语言。切勿发送密码。"],
      ["查看私密预览", "仅由您提供的事实生成的限时私密链接。发布前核查每项声明。"],
      ["批准后上线", "由您先批准设计与每项声明。未经批准不会发布。"],
    ],
    videoKicker: "04 / 视频附加服务", videoH: "从纸面开始的影片。",
    videoExample: "在 An-Thai Engineering 网站观看真实项目影片",
    videoBody: "产品与工厂影片从脚本和分镜开始。您先批准分镜与固定报价，再开始制作——没有意外费用。",
    videoPoints: ["先审脚本与分镜", "批准固定报价后才制作", "使用您真实且已获授权的素材"],
    finalKicker: "准备开始？", finalH: "介绍一下您的公司。", finalBody: "选择上方方向，发送资料，即可获得私密预览——免费，无需注册，无需预付款。", finalCta: "免费获取网站预览",
    footerNote: "由 AnThai Ventures LLC 运营", demoWord: "演示",
  },
  ar: {
    navWork: "أعمالنا", navTemplates: "القوالب", navVideo: "الفيديو", navContact: "اتصل بنا", navCta: "معاينة مجانية",
    kicker: "الحضور الرقمي للشركات",
    h1a: "موقع يحكم عليه المشترون", h1b: "في ثوانٍ.", h1em: "معاينة خاصة مجانية.",
    intro: "موقع احترافي للمصانع والتجار وشركات الهندسة — مبني من موادك الخاصة وبلغتك، وجاهز للمشترين الحقيقيين.",
    cta: "احصل على معاينة مجانية للموقع", secondary: "استكشف التصاميم",
    heroExample: "معاينة حقيقية لعميل: NEWMEDA Materials",
    workKicker: "02 / مجموعة القوالب", workH: "افتح نموذجًا تجريبيًا. يعمل كموقع حقيقي.",
    workSub: "ستة اتجاهات صناعية، لكل منها تنقله ومنتجاته وخدماته وصفحات اتصاله الخاصة.",
    workNote: "الشركات التجريبية خيالية ومُعلّمة بوضوح. معاينتك تستخدم محتواك وهويتك المعتمدة.",
    choose: "اختر هذا الاتجاه", openDemo: "افتح النموذج",
    caseKicker: "01 / أعمال حقيقية", caseH: "مواقع حقيقية، تعمل اليوم.",
    caseSub: "لا نعرض إلا الأعمال ذات الإذن المؤكد.",
    anthaiBadge: "موقع حقيقي · مباشر", anthaiBody: "اختبارات هندسية وهياكل فولاذية ومشتريات صناعية — تصميم متعدد اللغات يركز على المشاريع.", anthaiLink: "زيارة an-thai.com",
    newmedaBadge: "موقع معاينة عميل · مباشر على نطاق المعاينة", newmedaBody: "مواد خرسانة مسبقة الصنع ولفائف فولاذ: صفحات منتجات بالمواصفات مع سلة طلب أسعار، بالإنجليزية والإسبانية.", newmedaLink: "افتح معاينة NEWMEDA",
    stepsKicker: "03 / كيف نعمل", stepsH: "من موادك إلى معاينة خاصة.",
    steps: [
      ["أرسل موادك", "اسم الشركة والشعار والملف التعريفي أو PDF والصور وقوائم المنتجات والخدمات وجهات الاتصال واللغة المفضلة. لا ترسل كلمات المرور أبدًا."],
      ["راجع معاينة خاصة", "رابط خاص منتهي الصلاحية مبني فقط على الحقائق التي قدمتها. تُراجع كل ادعاء قبل النشر."],
      ["وافق ثم أطلق", "أنت توافق على التصميم وكل ادعاء أولًا. لا يُنشر شيء دون موافقتك."],
    ],
    videoKicker: "04 / خدمة الفيديو الإضافية", videoH: "أفلام تبدأ على الورق.",
    videoExample: "شاهد فيلم المشاريع الحقيقي على موقع An-Thai Engineering",
    videoBody: "تبدأ أفلام المنتجات والمصانع بنص ولوحات قصصية. توافق على اللوحات وسعر ثابت قبل بدء أي إنتاج — دون تكاليف مفاجئة.",
    videoPoints: ["نص ولوحات قصصية أولًا", "سعر ثابت معتمد قبل الإنتاج", "لقطاتك الحقيقية بترخيص صحيح"],
    finalKicker: "جاهز للبدء؟", finalH: "حدثنا عن شركتك.", finalBody: "اختر اتجاهًا أعلاه وأرسل موادك واحصل على معاينة خاصة — مجانًا، دون تسجيل أو دفع مقدم.", finalCta: "احصل على معاينة مجانية للموقع",
    footerNote: "تديره AnThai Ventures LLC", demoWord: "تجريبي",
  },
};

const STYLE_NAMES: Record<string, string> = {
  "engineering-testing": "A · Swiss Grid",
  "industrial-equipment": "B · Obsidian HUD",
  trading: "C · Euro Precision",
  "construction-steel": "E · Heavy Force",
  "building-materials-precast": "F · Liquid App",
  "professional-services": "D · Nippon Book",
};

const LANGS: { code: Lang; label: string; href: string }[] = [
  { code: "en", label: "EN", href: "/studio" },
  { code: "es", label: "ES", href: "/studio?lang=es" },
  { code: "th", label: "ไทย", href: "/studio?lang=th" },
  { code: "zh", label: "中文", href: "/studio?lang=zh" },
  { code: "ar", label: "العربية", href: "/studio?lang=ar" },
];

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string }>;
}) {
  const params = await searchParams;
  const lang: Lang = (["en", "es", "th", "zh", "ar"] as Lang[]).includes(params.lang as Lang)
    ? (params.lang as Lang)
    : "en";
  const t = copy[lang];

  return (
    <div className="ws-page ws-studio" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang}>
      <div className="ws-nav">
        <Link href="/studio" className="ws-logo">S<span>.</span><span>STUDIO</span></Link>
        <nav aria-label="Studio">
          <a href="#work">{t.navWork}</a>
          <a href="#templates">{t.navTemplates}</a>
          <a href="#video">{t.navVideo}</a>
          <a href="#contact">{t.navContact}</a>
        </nav>
        <div className="flex items-center gap-3">
          <span className="ws-languages" style={{ marginTop: 0 }}>
            {LANGS.map((l) => (
              <Link key={l.code} href={l.href} lang={l.code} aria-current={l.code === lang ? "page" : undefined} className="ws-langlink">
                {l.label}
              </Link>
            ))}
          </span>
          <Link href="/studio/request" className="ws-nav-cta">{t.navCta} <ArrowUpRight size={15} /></Link>
        </div>
      </div>

      <div className="ws-wrap">
        <section className="ws-hero">
          <div>
            <p className="ws-kicker"><span /> {t.kicker}</p>
            <h1>{t.h1a}<br />{t.h1b}<br /><em>{t.h1em}</em></h1>
            <p className="ws-intro">{t.intro}</p>
            <div className="ws-actions">
              <Link href="/studio/request" className="ws-primary">{t.cta} <ArrowRight size={18} /></Link>
              <a href="#templates" className="ws-secondary">{t.secondary} <ArrowUpRight size={16} /></a>
            </div>
          </div>
          <div className="ws-hero-art">
            <div className="ws-browser">
              <div className="ws-browser-bar"><span /><span /><span /><div>NEWMEDA / PRECAST & STEEL</div><ArrowUpRight size={13} /></div>
              <Image src="/images/blog/bolted-joint-bridge-structural-steel-desktop.jpg" alt="Structural steel project photography on a client website preview" width={960} height={250} priority style={{ width: "100%", height: 250, objectFit: "cover" }} />
              <div className="ws-browser-content">
                <small>PRECAST · STEEL · SPECIFICATIONS</small>
                <b>Built around real work.</b>
                <div className="ws-browser-lines"><i /><i /><i /></div>
              </div>
            </div>
            <a className="ws-example-link" href="https://preview.newmeda-net-preview.pages.dev/" target="_blank" rel="noreferrer">
              {t.heroExample} <ArrowUpRight size={14} />
            </a>
          </div>
        </section>

        <section id="work" className="ws-section">
          <div className="ws-section-heading">
            <div><p className="ws-kicker">{t.caseKicker}</p><h2>{t.caseH}</h2></div>
            <p>{t.caseSub}</p>
          </div>
          <div className="ws-cases">
            <article className="ws-case" style={{ padding: 0, overflow: "hidden" }}>
              <a href="https://an-thai.com/" target="_blank" rel="noreferrer" aria-label={t.anthaiLink}>
                <Image src="/studio-cases/anthai-desktop.jpg" alt="An-Thai Engineering website screenshot" width={1440} height={900} loading="lazy" style={{ width: "100%", height: 220, objectFit: "cover", objectPosition: "top", display: "block" }} />
              </a>
              <div style={{ padding: "20px 26px 26px" }}>
                <span className="ws-case-badge">{t.anthaiBadge}</span>
                <h3>An-Thai Engineering</h3>
                <p>{t.anthaiBody}</p>
                <a className="ws-case-link" href="https://an-thai.com/" target="_blank" rel="noreferrer">{t.anthaiLink} <ArrowUpRight size={16} /></a>
              </div>
            </article>
            <article className="ws-case" style={{ padding: 0, overflow: "hidden" }}>
              <a href="https://preview.newmeda-net-preview.pages.dev/" target="_blank" rel="noreferrer" aria-label={t.newmedaLink}>
                <Image src="/studio-cases/newmeda-desktop.jpg" alt="NEWMEDA Materials website screenshot" width={1440} height={900} loading="lazy" style={{ width: "100%", height: 220, objectFit: "cover", objectPosition: "top", display: "block" }} />
              </a>
              <div style={{ padding: "20px 26px 26px" }}>
                <span className="ws-case-badge">{t.newmedaBadge}</span>
                <h3>NEWMEDA Materials Co., Limited</h3>
                <p>{t.newmedaBody}</p>
                <a className="ws-case-link" href="https://preview.newmeda-net-preview.pages.dev/" target="_blank" rel="noreferrer">{t.newmedaLink} <ArrowUpRight size={16} /></a>
              </div>
            </article>
          </div>
        </section>

        <section id="templates" className="ws-section">
          <div className="ws-section-heading">
            <div><p className="ws-kicker">{t.workKicker}</p><h2>{t.workH}</h2></div>
            <p>{t.workSub}</p>
          </div>
          <div className="ws-work-grid">
            {STUDIO_TEMPLATES.map((tpl) => (
              <article key={tpl.slug} className="ws-work">
                <Link href={`/studio/demo/${tpl.slug}`} className="ws-shot" aria-label={`${tpl.demoCompany} - ${t.openDemo}`}>
                  <Image src={`/studio-previews/${tpl.slug}-desktop.jpg`} alt={`${tpl.demoCompany} desktop preview`} width={960} height={640} loading="eager" className="ws-shot-main" />
                  <Image src={`/studio-previews/${tpl.slug}-mobile.jpg`} alt="" width={390} height={1100} loading="eager" className="ws-shot-mobile" />
                  <span className="ws-shot-tag">{STYLE_NAMES[tpl.slug]}</span>
                </Link>
                <div className="ws-work-meta">
                  <div>
                    <p>{STYLE_NAMES[tpl.slug]} · {t.demoWord}</p>
                    <h3>{lang === "es" ? tpl.industryEs : tpl.industryEn}</h3>
                  </div>
                  <Link href={`/studio/request?template=${tpl.slug}`} className="ws-select">{t.choose} <ArrowRight size={15} /></Link>
                </div>
              </article>
            ))}
          </div>
          <p className="ws-note">{t.workNote}</p>
        </section>

        <section className="ws-section">
          <div className="ws-section-heading">
            <div><p className="ws-kicker">{t.stepsKicker}</p><h2>{t.stepsH}</h2></div>
          </div>
          <div className="ws-steps">
            {t.steps.map(([title, body], i) => (
              <article key={title}>
                <p className="ws-kicker">0{i + 1}</p>
                <h3>{title}</h3>
                <p>{body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="video" className="ws-section">
          <div className="ws-section-heading">
            <div><p className="ws-kicker">{t.videoKicker}</p><h2>{t.videoH}</h2></div>
            <p>{t.videoBody}</p>
          </div>
          <ul style={{ background: "#e7ece5", padding: "27px 28px", listStyle: "none" }}>
            {t.videoPoints.map((point) => (
              <li key={point} style={{ display: "flex", alignItems: "start", gap: 11, padding: "12px 0", borderBottom: "1px solid #d1dacf", fontSize: 15, lineHeight: 1.5 }}>
                <Check size={18} style={{ color: "#137c60", flexShrink: 0, marginTop: 2 }} /> {point}
              </li>
            ))}
          </ul>
          <p style={{ marginTop: 16 }}><a href="https://an-thai.com/" target="_blank" rel="noreferrer" style={{ fontWeight: 700, color: "#17654e", textDecoration: "underline", textUnderlineOffset: 4 }}>{t.videoExample} <ArrowUpRight size={15} style={{ display: "inline" }} /></a></p>
        </section>

        <section id="contact" className="ws-final" style={{ marginTop: 0, marginBottom: 56 }}>
          <div>
            <p className="ws-kicker">{t.finalKicker}</p>
            <h2>{t.finalH}</h2>
            <p>{t.finalBody}</p>
          </div>
          <Link href="/studio/request" className="ws-primary">{t.finalCta} <ArrowRight size={18} /></Link>
        </section>

        <footer className="ws-footer">
          <div><b>SourceRating Studio</b><p>{t.footerNote}</p></div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/">SourceRating</Link>
          <span style={{ maxWidth: 420 }}>
            Photos: IAEA CC BY 2.0 · Shixart1985 CC BY 2.0 · AgainErick, Arosset, Watty62 CC BY-SA 4.0 · SourceRating own assets.
          </span>
        </footer>
      </div>
    </div>
  );
}
