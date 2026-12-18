import type { LocaleCode } from "./i18n";

// Copy for the "website that keeps growing" section: Management Console,
// AI Smart Support, the subscription / on-request split and the demo-video
// slot, plus the one-line note that frames the template feed as selectable
// layout directions. Kept apart from the main and ext dictionaries so the
// parity test (scripts/studio/test-r16-positioning.mjs) can check this set on
// its own. The two product names are fixed per language and reused in every
// string through `c` (Management Console) and `s` (AI Smart Support).

export interface GrowthDict {
  tConsole: string; tSupport: string;
  feedLead: string;
  gTitle: string; gLead: string;
  gC1b: string; gC2b: string; gC3t: string; gC3b: string; gC4t: string; gC4b: string;
  gSubT: string; gS1: string; gS2: string; gS3: string; gS4: string;
  gReqT: string; gR1: string; gR2: string; gR3: string; gR4: string;
  gNote: string;
  swOpen: string; swClose: string; v2Back: string; termsT: string;
  gAiTag: string; bT: string; bP1: string; bP2: string; bP3: string; bP4: string;
  vTitle: string; vBody: string; vSoon: string;
  aiNav: string; smUpT: string; smUpB: string; smAiT: string; smAiB: string; aiEnd: string;
}

interface Terms { c: string; s: string; br: string; vid: string; tpl: string }

function make(t: Terms, d: Omit<GrowthDict, "tConsole" | "tSupport" | "gR1">): GrowthDict {
  return { tConsole: t.c, tSupport: t.s, gR1: t.br, ...d };
}

const en = (() => {
  const t: Terms = { c: "Management Console", s: "AI Smart Support", br: "Company Brochures", vid: "Showcase Videos", tpl: "Custom Templates" };
  return make(t, {
    feedLead: "Selectable layout directions, not industry limits. Any layout is adapted to your own business and products.",
    gTitle: "A website that keeps growing, like a social feed",
    gLead: `Not a static page that stops at launch. Publish from the ${t.c} and your site keeps adding fresh content for buyers and search engines to find.`,
    gC1b: "Post text-and-image updates and videos yourself, like a social feed. Every post adds fresh content to your site.",
    gC2b: "Answers buyers day and night, in their language, from the product and company details you confirm, and sends real enquiries to your team. Not open yet; it will be added to your site as an upgrade.",
    gC3t: "Built for industrial buyers", gC3b: "Pages follow how overseas buyers evaluate suppliers: process, certificates, capacity and proof. Not a generic template.",
    gC4t: "Brochures, videos, templates", gC4b: `${t.br}, ${t.vid} and ${t.tpl} work alongside the site when you need them.`,
    gSubT: "Included in the subscription, with continuing upgrades",
    gS1: `${t.c}: post text, images and videos yourself`,
    gS2: `${t.s}, coming soon`,
    gS3: "New features and technical upgrades released during the term, with no separate development fee per feature",
    gS4: "Updates, backups and security patches",
    gReqT: "Made on request, confirmed separately in writing",
    gR2: `${t.vid} (script and storyboard approved first)`, gR3: `${t.tpl} and bespoke pages`,
    gR4: "Extra languages, and ERP / CRM or payment integrations",
    gNote: "Scope and price are fixed in the written quote you approve before any work starts.",
    swOpen: "Open", termsT: "Scope, extras & payment",
    swClose: "Close",
    v2Back: "Back to templates",
    gAiTag: "Coming soon",
    bT: "How payment works",
    bP1: "Subscription: billed monthly or yearly; the cycle and amount are stated in your written quote.",
    bP2: "Website build and on-request items: paid in stages, typically a deposit before work starts and the balance on delivery; the schedule is stated in your written quote.",
    bP3: "Usage beyond the agreed allowance is charged at the rate stated in your quote.",
    bP4: "Anything outside the written quote is confirmed with you in writing before it is charged.",
    vTitle: "Demo walkthrough video",
    vBody: `A one-minute look at how you publish and manage your site in the ${t.c}.`,
    vSoon: "Walkthrough video coming soon",
    aiNav: "Smart site",
    smUpT: "Post anytime, your website updates itself",
    smUpB: "Share a delivery photo, a finished project or a new certificate from your phone. It appears in your website's Updates section (called News if you prefer) and keeps bringing fresh visits from overseas searches.",
    smAiT: "AI Smart Support, in the bottom-right corner",
    smAiB: "Answers buyers' questions about specifications, lead time and certificates around the clock. When a person should follow up, or drawings arrive, it hands the conversation over to your team.",
    aiEnd: "Not open yet. It will be added to your site as an upgrade.",
  });
})();

const es = (() => {
  const t: Terms = { c: "Consola de gestión", s: "Atención inteligente con IA", br: "Folletos corporativos", vid: "Videos de presentación", tpl: "Plantillas a medida" };
  return make(t, {
    feedLead: "Direcciones de diseño para elegir, no límites de sector. Cualquier diseño se adapta a su negocio y a sus productos reales.",
    gTitle: "Un sitio web que sigue creciendo, como una red social",
    gLead: `No es una página estática que se detiene al lanzarse. Publique desde la ${t.c} y su sitio sigue sumando contenido nuevo que compradores y buscadores pueden encontrar.`,
    gC1b: "Publique usted mismo novedades con texto, imágenes y videos, como en un feed social. Cada publicación añade contenido nuevo a su sitio.",
    gC2b: "Atiende a los compradores a cualquier hora y en su idioma, con los datos de productos y empresa que usted confirma, y envía las consultas reales a su equipo. Aún no está disponible; se añadirá a su sitio como una mejora.",
    gC3t: "Pensado para compradores industriales", gC3b: "Las páginas siguen la forma en que los compradores internacionales evalúan a los proveedores: proceso, certificados, capacidad y pruebas, no una plantilla genérica.",
    gC4t: "Folletos, videos y plantillas", gC4b: `${t.br}, ${t.vid} y ${t.tpl} acompañan al sitio cuando los necesite.`,
    gSubT: "Incluido en la suscripción, con mejoras continuas",
    gS1: `${t.c}: publique usted mismo textos, imágenes y videos`,
    gS2: `${t.s}, próximamente`,
    gS3: "Nuevas funciones y mejoras técnicas lanzadas durante la vigencia, sin cargo de desarrollo aparte por cada función",
    gS4: "Actualizaciones, copias de seguridad y parches de seguridad",
    gReqT: "A pedido, confirmado por escrito aparte",
    gR2: `${t.vid} (guion y storyboard aprobados antes)`, gR3: `${t.tpl} y páginas a medida`,
    gR4: "Idiomas adicionales e integraciones ERP / CRM o de pago",
    gNote: "El alcance y el precio se fijan en la cotización escrita que usted aprueba antes de empezar.",
    swOpen: "Abrir", termsT: "Alcance, extras y pago",
    swClose: "Cerrar",
    v2Back: "Volver a las plantillas",
    gAiTag: "Próximamente",
    bT: "Cómo se paga",
    bP1: "Suscripción: se factura mensual o anualmente; el ciclo y el importe constan en su cotización escrita.",
    bP2: "Creación del sitio y trabajos a pedido: se pagan por etapas, normalmente un anticipo antes de empezar y el saldo a la entrega; el calendario consta en su cotización escrita.",
    bP3: "El uso por encima de lo acordado se cobra a la tarifa indicada en su cotización.",
    bP4: "Todo lo que quede fuera de la cotización escrita se confirma con usted por escrito antes de cobrarse.",
    vTitle: "Video de demostración",
    vBody: `Un minuto para ver cómo publica y gestiona su sitio en la ${t.c}.`,
    vSoon: "Video de demostración próximamente",
    aiNav: "Web smart",
    smUpT: "Publique cuando quiera, su web se actualiza sola",
    smUpB: "Comparta desde el móvil una foto de envío, un proyecto terminado o un certificado nuevo. Aparece en la sección Novedades de su web (o Noticias, si lo prefiere) y atrae visitas nuevas desde búsquedas en el extranjero.",
    smAiT: "Atención inteligente con IA, abajo a la derecha",
    smAiB: "Responde a los compradores sobre especificaciones, plazos y certificados a cualquier hora. Cuando hace falta una persona o llegan planos, pasa la conversación a su equipo sin cortes.",
    aiEnd: "Aún no está disponible; se añadirá a su sitio como una mejora.",
  });
})();

