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
  vTitle: string; vBody: string; vSoon: string;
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
    gC2b: "Answers buyers' routine questions from material you approve and passes real enquiries to your team.",
    gC3t: "Built for industrial buyers", gC3b: "Pages follow how overseas buyers evaluate suppliers: process, certificates, capacity and proof. Not a generic template.",
    gC4t: "Brochures, videos, templates", gC4b: `${t.br}, ${t.vid} and ${t.tpl} work alongside the site when you need them.`,
    gSubT: "Included in the subscription, with continuing upgrades",
    gS1: `${t.c}: post text, images and videos yourself`,
    gS2: `${t.s}: answers routine buyer questions from material you approve`,
    gS3: "New features and technical upgrades released during the term, with no separate development fee per feature",
    gS4: "Updates, backups and security patches",
    gReqT: "Made on request, confirmed separately in writing",
    gR2: `${t.vid} (script and storyboard approved first)`, gR3: `${t.tpl} and bespoke pages`,
    gR4: "Extra languages, ERP / CRM or payment integrations, and AI usage beyond the agreed allowance",
    gNote: "Scope and price are fixed in the written quote you approve before any work starts.",
    vTitle: "Demo walkthrough video",
    vBody: `A short walkthrough of the ${t.c} and ${t.s} will appear here.`,
    vSoon: "Video coming soon",
  });
})();

const es = (() => {
  const t: Terms = { c: "Consola de gestión", s: "Atención inteligente con IA", br: "Folletos corporativos", vid: "Videos de presentación", tpl: "Plantillas a medida" };
  return make(t, {
    feedLead: "Direcciones de diseño para elegir, no límites de sector. Cualquier diseño se adapta a su negocio y a sus productos reales.",
    gTitle: "Un sitio web que sigue creciendo, como una red social",
    gLead: `No es una página estática que se detiene al lanzarse. Publique desde la ${t.c} y su sitio sigue sumando contenido nuevo que compradores y buscadores pueden encontrar.`,
    gC1b: "Publique usted mismo novedades con texto, imágenes y videos, como en un feed social. Cada publicación añade contenido nuevo a su sitio.",
    gC2b: "Responde las preguntas habituales de los compradores con material que usted aprueba y pasa las consultas reales a su equipo.",
    gC3t: "Pensado para compradores industriales", gC3b: "Las páginas siguen la forma en que los compradores internacionales evalúan a los proveedores: proceso, certificados, capacidad y pruebas, no una plantilla genérica.",
    gC4t: "Folletos, videos y plantillas", gC4b: `${t.br}, ${t.vid} y ${t.tpl} acompañan al sitio cuando los necesite.`,
    gSubT: "Incluido en la suscripción, con mejoras continuas",
    gS1: `${t.c}: publique usted mismo textos, imágenes y videos`,
    gS2: `${t.s}: responde preguntas habituales con material que usted aprueba`,
    gS3: "Nuevas funciones y mejoras técnicas lanzadas durante la vigencia, sin cargo de desarrollo aparte por cada función",
    gS4: "Actualizaciones, copias de seguridad y parches de seguridad",
    gReqT: "A pedido, confirmado por escrito aparte",
    gR2: `${t.vid} (guion y storyboard aprobados antes)`, gR3: `${t.tpl} y páginas a medida`,
    gR4: "Idiomas adicionales, integraciones ERP / CRM o de pago, y uso de IA por encima de lo acordado",
    gNote: "El alcance y el precio se fijan en la cotización escrita que usted aprueba antes de empezar.",
    vTitle: "Video de demostración",
    vBody: `Aquí se mostrará un breve recorrido por la ${t.c} y la atención inteligente con IA.`,
    vSoon: "Video próximamente",
  });
})();

