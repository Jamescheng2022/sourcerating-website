import type { LocaleCode } from "./i18n";
import type { TemplateSlug } from "./core";
import type { SiteAssistantConfig, SiteUpdateItem, SiteUpdatesConfig, SiteUpdatesSection, UpdateKind } from "./site-integrations";

// Words for the Updates section and the assistant preview on the sample pages, in all 13 languages.
// Written for the company's buyers: no product codenames, no technical terms. The item titles are the
// template's own product and service names (already translated in demo-i18n.ts), so every card reads
// in the page language.

export interface SiteChrome {
  updates: string;
  news: string;
  kinds: Record<UpdateKind, { label: string; line: string }>;
  assistant: {
    open: string; // accessible name of the corner button
    hello: string;
    preview: string;
    note: string;
    q1: string; q2: string; q3: string; // short question labels
    a1: string; a2: string; a3: string; // local, scripted replies
  };
}

function chrome(
  updates: string,
  news: string,
  kinds: [string, string][],
  a: [string, string, string, string, string, string, string, string, string, string],
): SiteChrome {
  const [ship, project, cert, expo] = kinds;
  const [open, hello, preview, note, q1, q2, q3, a1, a2, a3] = a;
  return {
    updates,
    news,
    kinds: {
      ship: { label: ship[0], line: ship[1] },
      project: { label: project[0], line: project[1] },
      cert: { label: cert[0], line: cert[1] },
      expo: { label: expo[0], line: expo[1] },
    },
    assistant: { open, hello, preview, note, q1, q2, q3, a1, a2, a3 },
  };
}