const zh = (() => {
  const t: Terms = { c: "管理终端", s: "AI 智能客服", br: "企业宣传册", vid: "展示视频", tpl: "定制模板" };
  return make(t, {
    feedLead: "这些是可选的版式方向，不是行业限制。任何版式都会按您的实际业务和产品定制。",
    gTitle: "让企业网站像社交媒体一样持续生长",
    gLead: `不是上线后就停住的静态页面。在${t.c}自助发布，网站会持续增加新内容，供买家和搜索引擎发现。`,
    gC1b: "自助发布图文动态和视频，像社交媒体一样更新。每一条都为网站增加新内容。",
    gC2b: "7×24 小时用买家的语言答疑，依据您确认的产品与公司资料作答，并把真实询盘送交您的团队。尚未正式开放，将作为网站升级功能推出。",
    gC3t: "懂工业与海外买家", gC3b: "页面按海外买家评估供应商的方式来写：工艺、证书、产能与证明，而不是通用模板。",
    gC4t: "宣传册、视频、定制模板", gC4b: `${t.br}、${t.vid}和${t.tpl}，可在需要时与网站配合制作。`,
    gSubT: "订阅包含，并持续升级",
    gS1: `${t.c}：自助发布图文动态和视频`,
    gS2: `${t.s}，即将推出`,
    gS3: "订阅期间发布的新功能与技术升级，无需按单项功能另付开发费",
    gS4: "更新、备份与安全补丁",
    gReqT: "按需制作，另行书面确认",
    gR2: `${t.vid}（先确认脚本与分镜）`, gR3: `${t.tpl}与专属页面`,
    gR4: "增加语言，以及 ERP / CRM 或支付对接",
    gNote: "范围与价格以您开工前确认的书面报价为准。",
    swOpen: "打开", termsT: "范围、增项与付款",
    swClose: "关闭",
    v2Back: "返回模板",
    gAiTag: "即将推出",
    bT: "付款方式",
    bP1: "订阅：按月或按年计费，周期与金额以书面报价为准。",
    bP2: "建站与按需制作项目：分阶段付款，通常为开工前付定金、交付时付尾款；付款安排以书面报价为准。",
    bP3: "超出约定额度的用量，按报价中载明的单价计费。",
    bP4: "书面报价之外的任何事项，须先经您书面确认后再计费。",
    vTitle: "演示视频",
    vBody: `一分钟了解如何在${t.c}中发布与管理您的网站。`,
    vSoon: "演示视频即将上线",
    aiNav: "智能官网",
    smUpT: "随时发动态，官网自动更新",
    smUpB: "用手机随手发一张发货实拍、完工项目或新证书，就会自动出现在官网的“动态”栏目（也可改称“新闻”），持续为官网带来海外搜索的新流量。",
    smAiT: "右下角 AI 智能接待",
    smAiB: "24 小时回答买家关于规格、交期和资质的常见问题；需要人工跟进或收到图纸时，顺滑转接给您的团队。",
    aiEnd: "尚未正式开放，将作为网站升级功能推出。",
  });
})();

const ar = (() => {
  const t: Terms = { c: "لوحة الإدارة", s: "الدعم الذكي بالذكاء الاصطناعي", br: "كتيبات الشركة", vid: "فيديوهات العرض", tpl: "قوالب مخصصة" };
  return make(t, {
    feedLead: "اتجاهات تصميم يمكن الاختيار منها، وليست حدودًا لقطاع معيّن. يُكيَّف أي تصميم مع نشاطك ومنتجاتك الفعلية.",
    gTitle: "موقع يواصل النمو كما تنمو وسائل التواصل الاجتماعي",
    gLead: `ليس صفحة ثابتة تتوقف عند الإطلاق. انشر من ${t.c} ليواصل موقعك إضافة محتوى جديد يجده المشترون ومحركات البحث.`,
    gC1b: "انشر بنفسك تحديثات نصية ومصوّرة وفيديوهات، كما في وسائل التواصل. كل منشور يضيف محتوى جديدًا إلى موقعك.",
    gC2b: "يردّ على المشترين على مدار الساعة وبلغتهم، اعتمادًا على بيانات المنتجات والشركة التي تؤكدها، ويحوّل الاستفسارات الحقيقية إلى فريقك. لم يُفتح بعد؛ سيُضاف إلى موقعك كترقية.",
    gC3t: "مصمم للمشترين الصناعيين", gC3b: "تتبع الصفحات طريقة تقييم المشترين الدوليين للموردين: العمليات والشهادات والطاقة الإنتاجية والإثباتات، وليس قالبًا عامًا.",
    gC4t: "الكتيبات والفيديوهات والقوالب", gC4b: `${t.br} و${t.vid} و${t.tpl} تعمل مع الموقع عند الحاجة.`,
    gSubT: "ضمن الاشتراك مع تطوير مستمر",
    gS1: `${t.c}: انشر بنفسك النصوص والصور والفيديوهات`,
    gS2: `${t.s}، قريبًا`,
    gS3: "ميزات جديدة وترقيات تقنية تصدر خلال مدة الاشتراك دون رسوم تطوير منفصلة لكل ميزة",
    gS4: "التحديثات والنسخ الاحتياطي والتصحيحات الأمنية",
    gReqT: "تُنفَّذ عند الطلب وتُؤكَّد كتابةً على حدة",
    gR2: `${t.vid} (يُعتمد النص واللوحة التصويرية أولًا)`, gR3: `${t.tpl} وصفحات مخصصة`,
    gR4: "لغات إضافية، وربط ERP / CRM أو المدفوعات",
    gNote: "يُحدَّد النطاق والسعر في عرض السعر المكتوب الذي توافق عليه قبل بدء أي عمل.",
    swOpen: "فتح", termsT: "النطاق والإضافات والدفع",
    swClose: "إغلاق",
    v2Back: "العودة إلى القوالب",
    gAiTag: "قريبًا",
    bT: "طريقة الدفع",
    bP1: "الاشتراك: يُحاسَب شهريًا أو سنويًا، وتُذكر الدورة والمبلغ في عرض السعر المكتوب.",
    bP2: "بناء الموقع والأعمال حسب الطلب: تُدفع على مراحل، وعادةً دفعة مقدمة قبل البدء والرصيد عند التسليم، ويُذكر الجدول في عرض السعر المكتوب.",
    bP3: "الاستخدام الذي يتجاوز الحد المتفق عليه يُحاسَب بالسعر المذكور في عرض السعر.",
    bP4: "أي أمر خارج عرض السعر المكتوب يُؤكَّد معك كتابةً قبل احتساب أي مبلغ عليه.",
    vTitle: "فيديو العرض التوضيحي",
    vBody: `دقيقة واحدة لمعرفة كيف تنشر موقعك وتديره من ${t.c}.`,
    vSoon: "فيديو الشرح قريبًا",
    aiNav: "موقع ذكي",
    smUpT: "انشر في أي وقت، يتحدّث موقعك تلقائيًا",
    smUpB: "شارك من هاتفك صورة شحنة أو مشروعًا منجزًا أو شهادة جديدة، فتظهر في قسم المستجدات بموقعك (أو الأخبار إن فضّلت) وتجلب زيارات جديدة باستمرار من عمليات البحث في الخارج.",
    smAiT: "الدعم الذكي بالذكاء الاصطناعي في زاوية الصفحة",
    smAiB: "يجيب المشترين على مدار الساعة عن المواصفات ومدة التسليم والشهادات. وحين يلزم متابعة بشرية أو تصل المخططات، يحوّل المحادثة بسلاسة إلى فريقك.",
    aiEnd: "لم يُفتح بعد؛ سيُضاف إلى موقعك كترقية.",
  });
})();