const zh = (() => {
  const t: Terms = { c: "管理终端", s: "AI 智能客服", br: "企业宣传册", vid: "展示视频", tpl: "定制模板" };
  return make(t, {
    feedLead: "这些是可选的版式方向，不是行业限制。任何版式都会按您的实际业务和产品定制。",
    gTitle: "让企业网站像社交媒体一样持续生长",
    gLead: `不是上线后就停住的静态页面。在${t.c}自助发布，网站会持续增加新内容，供买家和搜索引擎发现。`,
    gC1b: "自助发布图文动态和视频，像社交媒体一样更新。每一条都为网站增加新内容。",
    gC2b: "依据您确认过的资料，回答买家的常见问题，并把真实询盘转给您的团队。",
    gC3t: "懂工业与海外买家", gC3b: "页面按海外买家评估供应商的方式来写：工艺、证书、产能与证明，而不是通用模板。",
    gC4t: "宣传册、视频、定制模板", gC4b: `${t.br}、${t.vid}和${t.tpl}，可在需要时与网站配合制作。`,
    gSubT: "订阅包含，并持续升级",
    gS1: `${t.c}：自助发布图文动态和视频`,
    gS2: `${t.s}：依据您确认的资料回答买家常见问题`,
    gS3: "订阅期间发布的新功能与技术升级，无需按单项功能另付开发费",
    gS4: "更新、备份与安全补丁",
    gReqT: "按需制作，另行书面确认",
    gR2: `${t.vid}（先确认脚本与分镜）`, gR3: `${t.tpl}与专属页面`,
    gR4: "增加语言、ERP / CRM 或支付对接，以及超出约定额度的 AI 使用量",
    gNote: "范围与价格以您开工前确认的书面报价为准。",
    vTitle: "演示视频",
    vBody: `这里将放置${t.c}和${t.s}的简短操作演示。`,
    vSoon: "视频即将上线",
  });
})();

const ar = (() => {
  const t: Terms = { c: "لوحة الإدارة", s: "الدعم الذكي بالذكاء الاصطناعي", br: "كتيبات الشركة", vid: "فيديوهات العرض", tpl: "قوالب مخصصة" };
  return make(t, {
    feedLead: "اتجاهات تصميم يمكن الاختيار منها، وليست حدودًا لقطاع معيّن. يُكيَّف أي تصميم مع نشاطك ومنتجاتك الفعلية.",
    gTitle: "موقع يواصل النمو كما تنمو وسائل التواصل الاجتماعي",
    gLead: `ليس صفحة ثابتة تتوقف عند الإطلاق. انشر من ${t.c} ليواصل موقعك إضافة محتوى جديد يجده المشترون ومحركات البحث.`,
    gC1b: "انشر بنفسك تحديثات نصية ومصوّرة وفيديوهات، كما في وسائل التواصل. كل منشور يضيف محتوى جديدًا إلى موقعك.",
    gC2b: "يجيب عن أسئلة المشترين المتكررة اعتمادًا على مواد توافق عليها، ويحوّل الاستفسارات الجادة إلى فريقك.",
    gC3t: "مصمم للمشترين الصناعيين", gC3b: "تتبع الصفحات طريقة تقييم المشترين الدوليين للموردين: العمليات والشهادات والطاقة الإنتاجية والإثباتات، وليس قالبًا عامًا.",
    gC4t: "الكتيبات والفيديوهات والقوالب", gC4b: `${t.br} و${t.vid} و${t.tpl} تعمل مع الموقع عند الحاجة.`,
    gSubT: "ضمن الاشتراك مع تطوير مستمر",
    gS1: `${t.c}: انشر بنفسك النصوص والصور والفيديوهات`,
    gS2: `${t.s}: يجيب عن أسئلة المشترين المتكررة من مواد توافق عليها`,
    gS3: "ميزات جديدة وترقيات تقنية تصدر خلال مدة الاشتراك دون رسوم تطوير منفصلة لكل ميزة",
    gS4: "التحديثات والنسخ الاحتياطي والتصحيحات الأمنية",
    gReqT: "تُنفَّذ عند الطلب وتُؤكَّد كتابةً على حدة",
    gR2: `${t.vid} (يُعتمد النص واللوحة التصويرية أولًا)`, gR3: `${t.tpl} وصفحات مخصصة`,
    gR4: "لغات إضافية، وربط ERP / CRM أو المدفوعات، واستخدام الذكاء الاصطناعي فوق الحد المتفق عليه",
    gNote: "يُحدَّد النطاق والسعر في عرض السعر المكتوب الذي توافق عليه قبل بدء أي عمل.",
    vTitle: "فيديو العرض التوضيحي",
    vBody: `سيُعرض هنا فيديو قصير يوضّح ${t.c} و${t.s}.`,
    vSoon: "الفيديو قريبًا",
  });
})();