export const SITE_CHROME: Record<LocaleCode, SiteChrome> = {
  en: chrome("Updates", "News", [
    ["Shipped", "Delivery photos and packing records, posted straight from the team's phone."],
    ["Project", "A finished job with site photos, added the day it is signed off."],
    ["Certificate", "A new certificate or test report, posted with its scope and date."],
    ["Exhibition", "Booth photos and highlights from the show."],
  ], [
    "Ask the AI assistant", "Hello! Ask about specifications, lead time or certificates.", "Preview",
    "Demo preview. The live site can use your company information and hand over to your team.",
    "Specifications", "Lead time", "Certificates and test reports",
    "Specifications are listed per model. Send your requirement or drawing and the team confirms the exact figures.",
    "Lead time depends on quantity and specification. The team confirms it in your quote.",
    "Test reports and certificates come with each shipment or project, traceable to the batch. Tell us the market and we point you to the right ones.",
  ]),
  es: chrome("Novedades", "Noticias", [
    ["Envío", "Fotos de entrega y registros de embalaje, publicados desde el móvil del equipo."],
    ["Proyecto", "Una obra terminada con fotos, añadida el día de su entrega."],
    ["Certificado", "Un certificado o informe de ensayo nuevo, con su alcance y fecha."],
    ["Feria", "Fotos del stand y lo más destacado del evento."],
  ], [
    "Preguntar al asistente de IA", "¡Hola! Pregunte por especificaciones, plazos o certificados.", "Vista previa",
    "Vista previa de demostración. El sitio real puede usar los datos de su empresa y pasar la conversación a su equipo.",
    "Especificaciones", "Plazo de entrega", "Certificados e informes de ensayo",
    "Las especificaciones se indican por modelo. Envíe su requisito o plano y el equipo confirma las cifras exactas.",
    "El plazo depende de la cantidad y de la especificación. El equipo lo confirma en su cotización.",
    "Cada envío o proyecto incluye informes y certificados, trazables al lote. Indique el mercado y le señalamos los adecuados.",
  ]),
  zh: chrome("动态", "新闻", [
    ["发货", "发货实拍与装箱记录，由团队随手用手机发布。"],
    ["项目", "完工项目与现场照片，验收当天即可发布。"],
    ["证书", "新证书或检测报告，附适用范围与日期。"],
    ["展会", "展位照片与展会亮点。"],
  ], [
    "咨询 AI 智能接待", "您好！可咨询规格、交期或证书。", "演示",
    "演示预览。正式站可接入企业资料，并转接给您的团队。",
    "规格", "交期", "证书与检测报告",
    "规格按型号列明。发来您的需求或图纸，团队会确认准确数据。",
    "交期取决于数量与规格，团队会在报价中确认。",
    "每批发货或项目都附检测报告与证书，可追溯到批次。告诉我们目标市场，即可指引您所需的证书。",
  ]),
  ar: chrome("المستجدات", "الأخبار", [
    ["شحنة", "صور التسليم وسجلات التعبئة، تُنشر مباشرة من هاتف الفريق."],
    ["مشروع", "مشروع منجز مع صور الموقع، يُضاف يوم الاستلام."],
    ["شهادة", "شهادة أو تقرير اختبار جديد مع نطاقه وتاريخه."],
    ["معرض", "صور الجناح وأبرز لحظات المعرض."],
  ], [
    "اسأل المساعد الذكي", "مرحبًا! اسأل عن المواصفات أو مدة التسليم أو الشهادات.", "معاينة",
    "معاينة تجريبية. يمكن للموقع الفعلي استخدام بيانات شركتك وتحويل المحادثة إلى فريقك.",
    "المواصفات", "مدة التسليم", "الشهادات وتقارير الاختبار",
    "تُذكر المواصفات لكل طراز. أرسل متطلباتك أو مخططك ليؤكد الفريق الأرقام الدقيقة.",
    "تعتمد مدة التسليم على الكمية والمواصفات، ويؤكدها الفريق في عرض السعر.",
    "ترافق كل شحنة أو مشروع تقارير وشهادات قابلة للتتبع حتى الدفعة. أخبرنا بالسوق لنرشدك إلى المناسب منها.",
  ]),
  fa: chrome("تازه‌ها", "اخبار", [
    ["ارسال", "عکس‌های تحویل و سوابق بسته‌بندی، مستقیم از گوشی تیم منتشر می‌شود."],
    ["پروژه", "پروژهٔ تکمیل‌شده با عکس‌های محل، در روز تحویل افزوده می‌شود."],
    ["گواهی", "گواهی یا گزارش آزمون تازه، همراه با دامنه و تاریخ آن."],
    ["نمایشگاه", "عکس‌های غرفه و نکات برجستهٔ نمایشگاه."],
  ], [
    "پرسش از دستیار هوش مصنوعی", "سلام! دربارهٔ مشخصات، زمان تحویل یا گواهی‌ها بپرسید.", "پیش‌نمایش",
    "پیش‌نمایش آزمایشی. سایت اصلی می‌تواند از اطلاعات شرکت شما استفاده کند و گفت‌وگو را به تیم شما بسپارد.",
    "مشخصات", "زمان تحویل", "گواهی‌ها و گزارش‌های آزمون",
    "مشخصات برای هر مدل فهرست می‌شود. نیاز یا نقشهٔ خود را بفرستید تا تیم ارقام دقیق را تأیید کند.",
    "زمان تحویل به تعداد و مشخصات بستگی دارد و تیم آن را در پیش‌فاکتور تأیید می‌کند.",
    "هر محموله یا پروژه گزارش و گواهی قابل‌ردیابی تا سطح بچ دارد. بازار هدف را بگویید تا گواهی مناسب را راهنمایی کنیم.",
  ]),
  ru: chrome("Обновления", "Новости", [
    ["Отгрузка", "Фото отгрузки и записи об упаковке — прямо с телефона сотрудника."],
    ["Проект", "Завершённый объект с фото — в день приёмки."],
    ["Сертификат", "Новый сертификат или протокол испытаний с областью и датой."],
    ["Выставка", "Фото стенда и главное с выставки."],
  ], [
    "Спросить ИИ-ассистента", "Здравствуйте! Спросите о характеристиках, сроках или сертификатах.", "Демо",
    "Демонстрационный режим. На рабочем сайте ассистент использует данные вашей компании и передаёт диалог вашей команде.",
    "Характеристики", "Срок поставки", "Сертификаты и протоколы испытаний",
    "Характеристики указаны по моделям. Пришлите требования или чертёж — команда подтвердит точные значения.",
    "Срок зависит от количества и спецификации. Команда подтверждает его в коммерческом предложении.",
    "К каждой отгрузке и проекту прилагаются протоколы и сертификаты с привязкой к партии. Назовите рынок — подскажем нужные.",
  ]),
  th: chrome("อัปเดต", "ข่าวสาร", [
    ["จัดส่ง", "รูปการส่งมอบและบันทึกการแพ็ก โพสต์ตรงจากมือถือของทีม"],
    ["โครงการ", "งานที่เสร็จพร้อมรูปหน้างาน เพิ่มได้ในวันส่งมอบ"],
    ["ใบรับรอง", "ใบรับรองหรือรายงานทดสอบใหม่ พร้อมขอบเขตและวันที่"],
    ["งานแสดงสินค้า", "รูปบูธและไฮไลต์จากงาน"],
  ], [
    "ถามผู้ช่วย AI", "สวัสดี! ถามเรื่องสเปก กำหนดส่งมอบ หรือใบรับรองได้เลย", "ตัวอย่าง",
    "ตัวอย่างสาธิต เว็บไซต์จริงใช้ข้อมูลบริษัทของคุณและส่งต่อให้ทีมของคุณได้",
    "สเปก", "กำหนดส่งมอบ", "ใบรับรองและรายงานทดสอบ",
    "สเปกระบุตามรุ่น ส่งความต้องการหรือแบบมา ทีมจะยืนยันตัวเลขที่แน่นอนให้",
    "กำหนดส่งมอบขึ้นกับจำนวนและสเปก ทีมจะยืนยันในใบเสนอราคา",
    "ทุกการจัดส่งหรือโครงการมีรายงานทดสอบและใบรับรองที่ตรวจสอบย้อนกลับถึงล็อตได้ บอกตลาดปลายทาง แล้วเราจะแนะนำฉบับที่ใช้",
  ]),
  pt: chrome("Novidades", "Notícias", [
    ["Expedição", "Fotos de entrega e registos de embalagem, publicados do telemóvel da equipa."],
    ["Projeto", "Uma obra concluída com fotos do local, adicionada no dia da entrega."],
    ["Certificado", "Um certificado ou relatório de ensaio novo, com âmbito e data."],
    ["Feira", "Fotos do stand e destaques do evento."],
  ], [
    "Perguntar ao assistente de IA", "Olá! Pergunte por especificações, prazos ou certificados.", "Pré-visualização",
    "Pré-visualização de demonstração. O site real pode usar os dados da sua empresa e passar a conversa à sua equipa.",
    "Especificações", "Prazo de entrega", "Certificados e relatórios de ensaio",
    "As especificações são indicadas por modelo. Envie o seu requisito ou desenho e a equipa confirma os valores exatos.",
    "O prazo depende da quantidade e da especificação. A equipa confirma-o na sua cotação.",
    "Cada expedição ou projeto inclui relatórios e certificados, rastreáveis até ao lote. Indique o mercado e indicamos os adequados.",
  ]),
  fr: chrome("Nouveautés", "Actualités", [
    ["Expédition", "Photos de livraison et fiches d’emballage, publiées depuis le téléphone de l’équipe."],
    ["Chantier", "Un projet terminé avec photos du site, ajouté le jour de la réception."],
    ["Certificat", "Un nouveau certificat ou rapport d’essai, avec son périmètre et sa date."],
    ["Salon", "Photos du stand et temps forts du salon."],
  ], [
    "Interroger l’assistant IA", "Bonjour ! Posez vos questions sur les spécifications, les délais ou les certificats.", "Aperçu",
    "Aperçu de démonstration. Le site réel peut s’appuyer sur les informations de votre entreprise et passer la main à votre équipe.",
    "Spécifications", "Délai de livraison", "Certificats et rapports d’essai",
    "Les spécifications sont indiquées par modèle. Envoyez votre besoin ou votre plan et l’équipe confirme les valeurs exactes.",
    "Le délai dépend de la quantité et de la spécification. L’équipe le confirme dans votre devis.",
    "Chaque expédition ou projet est accompagné de rapports et de certificats, traçables jusqu’au lot. Indiquez le marché et nous vous orientons vers les bons.",
  ]),
  tr: chrome("Güncellemeler", "Haberler", [
    ["Sevkiyat", "Teslimat fotoğrafları ve ambalaj kayıtları, ekibin telefonundan doğrudan paylaşılır."],
    ["Proje", "Tamamlanan iş, saha fotoğraflarıyla teslim günü eklenir."],
    ["Sertifika", "Yeni bir sertifika veya test raporu, kapsamı ve tarihiyle birlikte."],
    ["Fuar", "Stant fotoğrafları ve fuardan öne çıkanlar."],
  ], [
    "Yapay zekâ asistanına sor", "Merhaba! Özellikler, teslim süresi veya sertifikalar hakkında sorabilirsiniz.", "Önizleme",
    "Tanıtım önizlemesi. Canlı site şirket bilgilerinizi kullanabilir ve görüşmeyi ekibinize aktarabilir.",
    "Özellikler", "Teslim süresi", "Sertifikalar ve test raporları",
    "Özellikler modele göre listelenir. İhtiyacınızı veya çiziminizi gönderin, ekip kesin değerleri teyit etsin.",
    "Teslim süresi miktara ve özelliklere bağlıdır. Ekip bunu teklifinizde teyit eder.",
    "Her sevkiyat veya projeyle partiye kadar izlenebilir raporlar ve sertifikalar gelir. Pazarınızı söyleyin, doğrularını gösterelim.",
  ]),
  ur: chrome("تازہ ترین", "خبریں", [
    ["شپمنٹ", "ڈیلیوری کی تصاویر اور پیکنگ کا ریکارڈ، ٹیم کے فون سے براہِ راست پوسٹ۔"],
    ["پراجیکٹ", "مکمل ہوا کام سائٹ کی تصاویر کے ساتھ، حوالگی کے دن شامل۔"],
    ["سرٹیفکیٹ", "نیا سرٹیفکیٹ یا ٹیسٹ رپورٹ، دائرۂ کار اور تاریخ کے ساتھ۔"],
    ["نمائش", "اسٹال کی تصاویر اور نمائش کی نمایاں جھلکیاں۔"],
  ], [
    "اے آئی اسسٹنٹ سے پوچھیں", "السلام علیکم! خصوصیات، ڈیلیوری کے وقت یا سرٹیفکیٹس کے بارے میں پوچھیں۔", "پیش نظارہ",
    "ڈیمو پیش نظارہ۔ اصل سائٹ آپ کی کمپنی کی معلومات استعمال کر سکتی ہے اور گفتگو آپ کی ٹیم کو سونپ سکتی ہے۔",
    "خصوصیات", "ڈیلیوری کا وقت", "سرٹیفکیٹس اور ٹیسٹ رپورٹس",
    "خصوصیات ہر ماڈل کے لحاظ سے درج ہیں۔ اپنی ضرورت یا ڈرائنگ بھیجیں، ٹیم درست اعداد کی تصدیق کر دے گی۔",
    "ڈیلیوری کا وقت مقدار اور خصوصیات پر منحصر ہے۔ ٹیم اسے آپ کے کوٹیشن میں طے کرتی ہے۔",
    "ہر شپمنٹ یا پراجیکٹ کے ساتھ رپورٹس اور سرٹیفکیٹس آتے ہیں جو بیچ تک قابلِ سراغ ہیں۔ اپنی منڈی بتائیں، ہم درست سرٹیفکیٹس کی رہنمائی کریں گے۔",
  ]),
  id: chrome("Pembaruan", "Berita", [
    ["Pengiriman", "Foto pengiriman dan catatan pengemasan, diposting langsung dari ponsel tim."],
    ["Proyek", "Pekerjaan selesai beserta foto lapangan, ditambahkan di hari serah terima."],
    ["Sertifikat", "Sertifikat atau laporan uji baru, lengkap dengan lingkup dan tanggalnya."],
    ["Pameran", "Foto stan dan sorotan dari pameran."],
  ], [
    "Tanya asisten AI", "Halo! Tanyakan soal spesifikasi, waktu pengiriman, atau sertifikat.", "Pratinjau",
    "Pratinjau demo. Situs sebenarnya dapat memakai data perusahaan Anda dan mengalihkan percakapan ke tim Anda.",
    "Spesifikasi", "Waktu pengiriman", "Sertifikat dan laporan uji",
    "Spesifikasi dicantumkan per model. Kirim kebutuhan atau gambar Anda dan tim akan mengonfirmasi angka pastinya.",
    "Waktu pengiriman bergantung pada jumlah dan spesifikasi. Tim mengonfirmasinya di penawaran Anda.",
    "Setiap pengiriman atau proyek disertai laporan dan sertifikat yang dapat dilacak sampai ke batch. Sebutkan pasar Anda, kami arahkan ke yang tepat.",
  ]),
  vi: chrome("Cập nhật", "Tin tức", [
    ["Giao hàng", "Ảnh giao hàng và hồ sơ đóng gói, đăng thẳng từ điện thoại của đội ngũ."],
    ["Dự án", "Công trình hoàn thành kèm ảnh hiện trường, thêm vào ngày bàn giao."],
    ["Chứng chỉ", "Chứng chỉ hoặc báo cáo thử nghiệm mới, kèm phạm vi và ngày cấp."],
    ["Triển lãm", "Ảnh gian hàng và điểm nhấn từ triển lãm."],
  ], [
    "Hỏi trợ lý AI", "Xin chào! Hãy hỏi về thông số, thời gian giao hoặc chứng chỉ.", "Xem thử",
    "Bản xem thử minh họa. Website thật có thể dùng thông tin doanh nghiệp của bạn và chuyển cuộc trò chuyện cho đội ngũ.",
    "Thông số", "Thời gian giao", "Chứng chỉ và báo cáo thử nghiệm",
    "Thông số được liệt kê theo từng model. Gửi yêu cầu hoặc bản vẽ, đội ngũ sẽ xác nhận số liệu chính xác.",
    "Thời gian giao phụ thuộc số lượng và thông số. Đội ngũ xác nhận trong báo giá của bạn.",
    "Mỗi lô hàng hoặc dự án đều kèm báo cáo và chứng chỉ truy xuất được đến từng lô. Cho biết thị trường, chúng tôi sẽ chỉ đúng loại cần.",
  ]),
};