const fa = (() => {
  const t: Terms = { c: "کنسول مدیریت", s: "پشتیبانی هوشمند با هوش مصنوعی", br: "بروشورهای شرکتی", vid: "ویدیوهای معرفی", tpl: "قالب‌های سفارشی" };
  return make(t, {
    feedLead: "جهت‌های چیدمان قابل انتخاب، نه محدودیت صنعت. هر چیدمان با کسب‌وکار و محصولات واقعی شما تطبیق داده می‌شود.",
    gTitle: "وب‌سایتی که مثل شبکه اجتماعی پیوسته رشد می‌کند",
    gLead: `صفحه‌ای ثابت که با راه‌اندازی متوقف شود نیست. از ${t.c} منتشر کنید تا سایت شما مدام محتوای تازه‌ای اضافه کند که خریداران و موتورهای جستجو بیابند.`,
    gC1b: "خودتان به‌روزرسانی‌های متنی و تصویری و ویدیو منتشر کنید، مثل یک فید اجتماعی. هر مطلب محتوای تازه‌ای به سایت اضافه می‌کند.",
    gC2b: "شبانه‌روز و به زبان خریدار پاسخ می‌دهد؛ بر پایهٔ اطلاعات محصول و شرکتی که شما تأیید کرده‌اید، و استعلام‌های واقعی را به تیم شما می‌رساند. هنوز باز نشده است؛ به‌صورت ارتقا به سایت شما افزوده می‌شود.",
    gC3t: "ساخته‌شده برای خریداران صنعتی", gC3b: "صفحه‌ها از روش ارزیابی تأمین‌کنندگان توسط خریداران خارجی پیروی می‌کنند: فرایند، گواهی‌ها، ظرفیت و مدارک، نه یک قالب عمومی.",
    gC4t: "بروشور، ویدیو و قالب", gC4b: `${t.br}، ${t.vid} و ${t.tpl} در صورت نیاز در کنار سایت تهیه می‌شود.`,
    gSubT: "شامل اشتراک، با ارتقای مستمر",
    gS1: `${t.c}: انتشار خودتان متن، تصویر و ویدیو`,
    gS2: `${t.s}، به‌زودی`,
    gS3: "قابلیت‌ها و ارتقاهای فنی جدیدِ منتشرشده در طول اشتراک، بدون هزینه توسعه جداگانه برای هر قابلیت",
    gS4: "به‌روزرسانی، پشتیبان‌گیری و وصله‌های امنیتی",
    gReqT: "بنا به درخواست، با تأیید کتبی جداگانه",
    gR2: `${t.vid} (ابتدا متن و استوری‌بورد تأیید می‌شود)`, gR3: `${t.tpl} و صفحه‌های اختصاصی`,
    gR4: "زبان‌های اضافی و اتصال ERP / CRM یا پرداخت",
    gNote: "دامنه و قیمت در پیشنهاد قیمت کتبی‌ای مشخص می‌شود که پیش از شروع هر کار تأیید می‌کنید.",
    swOpen: "باز کردن", termsT: "دامنه، موارد جانبی و پرداخت",
    swClose: "بستن",
    v2Back: "بازگشت به قالب‌ها",
    gAiTag: "به‌زودی",
    bT: "نحوهٔ پرداخت",
    bP1: "اشتراک: ماهانه یا سالانه صورت‌حساب می‌شود؛ دوره و مبلغ در پیشنهاد قیمت کتبی ذکر می‌شود.",
    bP2: "ساخت وب‌سایت و موارد سفارشی: مرحله‌ای پرداخت می‌شود، معمولاً پیش‌پرداخت قبل از شروع کار و مابقی هنگام تحویل؛ زمان‌بندی در پیشنهاد قیمت کتبی ذکر می‌شود.",
    bP3: "مصرف بیش از سقف توافق‌شده با نرخ ذکرشده در پیشنهاد قیمت محاسبه می‌شود.",
    bP4: "هر مورد خارج از پیشنهاد قیمت کتبی، پیش از محاسبهٔ هزینه، به‌صورت کتبی با شما تأیید می‌شود.",
    vTitle: "ویدیوی معرفی و نمایش",
    vBody: `یک دقیقه برای دیدن اینکه چطور سایت خود را با ${t.c} منتشر و مدیریت می‌کنید.`,
    vSoon: "ویدیوی معرفی به‌زودی",
    aiNav: "سایت هوشمند",
    smUpT: "هر زمان منتشر کنید، سایت خودکار به‌روز می‌شود",
    smUpB: "از گوشی عکس محموله، پروژهٔ تکمیل‌شده یا گواهی تازه را بفرستید؛ در بخش «تازه‌ها» (یا «اخبار») سایت شما نمایش داده می‌شود و پیوسته بازدید تازه از جست‌وجوهای خارجی می‌آورد.",
    smAiT: "پشتیبانی هوشمند با هوش مصنوعی در گوشهٔ صفحه",
    smAiB: "شبانه‌روز به پرسش خریداران دربارهٔ مشخصات، زمان تحویل و گواهی‌ها پاسخ می‌دهد. وقتی پیگیری انسانی لازم باشد یا نقشه برسد، گفت‌وگو را روان به تیم شما می‌سپارد.",
    aiEnd: "هنوز باز نشده است؛ به‌صورت ارتقا به سایت شما افزوده می‌شود.",
  });
})();