const fa = (() => {
  const t: Terms = { c: "کنسول مدیریت", s: "پشتیبانی هوشمند با هوش مصنوعی", br: "بروشورهای شرکتی", vid: "ویدیوهای معرفی", tpl: "قالب‌های سفارشی" };
  return make(t, {
    feedLead: "جهت‌های چیدمان قابل انتخاب، نه محدودیت صنعت. هر چیدمان با کسب‌وکار و محصولات واقعی شما تطبیق داده می‌شود.",
    gTitle: "وب‌سایتی که مثل شبکه اجتماعی پیوسته رشد می‌کند",
    gLead: `صفحه‌ای ثابت که با راه‌اندازی متوقف شود نیست. از ${t.c} منتشر کنید تا سایت شما مدام محتوای تازه‌ای اضافه کند که خریداران و موتورهای جستجو بیابند.`,
    gC1b: "خودتان به‌روزرسانی‌های متنی و تصویری و ویدیو منتشر کنید، مثل یک فید اجتماعی. هر مطلب محتوای تازه‌ای به سایت اضافه می‌کند.",
    gC2b: "با مطالبی که شما تأیید کرده‌اید به پرسش‌های رایج خریداران پاسخ می‌دهد و درخواست‌های واقعی را به تیم شما می‌سپارد.",
    gC3t: "ساخته‌شده برای خریداران صنعتی", gC3b: "صفحه‌ها از روش ارزیابی تأمین‌کنندگان توسط خریداران خارجی پیروی می‌کنند: فرایند، گواهی‌ها، ظرفیت و مدارک، نه یک قالب عمومی.",
    gC4t: "بروشور، ویدیو و قالب", gC4b: `${t.br}، ${t.vid} و ${t.tpl} در صورت نیاز در کنار سایت تهیه می‌شود.`,
    gSubT: "شامل اشتراک، با ارتقای مستمر",
    gS1: `${t.c}: انتشار خودتان متن، تصویر و ویدیو`,
    gS2: `${t.s}: پاسخ به پرسش‌های رایج خریداران از روی مطالب تأییدشده شما`,
    gS3: "قابلیت‌ها و ارتقاهای فنی جدیدِ منتشرشده در طول اشتراک، بدون هزینه توسعه جداگانه برای هر قابلیت",
    gS4: "به‌روزرسانی، پشتیبان‌گیری و وصله‌های امنیتی",
    gReqT: "بنا به درخواست، با تأیید کتبی جداگانه",
    gR2: `${t.vid} (ابتدا متن و استوری‌بورد تأیید می‌شود)`, gR3: `${t.tpl} و صفحه‌های اختصاصی`,
    gR4: "زبان‌های اضافی، اتصال ERP / CRM یا پرداخت، و مصرف هوش مصنوعی بیش از سقف توافق‌شده",
    gNote: "دامنه و قیمت در پیشنهاد قیمت کتبی‌ای مشخص می‌شود که پیش از شروع هر کار تأیید می‌کنید.",
    vTitle: "ویدیوی معرفی و نمایش",
    vBody: `در اینجا یک نمایش کوتاه از ${t.c} و ${t.s} قرار می‌گیرد.`,
    vSoon: "ویدیو به‌زودی",
  });
})();

const ru = (() => {
  const t: Terms = { c: "Консоль управления", s: "Умная поддержка на базе ИИ", br: "Корпоративные брошюры", vid: "Презентационные видео", tpl: "Индивидуальные шаблоны" };
  return make(t, {
    feedLead: "Варианты макета на выбор, а не ограничение по отрасли. Любой макет адаптируется под ваш реальный бизнес и продукцию.",
    gTitle: "Сайт, который растёт, как соцсеть",
    gLead: `Это не статичная страница, на которой всё заканчивается после запуска. Публикуйте из консоли управления, и на сайте будет появляться свежий контент, который находят покупатели и поисковики.`,
    gC1b: "Самостоятельно публикуйте новости с текстом, фото и видео, как в ленте соцсети. Каждая публикация добавляет на сайт свежий контент.",
    gC2b: "Отвечает на типовые вопросы покупателей по материалам, которые вы утвердили, и передаёт реальные запросы вашей команде.",
    gC3t: "Для промышленных покупателей", gC3b: "Страницы построены по логике, с которой зарубежные покупатели оценивают поставщиков: процесс, сертификаты, мощности и подтверждения, а не типовой шаблон.",
    gC4t: "Брошюры, видео, шаблоны", gC4b: `${t.br}, ${t.vid} и ${t.tpl} делаются вместе с сайтом, когда они нужны.`,
    gSubT: "Входит в подписку, с постоянными обновлениями",
    gS1: `${t.c}: самостоятельная публикация текстов, фото и видео`,
    gS2: `${t.s}: ответы на типовые вопросы покупателей по утверждённым вами материалам`,
    gS3: "Новые функции и технические обновления, выпущенные в течение срока подписки, без отдельной платы за разработку каждой функции",
    gS4: "Обновления, резервные копии и патчи безопасности",
    gReqT: "Выполняется по запросу, согласуется отдельно письменно",
    gR2: `${t.vid} (сначала утверждаются сценарий и раскадровка)`, gR3: `${t.tpl} и индивидуальные страницы`,
    gR4: "Дополнительные языки, интеграции с ERP / CRM или платёжными системами и использование ИИ сверх согласованного лимита",
    gNote: "Объём работ и цена фиксируются в письменном предложении, которое вы утверждаете до начала работы.",
    vTitle: "Демонстрационное видео",
    vBody: `Здесь появится короткий обзор: консоль управления и умная поддержка на базе ИИ.`,
    vSoon: "Видео скоро появится",
  });
})();

