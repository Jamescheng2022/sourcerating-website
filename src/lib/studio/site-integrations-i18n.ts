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
    ["Shipped", "Packed, marked and checked against the packing list before loading."],
    ["Project", "Completed and handed over, with site photos on record."],
    ["Certificate", "Issued with stated scope and date; a copy is available to buyers on request."],
    ["Exhibition", "Meet our team at the stand and bring your drawings or specifications."],
  ], [
    "Ask the AI assistant", "Hello! Ask about specifications, lead time or certificates.", "Preview",
    "Demo preview: replies are pre-written and nothing is sent.",
    "Specifications", "Lead time", "Certificates and test reports",
    "Specifications are listed per model. Send your requirement or drawing and the team confirms the exact figures.",
    "Lead time depends on quantity and specification. The team confirms it in your quote.",
    "Test reports and certificates come with each shipment or project, traceable to the batch. Tell us the market and we point you to the right ones.",
  ]),
  es: chrome("Novedades", "Noticias", [
    ["Envío", "Embalado, marcado y cotejado con la lista de empaque antes de cargar."],
    ["Proyecto", "Obra terminada y entregada, con fotos de obra archivadas."],
    ["Certificado", "Emitido con alcance y fecha; hay copia disponible para compradores que la soliciten."],
    ["Feria", "Visite nuestro stand y traiga sus planos o especificaciones."],
  ], [
    "Preguntar al asistente de IA", "¡Hola! Pregunte por especificaciones, plazos o certificados.", "Vista previa",
    "Vista previa de demostración: las respuestas están preparadas y no se envía nada.",
    "Especificaciones", "Plazo de entrega", "Certificados e informes de ensayo",
    "Las especificaciones se indican por modelo. Envíe su requisito o plano y el equipo confirma las cifras exactas.",
    "El plazo depende de la cantidad y de la especificación. El equipo lo confirma en su cotización.",
    "Cada envío o proyecto incluye informes y certificados, trazables al lote. Indique el mercado y le señalamos los adecuados.",
  ]),
  zh: chrome("动态", "新闻", [
    ["发货", "装车前按装箱单完成包装、唛头与核对。"],
    ["项目", "项目已完工交付，现场照片留档。"],
    ["证书", "证书载明适用范围与日期，买家可按需索取副本。"],
    ["展会", "欢迎到展位与我们的团队交流，并带上您的图纸或规格。"],
  ], [
    "咨询 AI 智能接待", "您好！可咨询规格、交期或证书。", "演示",
    "演示预览：回复为预设内容，不会发送任何信息。",
    "规格", "交期", "证书与检测报告",
    "规格按型号列明。发来您的需求或图纸，团队会确认准确数据。",
    "交期取决于数量与规格，团队会在报价中确认。",
    "每批发货或项目都附检测报告与证书，可追溯到批次。告诉我们目标市场，即可指引您所需的证书。",
  ]),
  ar: chrome("المستجدات", "الأخبار", [
    ["شحنة", "جرى التغليف والترقيم والمطابقة مع قائمة التعبئة قبل التحميل."],
    ["مشروع", "أُنجز المشروع وسُلِّم، وصور الموقع محفوظة في السجل."],
    ["شهادة", "صادرة بنطاق وتاريخ محددين، وتتوفر نسخة للمشترين عند الطلب."],
    ["معرض", "قابلوا فريقنا في الجناح وأحضروا رسوماتكم أو مواصفاتكم."],
  ], [
    "اسأل المساعد الذكي", "مرحبًا! اسأل عن المواصفات أو مدة التسليم أو الشهادات.", "معاينة",
    "معاينة تجريبية: الردود معدّة مسبقًا ولا يُرسل أي شيء.",
    "المواصفات", "مدة التسليم", "الشهادات وتقارير الاختبار",
    "تُذكر المواصفات لكل طراز. أرسل متطلباتك أو مخططك ليؤكد الفريق الأرقام الدقيقة.",
    "تعتمد مدة التسليم على الكمية والمواصفات، ويؤكدها الفريق في عرض السعر.",
    "ترافق كل شحنة أو مشروع تقارير وشهادات قابلة للتتبع حتى الدفعة. أخبرنا بالسوق لنرشدك إلى المناسب منها.",
  ]),
  fa: chrome("تازه‌ها", "اخبار", [
    ["ارسال", "پیش از بارگیری، بسته‌بندی، نشانه‌گذاری و با فهرست بسته‌بندی تطبیق داده شد."],
    ["پروژه", "پروژه تکمیل و تحویل شد و عکس‌های کارگاه بایگانی است."],
    ["گواهی", "با دامنه و تاریخ مشخص صادر شده و نسخه آن بنا به درخواست در اختیار خریداران قرار می‌گیرد."],
    ["نمایشگاه", "در غرفه با تیم ما دیدار کنید و نقشه‌ها یا مشخصات خود را همراه بیاورید."],
  ], [
    "پرسش از دستیار هوش مصنوعی", "سلام! دربارهٔ مشخصات، زمان تحویل یا گواهی‌ها بپرسید.", "پیش‌نمایش",
    "پیش‌نمایش نمایشی: پاسخ‌ها از پیش آماده‌اند و چیزی ارسال نمی‌شود.",
    "مشخصات", "زمان تحویل", "گواهی‌ها و گزارش‌های آزمون",
    "مشخصات برای هر مدل فهرست می‌شود. نیاز یا نقشهٔ خود را بفرستید تا تیم ارقام دقیق را تأیید کند.",
    "زمان تحویل به تعداد و مشخصات بستگی دارد و تیم آن را در پیش‌فاکتور تأیید می‌کند.",
    "هر محموله یا پروژه گزارش و گواهی قابل‌ردیابی تا سطح بچ دارد. بازار هدف را بگویید تا گواهی مناسب را راهنمایی کنیم.",
  ]),
  ru: chrome("Обновления", "Новости", [
    ["Отгрузка", "Перед погрузкой упаковано, промаркировано и сверено с упаковочным листом."],
    ["Проект", "Объект завершён и сдан, фотографии с площадки сохранены."],
    ["Сертификат", "Выдан с указанием области действия и даты; копия предоставляется покупателям по запросу."],
    ["Выставка", "Встретьтесь с нашей командой на стенде и возьмите чертежи или спецификации."],
  ], [
    "Спросить ИИ-ассистента", "Здравствуйте! Спросите о характеристиках, сроках или сертификатах.", "Демо",
    "Демонстрационный просмотр: ответы подготовлены заранее, ничего не отправляется.",
    "Характеристики", "Срок поставки", "Сертификаты и протоколы испытаний",
    "Характеристики указаны по моделям. Пришлите требования или чертёж — команда подтвердит точные значения.",
    "Срок зависит от количества и спецификации. Команда подтверждает его в коммерческом предложении.",
    "К каждой отгрузке и проекту прилагаются протоколы и сертификаты с привязкой к партии. Назовите рынок — подскажем нужные.",
  ]),
  th: chrome("อัปเดต", "ข่าวสาร", [
    ["จัดส่ง", "บรรจุ ทำเครื่องหมาย และตรวจเทียบกับใบบรรจุหีบห่อก่อนขึ้นรถ"],
    ["โครงการ", "งานเสร็จและส่งมอบแล้ว มีภาพหน้างานเก็บเป็นหลักฐาน"],
    ["ใบรับรอง", "ออกโดยระบุขอบเขตและวันที่ ผู้ซื้อขอสำเนาได้"],
    ["งานแสดงสินค้า", "พบทีมงานของเราที่บูธ พร้อมนำแบบหรือสเปกของคุณมาด้วย"],
  ], [
    "ถามผู้ช่วย AI", "สวัสดี! ถามเรื่องสเปก กำหนดส่งมอบ หรือใบรับรองได้เลย", "ตัวอย่าง",
    "ตัวอย่างสาธิต: คำตอบเตรียมไว้ล่วงหน้า ไม่มีการส่งข้อมูลใด ๆ",
    "สเปก", "กำหนดส่งมอบ", "ใบรับรองและรายงานทดสอบ",
    "สเปกระบุตามรุ่น ส่งความต้องการหรือแบบมา ทีมจะยืนยันตัวเลขที่แน่นอนให้",
    "กำหนดส่งมอบขึ้นกับจำนวนและสเปก ทีมจะยืนยันในใบเสนอราคา",
    "ทุกการจัดส่งหรือโครงการมีรายงานทดสอบและใบรับรองที่ตรวจสอบย้อนกลับถึงล็อตได้ บอกตลาดปลายทาง แล้วเราจะแนะนำฉบับที่ใช้",
  ]),
  pt: chrome("Novidades", "Notícias", [
    ["Expedição", "Embalado, marcado e conferido com o romaneio antes do carregamento."],
    ["Projeto", "Obra concluída e entregue, com fotos arquivadas."],
    ["Certificado", "Emitido com escopo e data; cópia disponível para compradores mediante pedido."],
    ["Feira", "Visite nosso estande e leve seus desenhos ou especificações."],
  ], [
    "Perguntar ao assistente de IA", "Olá! Pergunte por especificações, prazos ou certificados.", "Pré-visualização",
    "Prévia de demonstração: as respostas são preparadas e nada é enviado.",
    "Especificações", "Prazo de entrega", "Certificados e relatórios de ensaio",
    "As especificações são indicadas por modelo. Envie o seu requisito ou desenho e a equipa confirma os valores exatos.",
    "O prazo depende da quantidade e da especificação. A equipa confirma-o na sua cotação.",
    "Cada expedição ou projeto inclui relatórios e certificados, rastreáveis até ao lote. Indique o mercado e indicamos os adequados.",
  ]),
  fr: chrome("Nouveautés", "Actualités", [
    ["Expédition", "Emballé, repéré et contrôlé avec la liste de colisage avant chargement."],
    ["Chantier", "Chantier terminé et réceptionné, photos conservées au dossier."],
    ["Certificat", "Délivré avec périmètre et date ; une copie est disponible pour les acheteurs sur demande."],
    ["Salon", "Rencontrez notre équipe sur le stand, avec vos plans ou spécifications."],
  ], [
    "Interroger l’assistant IA", "Bonjour ! Posez vos questions sur les spécifications, les délais ou les certificats.", "Aperçu",
    "Aperçu de démonstration : les réponses sont préparées et rien n'est envoyé.",
    "Spécifications", "Délai de livraison", "Certificats et rapports d’essai",
    "Les spécifications sont indiquées par modèle. Envoyez votre besoin ou votre plan et l’équipe confirme les valeurs exactes.",
    "Le délai dépend de la quantité et de la spécification. L’équipe le confirme dans votre devis.",
    "Chaque expédition ou projet est accompagné de rapports et de certificats, traçables jusqu’au lot. Indiquez le marché et nous vous orientons vers les bons.",
  ]),
  tr: chrome("Güncellemeler", "Haberler", [
    ["Sevkiyat", "Yüklemeden önce paketlendi, işaretlendi ve çeki listesiyle kontrol edildi."],
    ["Proje", "İş tamamlandı ve teslim edildi; saha fotoğrafları kayıtta."],
    ["Sertifika", "Kapsam ve tarih belirtilerek düzenlendi; talep eden alıcılara bir örneği verilir."],
    ["Fuar", "Standda ekibimizle tanışın, çizimlerinizi veya şartnamenizi getirin."],
  ], [
    "Yapay zekâ asistanına sor", "Merhaba! Özellikler, teslim süresi veya sertifikalar hakkında sorabilirsiniz.", "Önizleme",
    "Demo önizleme: yanıtlar önceden hazırdır ve hiçbir şey gönderilmez.",
    "Özellikler", "Teslim süresi", "Sertifikalar ve test raporları",
    "Özellikler modele göre listelenir. İhtiyacınızı veya çiziminizi gönderin, ekip kesin değerleri teyit etsin.",
    "Teslim süresi miktara ve özelliklere bağlıdır. Ekip bunu teklifinizde teyit eder.",
    "Her sevkiyat veya projeyle partiye kadar izlenebilir raporlar ve sertifikalar gelir. Pazarınızı söyleyin, doğrularını gösterelim.",
  ]),
  ur: chrome("تازہ ترین", "خبریں", [
    ["شپمنٹ", "لوڈنگ سے پہلے پیکنگ، نشان اور پیکنگ لسٹ سے ملان مکمل کیا گیا۔"],
    ["پراجیکٹ", "کام مکمل کر کے حوالے کر دیا گیا، سائٹ کی تصاویر ریکارڈ میں ہیں۔"],
    ["سرٹیفکیٹ", "دائرے اور تاریخ کے ساتھ جاری؛ خریدار درخواست پر نقل حاصل کر سکتے ہیں۔"],
    ["نمائش", "اسٹال پر ہماری ٹیم سے ملیں اور اپنی ڈرائنگز یا تصریحات ساتھ لائیں۔"],
  ], [
    "اے آئی اسسٹنٹ سے پوچھیں", "السلام علیکم! خصوصیات، ڈیلیوری کے وقت یا سرٹیفکیٹس کے بارے میں پوچھیں۔", "پیش نظارہ",
    "نمائشی جھلک: جوابات پہلے سے تیار ہیں اور کچھ نہیں بھیجا جاتا۔",
    "خصوصیات", "ڈیلیوری کا وقت", "سرٹیفکیٹس اور ٹیسٹ رپورٹس",
    "خصوصیات ہر ماڈل کے لحاظ سے درج ہیں۔ اپنی ضرورت یا ڈرائنگ بھیجیں، ٹیم درست اعداد کی تصدیق کر دے گی۔",
    "ڈیلیوری کا وقت مقدار اور خصوصیات پر منحصر ہے۔ ٹیم اسے آپ کے کوٹیشن میں طے کرتی ہے۔",
    "ہر شپمنٹ یا پراجیکٹ کے ساتھ رپورٹس اور سرٹیفکیٹس آتے ہیں جو بیچ تک قابلِ سراغ ہیں۔ اپنی منڈی بتائیں، ہم درست سرٹیفکیٹس کی رہنمائی کریں گے۔",
  ]),
  id: chrome("Pembaruan", "Berita", [
    ["Pengiriman", "Dikemas, diberi tanda, dan dicocokkan dengan daftar kemasan sebelum dimuat."],
    ["Proyek", "Pekerjaan selesai dan diserahterimakan, foto lapangan tersimpan."],
    ["Sertifikat", "Diterbitkan dengan lingkup dan tanggal; salinan tersedia bagi pembeli atas permintaan."],
    ["Pameran", "Temui tim kami di stan dan bawa gambar atau spesifikasi Anda."],
  ], [
    "Tanya asisten AI", "Halo! Tanyakan soal spesifikasi, waktu pengiriman, atau sertifikat.", "Pratinjau",
    "Pratinjau demo: jawaban sudah disiapkan dan tidak ada yang dikirim.",
    "Spesifikasi", "Waktu pengiriman", "Sertifikat dan laporan uji",
    "Spesifikasi dicantumkan per model. Kirim kebutuhan atau gambar Anda dan tim akan mengonfirmasi angka pastinya.",
    "Waktu pengiriman bergantung pada jumlah dan spesifikasi. Tim mengonfirmasinya di penawaran Anda.",
    "Setiap pengiriman atau proyek disertai laporan dan sertifikat yang dapat dilacak sampai ke batch. Sebutkan pasar Anda, kami arahkan ke yang tepat.",
  ]),
  vi: chrome("Cập nhật", "Tin tức", [
    ["Giao hàng", "Đã đóng gói, đánh dấu và đối chiếu với phiếu đóng gói trước khi xếp hàng."],
    ["Dự án", "Công trình đã hoàn thành và bàn giao, ảnh hiện trường được lưu hồ sơ."],
    ["Chứng chỉ", "Cấp kèm phạm vi và ngày; người mua có thể yêu cầu bản sao."],
    ["Triển lãm", "Gặp đội ngũ của chúng tôi tại gian hàng, mang theo bản vẽ hoặc thông số."],
  ], [
    "Hỏi trợ lý AI", "Xin chào! Hãy hỏi về thông số, thời gian giao hoặc chứng chỉ.", "Xem thử",
    "Bản xem thử: câu trả lời được soạn sẵn và không có gì được gửi đi.",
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