const ru = (() => {
  const t: Terms = { c: "Консоль управления", s: "Умная поддержка на базе ИИ", br: "Корпоративные брошюры", vid: "Презентационные видео", tpl: "Индивидуальные шаблоны" };
  return make(t, {
    feedLead: "Варианты макета на выбор, а не ограничение по отрасли. Любой макет адаптируется под ваш реальный бизнес и продукцию.",
    gTitle: "Сайт, который растёт, как соцсеть",
    gLead: `Это не статичная страница, на которой всё заканчивается после запуска. Публикуйте из консоли управления, и на сайте будет появляться свежий контент, который находят покупатели и поисковики.`,
    gC1b: "Самостоятельно публикуйте новости с текстом, фото и видео, как в ленте соцсети. Каждая публикация добавляет на сайт свежий контент.",
    gC2b: "Отвечает покупателям круглосуточно и на их языке, опираясь на данные о продукции и компании, которые вы подтвердили, и передаёт реальные запросы вашей команде. Пока не открыто; будет добавлено на ваш сайт как обновление.",
    gC3t: "Для промышленных покупателей", gC3b: "Страницы построены по логике, с которой зарубежные покупатели оценивают поставщиков: процесс, сертификаты, мощности и подтверждения, а не типовой шаблон.",
    gC4t: "Брошюры, видео, шаблоны", gC4b: `${t.br}, ${t.vid} и ${t.tpl} делаются вместе с сайтом, когда они нужны.`,
    gSubT: "Входит в подписку, с постоянными обновлениями",
    gS1: `${t.c}: самостоятельная публикация текстов, фото и видео`,
    gS2: `${t.s}, скоро`,
    gS3: "Новые функции и технические обновления, выпущенные в течение срока подписки, без отдельной платы за разработку каждой функции",
    gS4: "Обновления, резервные копии и патчи безопасности",
    gReqT: "Выполняется по запросу, согласуется отдельно письменно",
    gR2: `${t.vid} (сначала утверждаются сценарий и раскадровка)`, gR3: `${t.tpl} и индивидуальные страницы`,
    gR4: "Дополнительные языки, интеграции с ERP / CRM или платёжными системами",
    gNote: "Объём работ и цена фиксируются в письменном предложении, которое вы утверждаете до начала работы.",
    swOpen: "Открыть", termsT: "Объём, допуслуги и оплата",
    swClose: "Закрыть",
    v2Back: "Назад к шаблонам",
    gAiTag: "Скоро",
    bT: "Порядок оплаты",
    bP1: "Подписка: оплата помесячно или за год; период и сумма указываются в письменном предложении.",
    bP2: "Создание сайта и работы по запросу: оплата по этапам, как правило аванс до начала работ и остаток при сдаче; график указан в письменном предложении.",
    bP3: "Использование сверх согласованного объёма оплачивается по ставке, указанной в вашем предложении.",
    bP4: "Всё, что выходит за рамки письменного предложения, согласуется с вами письменно до выставления счёта.",
    vTitle: "Демонстрационное видео",
    vBody: `Одна минута: как вы публикуете материалы и управляете сайтом через ${t.c}.`,
    vSoon: "Видеообзор скоро появится",
    aiNav: "Умный сайт",
    smUpT: "Публикуйте когда угодно — сайт обновляется сам",
    smUpB: "Отправьте с телефона фото отгрузки, завершённый проект или новый сертификат. Это появится в разделе «Обновления» сайта (или «Новости», если вам так привычнее) и будет постоянно приводить новых посетителей из зарубежного поиска.",
    smAiT: "ИИ-ассистент в правом нижнем углу",
    smAiB: "Круглосуточно отвечает покупателям про характеристики, сроки и сертификаты. Когда нужен человек или пришли чертежи, плавно передаёт диалог вашей команде.",
    aiEnd: "Пока не открыто; будет добавлено на ваш сайт как обновление.",
  });
})();

const th = (() => {
  const t: Terms = { c: "คอนโซลจัดการ", s: "ฝ่ายสนับสนุนอัจฉริยะด้วย AI", br: "โบรชัวร์บริษัท", vid: "วิดีโอนำเสนอ", tpl: "เทมเพลตแบบกำหนดเอง" };
  return make(t, {
    feedLead: "ทิศทางเลย์เอาต์ให้เลือก ไม่ได้จำกัดเฉพาะอุตสาหกรรมใดอุตสาหกรรมหนึ่ง เลย์เอาต์ใดก็ปรับให้เข้ากับธุรกิจและสินค้าจริงของคุณได้",
    gTitle: "เว็บไซต์ที่เติบโตต่อเนื่องเหมือนโซเชียลมีเดีย",
    gLead: `ไม่ใช่หน้าเว็บนิ่งที่หยุดเมื่อเปิดตัว เผยแพร่จาก${t.c} แล้วเว็บไซต์จะมีเนื้อหาใหม่เพิ่มขึ้นเรื่อย ๆ ให้ผู้ซื้อและเสิร์ชเอนจินค้นพบ`,
    gC1b: "โพสต์ข้อความ รูปภาพ และวิดีโอด้วยตัวเองเหมือนฟีดโซเชียล ทุกโพสต์เพิ่มเนื้อหาใหม่ให้เว็บไซต์",
    gC2b: "ตอบผู้ซื้อได้ทุกวันตลอด 24 ชั่วโมงด้วยภาษาของเขา โดยอิงข้อมูลสินค้าและบริษัทที่คุณยืนยัน และส่งคำถามจริงให้ทีมของคุณ ยังไม่เปิดให้ใช้ จะเพิ่มเข้าเว็บไซต์ของคุณเป็นการอัปเกรด",
    gC3t: "ออกแบบเพื่อผู้ซื้ออุตสาหกรรม", gC3b: "หน้าเว็บเรียงตามวิธีที่ผู้ซื้อต่างประเทศประเมินซัพพลายเออร์ ได้แก่ กระบวนการ ใบรับรอง กำลังการผลิต และหลักฐาน ไม่ใช่เทมเพลตทั่วไป",
    gC4t: "โบรชัวร์ วิดีโอ เทมเพลต", gC4b: `${t.br} ${t.vid} และ${t.tpl} จัดทำควบคู่กับเว็บไซต์เมื่อคุณต้องการ`,
    gSubT: "รวมอยู่ในการสมัครใช้งาน พร้อมอัปเกรดต่อเนื่อง",
    gS1: `${t.c}: โพสต์ข้อความ รูปภาพ และวิดีโอด้วยตัวเอง`,
    gS2: `${t.s} เร็ว ๆ นี้`,
    gS3: "ฟีเจอร์ใหม่และการอัปเกรดทางเทคนิคที่ออกในช่วงสมัครใช้งาน โดยไม่มีค่าพัฒนาแยกรายฟีเจอร์",
    gS4: "การอัปเดต การสำรองข้อมูล และแพตช์ความปลอดภัย",
    gReqT: "จัดทำตามคำขอ และยืนยันเป็นลายลักษณ์อักษรแยกต่างหาก",
    gR2: `${t.vid} (อนุมัติสคริปต์และสตอรีบอร์ดก่อน)`, gR3: `${t.tpl} และหน้าเว็บเฉพาะ`,
    gR4: "ภาษาเพิ่มเติม และการเชื่อมต่อ ERP / CRM หรือระบบชำระเงิน",
    gNote: "ขอบเขตและราคากำหนดในใบเสนอราคาที่คุณอนุมัติเป็นลายลักษณ์อักษรก่อนเริ่มงานทุกครั้ง",
    swOpen: "เปิด", termsT: "ขอบเขต ส่วนเสริม และการชำระเงิน",
    swClose: "ปิด",
    v2Back: "กลับไปที่เทมเพลต",
    gAiTag: "เร็ว ๆ นี้",
    bT: "วิธีชำระเงิน",
    bP1: "แพ็กเกจสมัครใช้: เรียกเก็บรายเดือนหรือรายปี รอบและจำนวนเงินระบุในใบเสนอราคาที่เป็นลายลักษณ์อักษร",
    bP2: "งานสร้างเว็บไซต์และงานตามคำขอ: ชำระเป็นงวด โดยทั่วไปมัดจำก่อนเริ่มงานและชำระส่วนที่เหลือเมื่อส่งมอบ กำหนดการระบุในใบเสนอราคา",
    bP3: "การใช้งานเกินโควตาที่ตกลง คิดตามอัตราที่ระบุในใบเสนอราคา",
    bP4: "สิ่งใดที่อยู่นอกใบเสนอราคาที่เป็นลายลักษณ์อักษร จะยืนยันกับคุณเป็นลายลักษณ์อักษรก่อนคิดค่าใช้จ่าย",
    vTitle: "วิดีโอสาธิต",
    vBody: `ดูภายใน 1 นาทีว่าคุณเผยแพร่และจัดการเว็บไซต์ผ่าน${t.c}ได้อย่างไร`,
    vSoon: "วิดีโอแนะนำเร็ว ๆ นี้",
    aiNav: "เว็บอัจฉริยะ",
    smUpT: "โพสต์เมื่อไรก็ได้ เว็บไซต์อัปเดตเอง",
    smUpB: "ส่งรูปการจัดส่ง โครงการที่เสร็จแล้ว หรือใบรับรองใหม่จากมือถือ ก็จะขึ้นในส่วน “อัปเดต” ของเว็บไซต์ (หรือเรียกว่า “ข่าวสาร” ก็ได้) และพาผู้เข้าชมใหม่จากการค้นหาในต่างประเทศมาอย่างต่อเนื่อง",
    smAiT: "ผู้ช่วย AI มุมขวาล่าง",
    smAiB: "ตอบคำถามผู้ซื้อเรื่องสเปก กำหนดส่งมอบ และใบรับรองได้ตลอด 24 ชั่วโมง เมื่อต้องการให้คนติดตามต่อหรือได้รับแบบแปลน จะส่งต่อให้ทีมของคุณอย่างราบรื่น",
    aiEnd: "ยังไม่เปิดให้ใช้ จะเพิ่มเข้าเว็บไซต์ของคุณเป็นการอัปเกรด",
  });
})();