const th = (() => {
  const t: Terms = { c: "คอนโซลจัดการ", s: "ฝ่ายสนับสนุนอัจฉริยะด้วย AI", br: "โบรชัวร์บริษัท", vid: "วิดีโอนำเสนอ", tpl: "เทมเพลตแบบกำหนดเอง" };
  return make(t, {
    feedLead: "ทิศทางเลย์เอาต์ให้เลือก ไม่ได้จำกัดเฉพาะอุตสาหกรรมใดอุตสาหกรรมหนึ่ง เลย์เอาต์ใดก็ปรับให้เข้ากับธุรกิจและสินค้าจริงของคุณได้",
    gTitle: "เว็บไซต์ที่เติบโตต่อเนื่องเหมือนโซเชียลมีเดีย",
    gLead: `ไม่ใช่หน้าเว็บนิ่งที่หยุดเมื่อเปิดตัว เผยแพร่จาก${t.c} แล้วเว็บไซต์จะมีเนื้อหาใหม่เพิ่มขึ้นเรื่อย ๆ ให้ผู้ซื้อและเสิร์ชเอนจินค้นพบ`,
    gC1b: "โพสต์ข้อความ รูปภาพ และวิดีโอด้วยตัวเองเหมือนฟีดโซเชียล ทุกโพสต์เพิ่มเนื้อหาใหม่ให้เว็บไซต์",
    gC2b: "ตอบคำถามที่ผู้ซื้อถามบ่อยจากข้อมูลที่คุณอนุมัติ และส่งต่อคำถามจริงให้ทีมของคุณ",
    gC3t: "ออกแบบเพื่อผู้ซื้ออุตสาหกรรม", gC3b: "หน้าเว็บเรียงตามวิธีที่ผู้ซื้อต่างประเทศประเมินซัพพลายเออร์ ได้แก่ กระบวนการ ใบรับรอง กำลังการผลิต และหลักฐาน ไม่ใช่เทมเพลตทั่วไป",
    gC4t: "โบรชัวร์ วิดีโอ เทมเพลต", gC4b: `${t.br} ${t.vid} และ${t.tpl} จัดทำควบคู่กับเว็บไซต์เมื่อคุณต้องการ`,
    gSubT: "รวมอยู่ในการสมัครใช้งาน พร้อมอัปเกรดต่อเนื่อง",
    gS1: `${t.c}: โพสต์ข้อความ รูปภาพ และวิดีโอด้วยตัวเอง`,
    gS2: `${t.s}: ตอบคำถามที่ผู้ซื้อถามบ่อยจากข้อมูลที่คุณอนุมัติ`,
    gS3: "ฟีเจอร์ใหม่และการอัปเกรดทางเทคนิคที่ออกในช่วงสมัครใช้งาน โดยไม่มีค่าพัฒนาแยกรายฟีเจอร์",
    gS4: "การอัปเดต การสำรองข้อมูล และแพตช์ความปลอดภัย",
    gReqT: "จัดทำตามคำขอ และยืนยันเป็นลายลักษณ์อักษรแยกต่างหาก",
    gR2: `${t.vid} (อนุมัติสคริปต์และสตอรีบอร์ดก่อน)`, gR3: `${t.tpl} และหน้าเว็บเฉพาะ`,
    gR4: "ภาษาเพิ่มเติม การเชื่อมต่อ ERP / CRM หรือระบบชำระเงิน และการใช้ AI เกินปริมาณที่ตกลงกัน",
    gNote: "ขอบเขตและราคากำหนดในใบเสนอราคาที่คุณอนุมัติเป็นลายลักษณ์อักษรก่อนเริ่มงานทุกครั้ง",
    vTitle: "วิดีโอสาธิต",
    vBody: `ที่นี่จะแสดงวิดีโอสั้น ๆ แนะนำ${t.c}และ${t.s}`,
    vSoon: "วิดีโอเร็ว ๆ นี้",
  });
})();