export function getSiteChrome(locale: LocaleCode): SiteChrome {
  return SITE_CHROME[locale] ?? SITE_CHROME.en;
}

/** The section title for the configured wording: Updates by default, News when the company prefers it. */
export function updatesHeading(locale: LocaleCode, variant: SiteUpdatesConfig["headingVariant"]): string {
  const c = getSiteChrome(locale);
  return variant === "news" ? c.news : c.updates;
}

// Which three updates each industry's sample shows: the kind of post, and the product (p) or service (s)
// it is about. Dates are fixed sample dates.
type Recipe = [UpdateKind, "p" | "s", number];
export const UPDATE_RECIPES: Record<TemplateSlug, Recipe[]> = {
  "engineering-testing": [["cert", "s", 0], ["project", "p", 0], ["expo", "s", 1]],
  "industrial-equipment": [["ship", "p", 0], ["project", "s", 0], ["expo", "p", 1]],
  trading: [["ship", "p", 0], ["ship", "p", 1], ["cert", "s", 0]],
  "construction-steel": [["project", "p", 0], ["ship", "p", 1], ["cert", "s", 0]],
  "building-materials-precast": [["project", "p", 0], ["ship", "p", 1], ["cert", "s", 0]],
  "professional-services": [["project", "s", 0], ["cert", "p", 1], ["expo", "s", 1]],
};
const SAMPLE_DATES = ["2026-12-12", "2026-12-05", "2026-11-27"];