const pt = (() => {
  const t: Terms = { c: "Painel de gestão", s: "Atendimento inteligente com IA", br: "Brochuras da empresa", vid: "Vídeos de apresentação", tpl: "Modelos personalizados" };
  return make(t, {
    feedLead: "Direções de layout à escolha, não limites de setor. Qualquer layout é adaptado ao seu negócio e aos seus produtos reais.",
    gTitle: "Um site que continua a crescer, como uma rede social",
    gLead: `Não é uma página estática que para no lançamento. Publique a partir do ${t.c} e o seu site continua a receber conteúdo novo para compradores e motores de busca encontrarem.`,
    gC1b: "Publique atualizações com texto, imagens e vídeos por conta própria, como num feed social. Cada publicação acrescenta conteúdo novo ao seu site.",
    gC2b: "Atende os compradores a qualquer hora e no idioma deles, com os dados de produtos e da empresa que confirma, e envia as consultas reais à sua equipa. Ainda não está disponível; será adicionado ao seu site como uma melhoria.",
    gC3t: "Pensado para compradores industriais", gC3b: "As páginas seguem a forma como os compradores internacionais avaliam fornecedores: processo, certificados, capacidade e provas, e não um modelo genérico.",
    gC4t: "Brochuras, vídeos e modelos", gC4b: `${t.br}, ${t.vid} e ${t.tpl} acompanham o site quando precisar.`,
    gSubT: "Incluído na subscrição, com melhorias contínuas",
    gS1: `${t.c}: publique textos, imagens e vídeos por conta própria`,
    gS2: `${t.s}, em breve`,
    gS3: "Novas funcionalidades e melhorias técnicas lançadas durante a vigência, sem custo de desenvolvimento separado por funcionalidade",
    gS4: "Atualizações, cópias de segurança e correções de segurança",
    gReqT: "Por encomenda, confirmado separadamente por escrito",
    gR2: `${t.vid} (guião e storyboard aprovados primeiro)`, gR3: `${t.tpl} e páginas à medida`,
    gR4: "Idiomas adicionais e integrações ERP / CRM ou de pagamento",
    gNote: "O âmbito e o preço ficam definidos no orçamento escrito que aprova antes de qualquer trabalho começar.",
    swOpen: "Abrir", termsT: "Âmbito, extras e pagamento",
    swClose: "Fechar",
    v2Back: "Voltar aos modelos",
    gAiTag: "Em breve",
    bT: "Como se paga",
    bP1: "Subscrição: faturada mensal ou anualmente; o ciclo e o valor constam do orçamento escrito.",
    bP2: "Criação do site e trabalhos por encomenda: pagos por fases, normalmente um sinal antes de começar e o restante na entrega; o calendário consta do orçamento escrito.",
    bP3: "A utilização acima do acordado é cobrada à tarifa indicada no orçamento.",
    bP4: "Tudo o que fique fora do orçamento escrito é confirmado consigo por escrito antes de ser cobrado.",
    vTitle: "Vídeo de demonstração",
    vBody: `Um minuto para ver como publica e gere o seu site no ${t.c}.`,
    vSoon: "Vídeo de demonstração em breve",
    aiNav: "Site smart",
    smUpT: "Publique quando quiser, o site atualiza-se sozinho",
    smUpB: "Envie do telemóvel uma foto de expedição, um projeto concluído ou um certificado novo. Aparece na secção Novidades do seu site (ou Notícias, se preferir) e traz visitas novas de pesquisas no estrangeiro.",
    smAiT: "Atendimento inteligente com IA, no canto inferior direito",
    smAiB: "Responde aos compradores sobre especificações, prazos e certificados a qualquer hora. Quando é preciso uma pessoa ou chegam desenhos, passa a conversa à sua equipa sem sobressaltos.",
    aiEnd: "Ainda não está disponível; será adicionado ao seu site como uma melhoria.",
  });
})();

const fr = (() => {
  const t: Terms = { c: "Console de gestion", s: "Assistance intelligente par IA", br: "Brochures d'entreprise", vid: "Vidéos de présentation", tpl: "Modèles sur mesure" };
  return make(t, {
    feedLead: "Des directions de mise en page au choix, pas des limites sectorielles. Toute mise en page s'adapte à votre activité et à vos produits réels.",
    gTitle: "Un site qui continue de grandir, comme un réseau social",
    gLead: `Pas une page statique qui s'arrête au lancement. Publiez depuis la ${t.c} et votre site continue d'ajouter du contenu frais que les acheteurs et les moteurs de recherche peuvent trouver.`,
    gC1b: "Publiez vous-même des actualités avec texte, images et vidéos, comme dans un fil social. Chaque publication ajoute du contenu frais à votre site.",
    gC2b: "Répond aux acheteurs jour et nuit, dans leur langue, à partir des informations produits et entreprise que vous validez, et transmet les vraies demandes à votre équipe. Pas encore ouvert ; il sera ajouté à votre site comme une évolution.",
    gC3t: "Pensé pour les acheteurs industriels", gC3b: "Les pages suivent la façon dont les acheteurs internationaux évaluent les fournisseurs : procédé, certificats, capacité et preuves, pas un modèle générique.",
    gC4t: "Brochures, vidéos et modèles", gC4b: `${t.br}, ${t.vid} et ${t.tpl} accompagnent le site quand vous en avez besoin.`,
    gSubT: "Inclus dans l'abonnement, avec évolutions continues",
    gS1: `${t.c} : publiez vous-même textes, images et vidéos`,
    gS2: `${t.s}, bientôt disponible`,
    gS3: "Nouvelles fonctions et évolutions techniques publiées pendant la durée de l'abonnement, sans frais de développement distincts par fonction",
    gS4: "Mises à jour, sauvegardes et correctifs de sécurité",
    gReqT: "Réalisé sur demande, confirmé séparément par écrit",
    gR2: `${t.vid} (scénario et storyboard validés d'abord)`, gR3: `${t.tpl} et pages sur mesure`,
    gR4: "Langues supplémentaires, intégrations ERP / CRM ou de paiement",
    gNote: "Le périmètre et le prix sont fixés dans le devis écrit que vous approuvez avant le début de tout travail.",
    swOpen: "Ouvrir", termsT: "Périmètre, options et paiement",
    swClose: "Fermer",
    v2Back: "Retour aux modèles",
    gAiTag: "Bientôt disponible",
    bT: "Modalités de paiement",
    bP1: "Abonnement : facturé au mois ou à l'année ; la périodicité et le montant figurent dans votre devis écrit.",
    bP2: "Création du site et travaux sur demande : réglés par étapes, en général un acompte avant le début et le solde à la livraison ; le calendrier figure dans votre devis écrit.",
    bP3: "L'usage au-delà du volume convenu est facturé au tarif indiqué dans votre devis.",
    bP4: "Tout ce qui sort du devis écrit est confirmé avec vous par écrit avant d'être facturé.",
    vTitle: "Vidéo de démonstration",
    vBody: `Une minute pour voir comment vous publiez et gérez votre site avec la ${t.c}.`,
    vSoon: "Vidéo de présentation bientôt disponible",
    aiNav: "Site malin",
    smUpT: "Publiez quand vous voulez, votre site se met à jour seul",
    smUpB: "Partagez depuis votre téléphone une photo d’expédition, un chantier terminé ou un nouveau certificat. Il apparaît dans la rubrique Nouveautés de votre site (ou Actualités, si vous préférez) et attire sans cesse de nouveaux visiteurs depuis les recherches à l’étranger.",
    smAiT: "Assistance intelligente par IA, en bas à droite",
    smAiB: "Répond jour et nuit aux acheteurs sur les spécifications, les délais et les certificats. Quand une personne doit prendre le relais ou que des plans arrivent, la conversation passe en douceur à votre équipe.",
    aiEnd: "Pas encore ouvert ; il sera ajouté à votre site comme une évolution.",
  });
})();