const pt = (() => {
  const t: Terms = { c: "Painel de gestão", s: "Atendimento inteligente com IA", br: "Brochuras da empresa", vid: "Vídeos de apresentação", tpl: "Modelos personalizados" };
  return make(t, {
    feedLead: "Direções de layout à escolha, não limites de setor. Qualquer layout é adaptado ao seu negócio e aos seus produtos reais.",
    gTitle: "Um site que continua a crescer, como uma rede social",
    gLead: `Não é uma página estática que para no lançamento. Publique a partir do ${t.c} e o seu site continua a receber conteúdo novo para compradores e motores de busca encontrarem.`,
    gC1b: "Publique atualizações com texto, imagens e vídeos por conta própria, como num feed social. Cada publicação acrescenta conteúdo novo ao seu site.",
    gC2b: "Responde às perguntas habituais dos compradores com material que aprova e encaminha as consultas reais à sua equipa.",
    gC3t: "Pensado para compradores industriais", gC3b: "As páginas seguem a forma como os compradores internacionais avaliam fornecedores: processo, certificados, capacidade e provas, e não um modelo genérico.",
    gC4t: "Brochuras, vídeos e modelos", gC4b: `${t.br}, ${t.vid} e ${t.tpl} acompanham o site quando precisar.`,
    gSubT: "Incluído na subscrição, com melhorias contínuas",
    gS1: `${t.c}: publique textos, imagens e vídeos por conta própria`,
    gS2: `${t.s}: responde a perguntas habituais com material que aprova`,
    gS3: "Novas funcionalidades e melhorias técnicas lançadas durante a vigência, sem custo de desenvolvimento separado por funcionalidade",
    gS4: "Atualizações, cópias de segurança e correções de segurança",
    gReqT: "Por encomenda, confirmado separadamente por escrito",
    gR2: `${t.vid} (guião e storyboard aprovados primeiro)`, gR3: `${t.tpl} e páginas à medida`,
    gR4: "Idiomas adicionais, integrações ERP / CRM ou de pagamento e utilização de IA acima do acordado",
    gNote: "O âmbito e o preço ficam definidos no orçamento escrito que aprova antes de qualquer trabalho começar.",
    vTitle: "Vídeo de demonstração",
    vBody: `Aqui será apresentado um breve percurso pelo ${t.c} e pelo atendimento inteligente com IA.`,
    vSoon: "Vídeo brevemente",
  });
})();

const fr = (() => {
  const t: Terms = { c: "Console de gestion", s: "Assistance intelligente par IA", br: "Brochures d'entreprise", vid: "Vidéos de présentation", tpl: "Modèles sur mesure" };
  return make(t, {
    feedLead: "Des directions de mise en page au choix, pas des limites sectorielles. Toute mise en page s'adapte à votre activité et à vos produits réels.",
    gTitle: "Un site qui continue de grandir, comme un réseau social",
    gLead: `Pas une page statique qui s'arrête au lancement. Publiez depuis la ${t.c} et votre site continue d'ajouter du contenu frais que les acheteurs et les moteurs de recherche peuvent trouver.`,
    gC1b: "Publiez vous-même des actualités avec texte, images et vidéos, comme dans un fil social. Chaque publication ajoute du contenu frais à votre site.",
    gC2b: "Répond aux questions courantes des acheteurs à partir de documents que vous approuvez et transmet les vraies demandes à votre équipe.",
    gC3t: "Pensé pour les acheteurs industriels", gC3b: "Les pages suivent la façon dont les acheteurs internationaux évaluent les fournisseurs : procédé, certificats, capacité et preuves, pas un modèle générique.",
    gC4t: "Brochures, vidéos et modèles", gC4b: `${t.br}, ${t.vid} et ${t.tpl} accompagnent le site quand vous en avez besoin.`,
    gSubT: "Inclus dans l'abonnement, avec évolutions continues",
    gS1: `${t.c} : publiez vous-même textes, images et vidéos`,
    gS2: `${t.s} : répond aux questions courantes à partir de documents que vous approuvez`,
    gS3: "Nouvelles fonctions et évolutions techniques publiées pendant la durée de l'abonnement, sans frais de développement distincts par fonction",
    gS4: "Mises à jour, sauvegardes et correctifs de sécurité",
    gReqT: "Réalisé sur demande, confirmé séparément par écrit",
    gR2: `${t.vid} (scénario et storyboard validés d'abord)`, gR3: `${t.tpl} et pages sur mesure`,
    gR4: "Langues supplémentaires, intégrations ERP / CRM ou paiement, et usage de l'IA au-delà du volume convenu",
    gNote: "Le périmètre et le prix sont fixés dans le devis écrit que vous approuvez avant le début de tout travail.",
    vTitle: "Vidéo de démonstration",
    vBody: `Une courte présentation de la ${t.c} et de l'assistance intelligente par IA apparaîtra ici.`,
    vSoon: "Vidéo bientôt disponible",
  });
})();