/** Three sample updates for a template, in the page language, built from its own product and service names. */
export function buildUpdatesSection(args: {
  locale: LocaleCode;
  slug: TemplateSlug;
  config: SiteUpdatesConfig;
  products: readonly string[];
  services: readonly string[];
  images?: readonly string[];
}): SiteUpdatesSection {
  const chromeText = getSiteChrome(args.locale);
  const items: SiteUpdateItem[] = UPDATE_RECIPES[args.slug].map(([kind, source, index], i) => {
    const pool = source === "p" ? args.products : args.services;
    return {
      id: `${args.slug}-${i + 1}`,
      kind,
      date: SAMPLE_DATES[i],
      title: pool[index % pool.length],
      summary: chromeText.kinds[kind].line,
      // Only deliveries and finished jobs carry a photo; a certificate or a fair post is text, so no unrelated picture is attached.
      image: kind === "ship" || kind === "project" ? args.images?.[i % (args.images.length || 1)] : undefined,
    };
  });
  return { config: args.config, heading: updatesHeading(args.locale, args.config.headingVariant), items };
}

/** The three quick questions of the assistant preview, with their local replies. */
export function buildAssistantScript(args: { locale: LocaleCode; products: readonly string[]; config: SiteAssistantConfig }) {
  const a = getSiteChrome(args.locale).assistant;
  const p = args.products;
  return {
    open: a.open,
    hello: a.hello,
    preview: a.preview,
    note: a.note,
    questions: [
      { id: "q1", label: `${a.q1}: ${p[0]}`, answer: a.a1 },
      { id: "q2", label: `${a.q2}: ${p[1 % p.length]}`, answer: a.a2 },
      { id: "q3", label: a.q3, answer: a.a3 },
    ],
  };
}