const tr = (() => {
  const t: Terms = { c: "Yönetim Konsolu", s: "Yapay Zekâ Akıllı Destek", br: "Kurumsal broşürler", vid: "Tanıtım videoları", tpl: "Özel şablonlar" };
  return make(t, {
    feedLead: "Seçebileceğiniz yerleşim yönleri; sektör sınırı değil. Her yerleşim, gerçek işinize ve ürünlerinize göre uyarlanır.",
    gTitle: "Sosyal medya gibi sürekli büyüyen bir web sitesi",
    gLead: `Yayına girdiği anda duran durağan bir sayfa değil. ${t.c}'ndan yayınlayın; siteniz alıcıların ve arama motorlarının bulabileceği yeni içerikle büyümeye devam etsin.`,
    gC1b: "Yazı, görsel ve videolu güncellemeleri sosyal medya akışı gibi kendiniz yayınlayın. Her paylaşım sitenize yeni içerik ekler.",
    gC2b: "Alıcılara gece gündüz, kendi dillerinde, onayladığınız ürün ve şirket bilgilerine dayanarak yanıt verir ve gerçek talepleri ekibinize iletir. Henüz açık değil; sitenize bir yükseltme olarak eklenecek.",
    gC3t: "Sanayi alıcıları için tasarlandı", gC3b: "Sayfalar, yurt dışı alıcıların tedarikçileri değerlendirme biçimini izler: süreç, sertifikalar, kapasite ve kanıtlar; genel bir şablon değil.",
    gC4t: "Broşür, video ve şablon", gC4b: `${t.br}, ${t.vid} ve ${t.tpl}, ihtiyaç duyduğunuzda siteyle birlikte hazırlanır.`,
    gSubT: "Aboneliğe dahil, sürekli yükseltmelerle",
    gS1: `${t.c}: yazı, görsel ve videoları kendiniz yayınlayın`,
    gS2: `${t.s}, çok yakında`,
    gS3: "Abonelik süresince yayınlanan yeni özellikler ve teknik yükseltmeler, özellik başına ayrı geliştirme ücreti olmadan",
    gS4: "Güncellemeler, yedekler ve güvenlik yamaları",
    gReqT: "Talep üzerine hazırlanır, ayrıca yazılı olarak onaylanır",
    gR2: `${t.vid} (önce senaryo ve storyboard onaylanır)`, gR3: `${t.tpl} ve size özel sayfalar`,
    gR4: "Ek diller ile ERP / CRM veya ödeme entegrasyonları",
    gNote: "Kapsam ve fiyat, iş başlamadan önce onayladığınız yazılı teklifte belirlenir.",
    swOpen: "Aç", termsT: "Kapsam, ek işler ve ödeme",
    swClose: "Kapat",
    v2Back: "Şablonlara dön",
    gAiTag: "Çok yakında",
    bT: "Ödeme nasıl yapılır",
    bP1: "Abonelik: aylık veya yıllık faturalanır; dönem ve tutar yazılı teklifte belirtilir.",
    bP2: "Site kurulumu ve talebe bağlı işler: aşamalı ödenir, genellikle işe başlamadan önce kapora, tesliminde kalan tutar; takvim yazılı teklifte belirtilir.",
    bP3: "Kararlaştırılan kotanın üzerindeki kullanım, teklifte belirtilen birim fiyatla ücretlendirilir.",
    bP4: "Yazılı teklifin dışındaki her şey, ücretlendirilmeden önce sizinle yazılı olarak onaylanır.",
    vTitle: "Tanıtım videosu",
    vBody: `${t.c} ile sitenizi nasıl yayımlayıp yönettiğinizi bir dakikada görün.`,
    vSoon: "Tanıtım videosu çok yakında",
    aiNav: "Akıllı site",
    smUpT: "İstediğiniz an paylaşın, siteniz kendini güncellesin",
    smUpB: "Telefonunuzdan bir sevkiyat fotoğrafı, tamamlanan bir proje ya da yeni bir sertifika paylaşın. Sitenizin Güncellemeler bölümünde (isterseniz Haberler adıyla) görünür ve yurt dışı aramalardan sürekli yeni ziyaretçi getirir.",
    smAiT: "Sağ altta yapay zekâ destekli akıllı destek",
    smAiB: "Alıcıların özellikler, teslim süresi ve sertifikalarla ilgili sorularını gece gündüz yanıtlar. Bir kişinin devralması gerektiğinde ya da çizimler geldiğinde görüşmeyi sorunsuzca ekibinize aktarır.",
    aiEnd: "Henüz açık değil; sitenize bir yükseltme olarak eklenecek.",
  });
})();