const tr = (() => {
  const t: Terms = { c: "Yönetim Konsolu", s: "Yapay Zekâ Akıllı Destek", br: "Kurumsal broşürler", vid: "Tanıtım videoları", tpl: "Özel şablonlar" };
  return make(t, {
    feedLead: "Seçebileceğiniz yerleşim yönleri; sektör sınırı değil. Her yerleşim, gerçek işinize ve ürünlerinize göre uyarlanır.",
    gTitle: "Sosyal medya gibi sürekli büyüyen bir web sitesi",
    gLead: `Yayına girdiği anda duran durağan bir sayfa değil. ${t.c}'ndan yayınlayın; siteniz alıcıların ve arama motorlarının bulabileceği yeni içerikle büyümeye devam etsin.`,
    gC1b: "Yazı, görsel ve videolu güncellemeleri sosyal medya akışı gibi kendiniz yayınlayın. Her paylaşım sitenize yeni içerik ekler.",
    gC2b: "Onayladığınız materyallerden alıcıların sık sorulan sorularını yanıtlar, gerçek talepleri ekibinize iletir.",
    gC3t: "Sanayi alıcıları için tasarlandı", gC3b: "Sayfalar, yurt dışı alıcıların tedarikçileri değerlendirme biçimini izler: süreç, sertifikalar, kapasite ve kanıtlar; genel bir şablon değil.",
    gC4t: "Broşür, video ve şablon", gC4b: `${t.br}, ${t.vid} ve ${t.tpl}, ihtiyaç duyduğunuzda siteyle birlikte hazırlanır.`,
    gSubT: "Aboneliğe dahil, sürekli yükseltmelerle",
    gS1: `${t.c}: yazı, görsel ve videoları kendiniz yayınlayın`,
    gS2: `${t.s}: onayladığınız materyallerden sık sorulan soruları yanıtlar`,
    gS3: "Abonelik süresince yayınlanan yeni özellikler ve teknik yükseltmeler, özellik başına ayrı geliştirme ücreti olmadan",
    gS4: "Güncellemeler, yedekler ve güvenlik yamaları",
    gReqT: "Talep üzerine hazırlanır, ayrıca yazılı olarak onaylanır",
    gR2: `${t.vid} (önce senaryo ve storyboard onaylanır)`, gR3: `${t.tpl} ve size özel sayfalar`,
    gR4: "Ek diller, ERP / CRM veya ödeme entegrasyonları ve kararlaştırılan kotayı aşan yapay zekâ kullanımı",
    gNote: "Kapsam ve fiyat, iş başlamadan önce onayladığınız yazılı teklifte belirlenir.",
    vTitle: "Tanıtım videosu",
    vBody: `Burada ${t.c} ve ${t.s} için kısa bir gösterim yer alacak.`,
    vSoon: "Video yakında",
  });
})();

const ur = (() => {
  const t: Terms = { c: "مینجمنٹ کنسول", s: "اے آئی اسمارٹ سپورٹ", br: "کمپنی بروشرز", vid: "تعارفی ویڈیوز", tpl: "حسبِ ضرورت ٹیمپلیٹس" };
  return make(t, {
    feedLead: "منتخب کیے جانے والے لے آؤٹ کی سمتیں، کسی صنعت کی حد نہیں۔ ہر لے آؤٹ آپ کے اصل کاروبار اور مصنوعات کے مطابق ڈھالا جاتا ہے۔",
    gTitle: "ایسی ویب سائٹ جو سوشل میڈیا کی طرح مسلسل بڑھتی رہے",
    gLead: `یہ ایسا جامد صفحہ نہیں جو لانچ پر رک جائے۔ ${t.c} سے شائع کریں اور آپ کی سائٹ پر نیا مواد بڑھتا رہے گا جسے خریدار اور سرچ انجن تلاش کر سکیں۔`,
    gC1b: "متن، تصاویر اور ویڈیوز پر مبنی اپ ڈیٹس خود شائع کریں، بالکل سوشل فیڈ کی طرح۔ ہر پوسٹ آپ کی سائٹ میں نیا مواد شامل کرتی ہے۔",
    gC2b: "آپ کے منظور شدہ مواد کی بنیاد پر خریداروں کے عام سوالات کے جواب دیتا ہے اور حقیقی استفسارات آپ کی ٹیم کو بھیج دیتا ہے۔",
    gC3t: "صنعتی خریداروں کے لیے بنایا گیا", gC3b: "صفحات اس طریقے کے مطابق بنتے ہیں جس سے بیرونِ ملک کے خریدار سپلائرز کو جانچتے ہیں: عمل، سرٹیفکیٹ، گنجائش اور ثبوت، نہ کہ عام ٹیمپلیٹ۔",
    gC4t: "بروشر، ویڈیو اور ٹیمپلیٹ", gC4b: `${t.br}، ${t.vid} اور ${t.tpl} ضرورت پڑنے پر سائٹ کے ساتھ تیار کیے جاتے ہیں۔`,
    gSubT: "سبسکرپشن میں شامل، مسلسل بہتری کے ساتھ",
    gS1: `${t.c}: متن، تصاویر اور ویڈیوز خود شائع کریں`,
    gS2: `${t.s}: آپ کے منظور شدہ مواد سے خریداروں کے عام سوالات کا جواب`,
    gS3: "سبسکرپشن کی مدت میں جاری ہونے والی نئی خصوصیات اور تکنیکی اپ گریڈ، ہر خصوصیت کے لیے الگ ڈیولپمنٹ فیس کے بغیر",
    gS4: "اپ ڈیٹس، بیک اپ اور سیکیورٹی پیچ",
    gReqT: "درخواست پر تیار کیا جاتا ہے، الگ سے تحریری طور پر تصدیق شدہ",
    gR2: `${t.vid} (پہلے اسکرپٹ اور اسٹوری بورڈ منظور کیا جاتا ہے)`, gR3: `${t.tpl} اور مخصوص صفحات`,
    gR4: "اضافی زبانیں، ERP / CRM یا ادائیگی کے انضمام، اور طے شدہ حد سے زیادہ اے آئی کا استعمال",
    gNote: "دائرہ کار اور قیمت اس تحریری کوٹیشن میں طے ہوتی ہے جسے آپ کام شروع ہونے سے پہلے منظور کرتے ہیں۔",
    vTitle: "ڈیمو ویڈیو",
    vBody: `یہاں ${t.c} اور ${t.s} کا مختصر مظاہرہ دکھایا جائے گا۔`,
    vSoon: "ویڈیو جلد آ رہی ہے",
  });
})();

const id = (() => {
  const t: Terms = { c: "Konsol Manajemen", s: "Dukungan Cerdas AI", br: "Brosur perusahaan", vid: "Video presentasi", tpl: "Templat kustom" };
  return make(t, {
    feedLead: "Arah tata letak yang bisa dipilih, bukan batasan industri. Tata letak apa pun disesuaikan dengan bisnis dan produk Anda yang sebenarnya.",
    gTitle: "Situs web yang terus tumbuh seperti media sosial",
    gLead: `Bukan halaman statis yang berhenti setelah peluncuran. Terbitkan dari ${t.c} dan situs Anda terus menambah konten baru yang dapat ditemukan pembeli dan mesin pencari.`,
    gC1b: "Terbitkan sendiri pembaruan berisi teks, gambar, dan video seperti umpan media sosial. Setiap kiriman menambah konten baru ke situs Anda.",
    gC2b: "Menjawab pertanyaan umum pembeli dari materi yang Anda setujui dan meneruskan pertanyaan nyata ke tim Anda.",
    gC3t: "Dibuat untuk pembeli industri", gC3b: "Halaman mengikuti cara pembeli luar negeri menilai pemasok: proses, sertifikat, kapasitas, dan bukti, bukan templat generik.",
    gC4t: "Brosur, video, dan templat", gC4b: `${t.br}, ${t.vid}, dan ${t.tpl} mendampingi situs saat Anda membutuhkannya.`,
    gSubT: "Termasuk dalam langganan, dengan peningkatan berkelanjutan",
    gS1: `${t.c}: terbitkan sendiri teks, gambar, dan video`,
    gS2: `${t.s}: menjawab pertanyaan umum dari materi yang Anda setujui`,
    gS3: "Fitur baru dan peningkatan teknis yang dirilis selama masa langganan, tanpa biaya pengembangan terpisah untuk setiap fitur",
    gS4: "Pembaruan, pencadangan, dan patch keamanan",
    gReqT: "Dibuat sesuai permintaan, dikonfirmasi terpisah secara tertulis",
    gR2: `${t.vid} (skrip dan storyboard disetujui lebih dulu)`, gR3: `${t.tpl} dan halaman khusus`,
    gR4: "Bahasa tambahan, integrasi ERP / CRM atau pembayaran, dan penggunaan AI di atas kuota yang disepakati",
    gNote: "Lingkup dan harga ditetapkan dalam penawaran tertulis yang Anda setujui sebelum pekerjaan dimulai.",
    vTitle: "Video demo",
    vBody: `Di sini akan tampil panduan singkat ${t.c} dan ${t.s}.`,
    vSoon: "Video segera hadir",
  });
})();