const ur = (() => {
  const t: Terms = { c: "مینجمنٹ کنسول", s: "اے آئی اسمارٹ سپورٹ", br: "کمپنی بروشرز", vid: "تعارفی ویڈیوز", tpl: "حسبِ ضرورت ٹیمپلیٹس" };
  return make(t, {
    feedLead: "منتخب کیے جانے والے لے آؤٹ کی سمتیں، کسی صنعت کی حد نہیں۔ ہر لے آؤٹ آپ کے اصل کاروبار اور مصنوعات کے مطابق ڈھالا جاتا ہے۔",
    gTitle: "ایسی ویب سائٹ جو سوشل میڈیا کی طرح مسلسل بڑھتی رہے",
    gLead: `یہ ایسا جامد صفحہ نہیں جو لانچ پر رک جائے۔ ${t.c} سے شائع کریں اور آپ کی سائٹ پر نیا مواد بڑھتا رہے گا جسے خریدار اور سرچ انجن تلاش کر سکیں۔`,
    gC1b: "متن، تصاویر اور ویڈیوز پر مبنی اپ ڈیٹس خود شائع کریں، بالکل سوشل فیڈ کی طرح۔ ہر پوسٹ آپ کی سائٹ میں نیا مواد شامل کرتی ہے۔",
    gC2b: "خریداروں کو دن رات ان کی اپنی زبان میں جواب دیتا ہے، آپ کی تصدیق شدہ مصنوعات اور کمپنی کی معلومات کی بنیاد پر، اور حقیقی پوچھ گچھ آپ کی ٹیم تک پہنچاتا ہے۔ ابھی دستیاب نہیں؛ یہ آپ کی ویب سائٹ میں اپ گریڈ کے طور پر شامل کیا جائے گا۔",
    gC3t: "صنعتی خریداروں کے لیے بنایا گیا", gC3b: "صفحات اس طریقے کے مطابق بنتے ہیں جس سے بیرونِ ملک کے خریدار سپلائرز کو جانچتے ہیں: عمل، سرٹیفکیٹ، گنجائش اور ثبوت، نہ کہ عام ٹیمپلیٹ۔",
    gC4t: "بروشر، ویڈیو اور ٹیمپلیٹ", gC4b: `${t.br}، ${t.vid} اور ${t.tpl} ضرورت پڑنے پر سائٹ کے ساتھ تیار کیے جاتے ہیں۔`,
    gSubT: "سبسکرپشن میں شامل، مسلسل بہتری کے ساتھ",
    gS1: `${t.c}: متن، تصاویر اور ویڈیوز خود شائع کریں`,
    gS2: `${t.s}، جلد آ رہا ہے`,
    gS3: "سبسکرپشن کی مدت میں جاری ہونے والی نئی خصوصیات اور تکنیکی اپ گریڈ، ہر خصوصیت کے لیے الگ ڈیولپمنٹ فیس کے بغیر",
    gS4: "اپ ڈیٹس، بیک اپ اور سیکیورٹی پیچ",
    gReqT: "درخواست پر تیار کیا جاتا ہے، الگ سے تحریری طور پر تصدیق شدہ",
    gR2: `${t.vid} (پہلے اسکرپٹ اور اسٹوری بورڈ منظور کیا جاتا ہے)`, gR3: `${t.tpl} اور مخصوص صفحات`,
    gR4: "اضافی زبانیں، اور ERP / CRM یا ادائیگی کے انضمام",
    gNote: "دائرہ کار اور قیمت اس تحریری کوٹیشن میں طے ہوتی ہے جسے آپ کام شروع ہونے سے پہلے منظور کرتے ہیں۔",
    swOpen: "کھولیں", termsT: "دائرۂ کار، اضافی کام اور ادائیگی",
    swClose: "بند کریں",
    v2Back: "ٹیمپلیٹس پر واپس",
    gAiTag: "جلد آ رہا ہے",
    bT: "ادائیگی کیسے ہوتی ہے",
    bP1: "سبسکرپشن: ماہانہ یا سالانہ بل کیا جاتا ہے؛ مدت اور رقم تحریری کوٹیشن میں درج ہوتی ہے۔",
    bP2: "ویب سائٹ بنانا اور فرمائشی کام: مرحلہ وار ادائیگی، عموماً کام شروع ہونے سے پہلے ایڈوانس اور حوالگی پر باقی رقم؛ شیڈول تحریری کوٹیشن میں درج ہوتا ہے۔",
    bP3: "طے شدہ حد سے زیادہ استعمال کوٹیشن میں درج نرخ پر چارج ہوتا ہے۔",
    bP4: "تحریری کوٹیشن سے باہر ہر چیز چارج کرنے سے پہلے آپ سے تحریری طور پر تصدیق کی جاتی ہے۔",
    vTitle: "ڈیمو ویڈیو",
    vBody: `ایک منٹ میں دیکھیں کہ آپ ${t.c} سے اپنی ویب سائٹ کیسے شائع اور منظم کرتے ہیں۔`,
    vSoon: "تعارفی ویڈیو جلد آ رہی ہے",
    aiNav: "سمارٹ سائٹ",
    smUpT: "جب چاہیں پوسٹ کریں، آپ کی ویب سائٹ خود اپ ڈیٹ ہو جاتی ہے",
    smUpB: "اپنے فون سے شپمنٹ کی تصویر، مکمل ہوا پراجیکٹ یا نیا سرٹیفکیٹ بھیجیں۔ یہ آپ کی ویب سائٹ کے «تازہ ترین» سیکشن (یا چاہیں تو «خبریں») میں نظر آتا ہے اور بیرونِ ملک سرچ سے مسلسل نئے وزیٹر لاتا ہے۔",
    smAiT: "صفحے کے کونے میں اے آئی اسمارٹ سپورٹ",
    smAiB: "خریداروں کے خصوصیات، ڈیلیوری کے وقت اور سرٹیفکیٹس کے سوالوں کے جواب دن رات دیتا ہے۔ جب کسی فرد کو فالو اپ کرنا ہو یا ڈرائنگز آئیں تو گفتگو آسانی سے آپ کی ٹیم کو سونپ دیتا ہے۔",
    aiEnd: "ابھی دستیاب نہیں؛ یہ آپ کی ویب سائٹ میں اپ گریڈ کے طور پر شامل کیا جائے گا۔",
  });
})();