const vi = (() => {
  const t: Terms = { c: "Bảng điều khiển quản lý", s: "Hỗ trợ thông minh AI", br: "Brochure công ty", vid: "Video giới thiệu", tpl: "Mẫu giao diện tùy chỉnh" };
  return make(t, {
    feedLead: "Các hướng bố cục để lựa chọn, không giới hạn theo ngành. Bố cục nào cũng được điều chỉnh theo hoạt động kinh doanh và sản phẩm thực tế của bạn.",
    gTitle: "Website tiếp tục phát triển như mạng xã hội",
    gLead: `Không phải trang tĩnh dừng lại sau khi ra mắt. Đăng bài từ ${t.c}, website của bạn liên tục có thêm nội dung mới để người mua và công cụ tìm kiếm tìm thấy.`,
    gC1b: "Tự đăng cập nhật gồm văn bản, hình ảnh và video như một bảng tin mạng xã hội. Mỗi bài đăng thêm nội dung mới cho website.",
    gC2b: "Trả lời các câu hỏi thường gặp của người mua từ tài liệu bạn đã duyệt và chuyển yêu cầu thực sự cho đội ngũ của bạn.",
    gC3t: "Dành cho người mua công nghiệp", gC3b: "Các trang theo cách người mua nước ngoài đánh giá nhà cung cấp: quy trình, chứng nhận, năng lực và bằng chứng, không phải mẫu chung chung.",
    gC4t: "Brochure, video và mẫu giao diện", gC4b: `${t.br}, ${t.vid} và ${t.tpl} đi cùng website khi bạn cần.`,
    gSubT: "Bao gồm trong gói đăng ký, kèm nâng cấp liên tục",
    gS1: `${t.c}: tự đăng văn bản, hình ảnh và video`,
    gS2: `${t.s}: trả lời câu hỏi thường gặp từ tài liệu bạn đã duyệt`,
    gS3: "Tính năng mới và nâng cấp kỹ thuật phát hành trong thời hạn đăng ký, không tính phí phát triển riêng cho từng tính năng",
    gS4: "Cập nhật, sao lưu và bản vá bảo mật",
    gReqT: "Thực hiện theo yêu cầu, xác nhận riêng bằng văn bản",
    gR2: `${t.vid} (duyệt kịch bản và storyboard trước)`, gR3: `${t.tpl} và trang riêng`,
    gR4: "Ngôn ngữ bổ sung, tích hợp ERP / CRM hoặc thanh toán, và mức dùng AI vượt hạn mức đã thỏa thuận",
    gNote: "Phạm vi và giá được chốt trong báo giá bằng văn bản mà bạn duyệt trước khi bắt đầu bất kỳ công việc nào.",
    vTitle: "Video demo",
    vBody: `Tại đây sẽ hiển thị video hướng dẫn ngắn về ${t.c} và ${t.s}.`,
    vSoon: "Video sắp ra mắt",
  });
})();

const GROWTH: Record<LocaleCode, GrowthDict> = { en, es, zh, ar, fa, ru, th, pt, fr, tr, ur, id, vi };

export const GROWTH_LOCALES = Object.keys(GROWTH) as LocaleCode[];

export function getGrowth(code: LocaleCode): GrowthDict {
  return GROWTH[code] ?? GROWTH.en;
}