const id = (() => {
  const t: Terms = { c: "Konsol Manajemen", s: "Dukungan Cerdas AI", br: "Brosur perusahaan", vid: "Video presentasi", tpl: "Templat kustom" };
  return make(t, {
    feedLead: "Arah tata letak yang bisa dipilih, bukan batasan industri. Tata letak apa pun disesuaikan dengan bisnis dan produk Anda yang sebenarnya.",
    gTitle: "Situs web yang terus tumbuh seperti media sosial",
    gLead: `Bukan halaman statis yang berhenti setelah peluncuran. Terbitkan dari ${t.c} dan situs Anda terus menambah konten baru yang dapat ditemukan pembeli dan mesin pencari.`,
    gC1b: "Terbitkan sendiri pembaruan berisi teks, gambar, dan video seperti umpan media sosial. Setiap kiriman menambah konten baru ke situs Anda.",
    gC2b: "Menjawab pembeli siang dan malam dalam bahasa mereka, berdasarkan data produk dan perusahaan yang Anda konfirmasi, lalu meneruskan pertanyaan nyata ke tim Anda. Belum dibuka; akan ditambahkan ke situs Anda sebagai peningkatan.",
    gC3t: "Dibuat untuk pembeli industri", gC3b: "Halaman mengikuti cara pembeli luar negeri menilai pemasok: proses, sertifikat, kapasitas, dan bukti, bukan templat generik.",
    gC4t: "Brosur, video, dan templat", gC4b: `${t.br}, ${t.vid}, dan ${t.tpl} mendampingi situs saat Anda membutuhkannya.`,
    gSubT: "Termasuk dalam langganan, dengan peningkatan berkelanjutan",
    gS1: `${t.c}: terbitkan sendiri teks, gambar, dan video`,
    gS2: `${t.s}, segera hadir`,
    gS3: "Fitur baru dan peningkatan teknis yang dirilis selama masa langganan, tanpa biaya pengembangan terpisah untuk setiap fitur",
    gS4: "Pembaruan, pencadangan, dan patch keamanan",
    gReqT: "Dibuat sesuai permintaan, dikonfirmasi terpisah secara tertulis",
    gR2: `${t.vid} (skrip dan storyboard disetujui lebih dulu)`, gR3: `${t.tpl} dan halaman khusus`,
    gR4: "Bahasa tambahan, serta integrasi ERP / CRM atau pembayaran",
    gNote: "Lingkup dan harga ditetapkan dalam penawaran tertulis yang Anda setujui sebelum pekerjaan dimulai.",
    swOpen: "Buka", termsT: "Cakupan, tambahan & pembayaran",
    swClose: "Tutup",
    v2Back: "Kembali ke template",
    gAiTag: "Segera hadir",
    bT: "Cara pembayaran",
    bP1: "Langganan: ditagih bulanan atau tahunan; siklus dan jumlahnya tercantum dalam penawaran tertulis Anda.",
    bP2: "Pembuatan situs dan pekerjaan sesuai permintaan: dibayar bertahap, biasanya uang muka sebelum mulai dan pelunasan saat serah terima; jadwalnya tercantum dalam penawaran tertulis.",
    bP3: "Pemakaian di atas batas yang disepakati ditagih sesuai tarif yang tercantum dalam penawaran.",
    bP4: "Hal apa pun di luar penawaran tertulis dikonfirmasi kepada Anda secara tertulis sebelum ditagih.",
    vTitle: "Video demo",
    vBody: `Satu menit untuk melihat cara Anda menerbitkan dan mengelola situs lewat ${t.c}.`,
    vSoon: "Video panduan segera hadir",
    aiNav: "Situs pintar",
    smUpT: "Posting kapan saja, situs memperbarui diri",
    smUpB: "Bagikan foto pengiriman, proyek selesai, atau sertifikat baru dari ponsel Anda. Muncul di bagian Pembaruan situs (atau Berita, jika Anda suka) dan terus mendatangkan pengunjung baru dari pencarian luar negeri.",
    smAiT: "Dukungan pintar AI di pojok kanan bawah",
    smAiB: "Menjawab pertanyaan pembeli tentang spesifikasi, waktu pengiriman, dan sertifikat sepanjang waktu. Saat perlu tindak lanjut orang atau ada gambar teknis masuk, percakapan dialihkan mulus ke tim Anda.",
    aiEnd: "Belum dibuka; akan ditambahkan ke situs Anda sebagai peningkatan.",
  });
})();

const vi = (() => {
  const t: Terms = { c: "Bảng điều khiển quản lý", s: "Hỗ trợ thông minh AI", br: "Brochure công ty", vid: "Video giới thiệu", tpl: "Mẫu giao diện tùy chỉnh" };
  return make(t, {
    feedLead: "Các hướng bố cục để lựa chọn, không giới hạn theo ngành. Bố cục nào cũng được điều chỉnh theo hoạt động kinh doanh và sản phẩm thực tế của bạn.",
    gTitle: "Website tiếp tục phát triển như mạng xã hội",
    gLead: `Không phải trang tĩnh dừng lại sau khi ra mắt. Đăng bài từ ${t.c}, website của bạn liên tục có thêm nội dung mới để người mua và công cụ tìm kiếm tìm thấy.`,
    gC1b: "Tự đăng cập nhật gồm văn bản, hình ảnh và video như một bảng tin mạng xã hội. Mỗi bài đăng thêm nội dung mới cho website.",
    gC2b: "Trả lời người mua cả ngày lẫn đêm, bằng ngôn ngữ của họ, dựa trên thông tin sản phẩm và công ty bạn đã xác nhận, và chuyển yêu cầu thực sự cho đội ngũ của bạn. Chưa mở; sẽ được thêm vào website của bạn dưới dạng nâng cấp.",
    gC3t: "Dành cho người mua công nghiệp", gC3b: "Các trang theo cách người mua nước ngoài đánh giá nhà cung cấp: quy trình, chứng nhận, năng lực và bằng chứng, không phải mẫu chung chung.",
    gC4t: "Brochure, video và mẫu giao diện", gC4b: `${t.br}, ${t.vid} và ${t.tpl} đi cùng website khi bạn cần.`,
    gSubT: "Bao gồm trong gói đăng ký, kèm nâng cấp liên tục",
    gS1: `${t.c}: tự đăng văn bản, hình ảnh và video`,
    gS2: `${t.s}, sắp ra mắt`,
    gS3: "Tính năng mới và nâng cấp kỹ thuật phát hành trong thời hạn đăng ký, không tính phí phát triển riêng cho từng tính năng",
    gS4: "Cập nhật, sao lưu và bản vá bảo mật",
    gReqT: "Thực hiện theo yêu cầu, xác nhận riêng bằng văn bản",
    gR2: `${t.vid} (duyệt kịch bản và storyboard trước)`, gR3: `${t.tpl} và trang riêng`,
    gR4: "Ngôn ngữ bổ sung, tích hợp ERP / CRM hoặc thanh toán",
    gNote: "Phạm vi và giá được chốt trong báo giá bằng văn bản mà bạn duyệt trước khi bắt đầu bất kỳ công việc nào.",
    swOpen: "Mở", termsT: "Phạm vi, hạng mục thêm & thanh toán",
    swClose: "Đóng",
    v2Back: "Quay lại mẫu giao diện",
    gAiTag: "Sắp ra mắt",
    bT: "Cách thanh toán",
    bP1: "Gói đăng ký: tính phí theo tháng hoặc theo năm; chu kỳ và số tiền được nêu trong báo giá bằng văn bản.",
    bP2: "Xây dựng website và hạng mục theo yêu cầu: thanh toán theo giai đoạn, thường là đặt cọc trước khi bắt đầu và thanh toán phần còn lại khi bàn giao; lịch thanh toán nêu trong báo giá bằng văn bản.",
    bP3: "Mức sử dụng vượt hạn mức đã thỏa thuận được tính theo đơn giá nêu trong báo giá.",
    bP4: "Mọi nội dung nằm ngoài báo giá bằng văn bản sẽ được xác nhận với bạn bằng văn bản trước khi tính phí.",
    vTitle: "Video demo",
    vBody: `Một phút để xem bạn đăng bài và quản lý website bằng ${t.c} như thế nào.`,
    vSoon: "Video giới thiệu sắp ra mắt",
    aiNav: "Web smart",
    smUpT: "Đăng bất cứ lúc nào, website tự cập nhật",
    smUpB: "Gửi ảnh giao hàng, dự án hoàn thành hay chứng chỉ mới từ điện thoại. Nội dung hiện ngay ở mục Cập nhật của website (hoặc Tin tức nếu bạn thích) và liên tục mang về lượt truy cập mới từ tìm kiếm nước ngoài.",
    smAiT: "Hỗ trợ thông minh bằng AI ở góc dưới bên phải",
    smAiB: "Trả lời người mua về thông số, thời gian giao và chứng chỉ suốt ngày đêm. Khi cần người theo dõi hoặc có bản vẽ gửi đến, cuộc trò chuyện được chuyển mượt mà cho đội ngũ của bạn.",
    aiEnd: "Chưa mở; sẽ được thêm vào website của bạn dưới dạng nâng cấp.",
  });
})();

const GROWTH: Record<LocaleCode, GrowthDict> = { en, es, zh, ar, fa, ru, th, pt, fr, tr, ur, id, vi };

export const GROWTH_LOCALES = Object.keys(GROWTH) as LocaleCode[];

export function getGrowth(code: LocaleCode): GrowthDict {
  return GROWTH[code] ?? GROWTH.en;
}
