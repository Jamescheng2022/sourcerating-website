import type { LocaleCode } from "./i18n";
import type { TemplateSlug } from "./core";

// One line per sample company, in its own voice: what a buyer sends to get started (no invented claims).
export const DEMO_NOTES: Record<LocaleCode, Record<TemplateSlug, string>> = {
  en: {
    "engineering-testing": "Send the material, test method and sample quantity to plan your testing.",
    "industrial-equipment": "Share your part drawings, material and output target to receive a matched machine proposal.",
    trading: "Send specifications, quantity and destination, and we quote supply, inspection and export documents together.",
    "construction-steel": "Send drawings, steel grades and the project schedule to start a fabrication review.",
    "building-materials-precast": "Share element drawings, loads and the site schedule so we can plan molds, curing and delivery.",
    "professional-services": "Each engagement starts with a written scope, agreed deliverables and a reporting format.",
  },
  es: {
    "engineering-testing": "Envíe el material, el método de ensayo y la cantidad de muestras para planificar sus ensayos.",
    "industrial-equipment": "Comparta los planos de la pieza, el material y la producción prevista para recibir una propuesta de máquina.",
    trading: "Envíe especificaciones, cantidad y destino; cotizamos suministro, inspección y documentos de exportación en conjunto.",
    "construction-steel": "Envíe planos, calidades de acero y calendario de obra para iniciar la revisión de fabricación.",
    "building-materials-precast": "Comparta planos de los elementos, cargas y calendario de obra para planificar moldes, curado y entrega.",
    "professional-services": "Cada encargo empieza con un alcance por escrito, entregables acordados y un formato de informe.",
  },
  zh: {
    "engineering-testing": "请告知材料、检测方法与样品数量，以便安排检测。",
    "industrial-equipment": "请提供零件图纸、材料与产能目标，以便获得匹配的设备方案。",
    trading: "请提供规格、数量与目的地，我们将供货、检验与出口单证一并报价。",
    "construction-steel": "请提供图纸、钢材牌号与工程进度，以便开始制造评审。",
    "building-materials-precast": "请提供构件图纸、荷载与现场进度，以便安排模具、养护与发货。",
    "professional-services": "每项委托都从书面范围、约定交付成果和报告格式开始。",
  },
  ar: {
    "engineering-testing": "أرسل المادة وطريقة الاختبار وعدد العينات لتخطيط الاختبارات.",
    "industrial-equipment": "شاركنا رسومات القطع والمادة ومستوى الإنتاج المطلوب لتحصل على مقترح آلة مناسبة.",
    trading: "أرسل المواصفات والكمية والوجهة، ونسعّر التوريد والفحص ومستندات التصدير معًا.",
    "construction-steel": "أرسل الرسومات ودرجات الفولاذ وبرنامج المشروع لبدء مراجعة التصنيع.",
    "building-materials-precast": "شاركنا رسومات العناصر والأحمال وبرنامج الموقع لنخطط القوالب والمعالجة والتسليم.",
    "professional-services": "يبدأ كل تكليف بنطاق مكتوب ومخرجات متفق عليها وصيغة للتقارير.",
  },
  fa: {
    "engineering-testing": "جنس ماده، روش آزمون و تعداد نمونه را بفرستید تا آزمون‌ها برنامه‌ریزی شوند.",
    "industrial-equipment": "نقشه قطعه، جنس ماده و ظرفیت تولید موردنظر را بفرستید تا پیشنهاد دستگاه مناسب دریافت کنید.",
    trading: "مشخصات، تعداد و مقصد را بفرستید؛ تأمین، بازرسی و اسناد صادرات را یکجا قیمت می‌دهیم.",
    "construction-steel": "نقشه‌ها، رده فولاد و برنامه پروژه را بفرستید تا بررسی ساخت آغاز شود.",
    "building-materials-precast": "نقشه قطعات، بارها و برنامه کارگاه را بفرستید تا قالب، عمل‌آوری و تحویل برنامه‌ریزی شود.",
    "professional-services": "هر مأموریت با دامنه مکتوب، خروجی‌های توافق‌شده و قالب گزارش آغاز می‌شود.",
  },
  ru: {
    "engineering-testing": "Пришлите материал, метод и количество образцов, чтобы спланировать испытания.",
    "industrial-equipment": "Пришлите чертежи деталей, материал и нужную производительность — подберём станок.",
    trading: "Пришлите характеристики, количество и пункт назначения: поставку, инспекцию и экспортные документы посчитаем вместе.",
    "construction-steel": "Пришлите чертежи, марки стали и график проекта, чтобы начать проработку изготовления.",
    "building-materials-precast": "Пришлите чертежи элементов, нагрузки и график площадки, чтобы спланировать формы, твердение и поставку.",
    "professional-services": "Каждое задание начинается с письменного объёма, согласованных результатов и формата отчёта.",
  },
  th: {
    "engineering-testing": "ส่งชนิดวัสดุ วิธีทดสอบ และจำนวนตัวอย่าง เพื่อวางแผนการทดสอบ",
    "industrial-equipment": "ส่งแบบชิ้นงาน วัสดุ และกำลังการผลิตที่ต้องการ เพื่อรับข้อเสนอเครื่องจักรที่เหมาะสม",
    trading: "ส่งสเปก จำนวน และปลายทาง เราเสนอราคาสินค้า การตรวจสอบ และเอกสารส่งออกพร้อมกัน",
    "construction-steel": "ส่งแบบ เกรดเหล็ก และกำหนดการโครงการ เพื่อเริ่มทบทวนงานแปรรูป",
    "building-materials-precast": "ส่งแบบชิ้นส่วน น้ำหนักบรรทุก และกำหนดการหน้างาน เพื่อวางแผนแม่พิมพ์ การบ่ม และการจัดส่ง",
    "professional-services": "ทุกงานเริ่มจากขอบเขตเป็นลายลักษณ์อักษร ผลงานส่งมอบที่ตกลงกัน และรูปแบบรายงาน",
  },
  pt: {
    "engineering-testing": "Envie o material, o método de ensaio e a quantidade de amostras para planejar os ensaios.",
    "industrial-equipment": "Envie os desenhos da peça, o material e a produção desejada para receber uma proposta de máquina.",
    trading: "Envie especificações, quantidade e destino; cotamos fornecimento, inspeção e documentos de exportação juntos.",
    "construction-steel": "Envie desenhos, classes de aço e cronograma da obra para iniciar a análise de fabricação.",
    "building-materials-precast": "Envie desenhos dos elementos, cargas e cronograma da obra para planejarmos moldes, cura e entrega.",
    "professional-services": "Cada trabalho começa com escopo por escrito, entregas acordadas e formato de relatório.",
  },
  fr: {
    "engineering-testing": "Envoyez le matériau, la méthode d'essai et le nombre d'échantillons pour planifier vos essais.",
    "industrial-equipment": "Envoyez les plans de la pièce, le matériau et la cadence visée pour recevoir une proposition de machine.",
    trading: "Envoyez spécifications, quantité et destination : nous chiffrons ensemble fourniture, inspection et documents d'exportation.",
    "construction-steel": "Envoyez plans, nuances d'acier et planning du chantier pour lancer l'étude de fabrication.",
    "building-materials-precast": "Envoyez plans des éléments, charges et planning du chantier pour organiser moules, cure et livraison.",
    "professional-services": "Chaque mission commence par un périmètre écrit, des livrables convenus et un format de rapport.",
  },
  tr: {
    "engineering-testing": "Testlerinizi planlamak için malzemeyi, test yöntemini ve numune sayısını gönderin.",
    "industrial-equipment": "Uygun makine teklifi için parça çizimlerini, malzemeyi ve üretim hedefini paylaşın.",
    trading: "Özellikleri, miktarı ve varış yerini gönderin; tedarik, denetim ve ihracat belgelerini birlikte fiyatlandıralım.",
    "construction-steel": "İmalat incelemesini başlatmak için çizimleri, çelik kalitelerini ve proje takvimini gönderin.",
    "building-materials-precast": "Kalıp, kür ve sevkiyatı planlayabilmemiz için eleman çizimlerini, yükleri ve saha takvimini paylaşın.",
    "professional-services": "Her görev yazılı kapsam, üzerinde anlaşılan çıktılar ve rapor biçimiyle başlar.",
  },
  ur: {
    "engineering-testing": "جانچ کی منصوبہ بندی کے لیے مواد، طریقۂ جانچ اور نمونوں کی تعداد بھیجیں۔",
    "industrial-equipment": "موزوں مشین کی تجویز کے لیے پرزے کی ڈرائنگ، مواد اور پیداواری ہدف بھیجیں۔",
    trading: "تصریحات، مقدار اور منزل بھیجیں؛ ہم فراہمی، معائنہ اور برآمدی دستاویزات کی قیمت ایک ساتھ دیتے ہیں۔",
    "construction-steel": "تیاری کا جائزہ شروع کرنے کے لیے ڈرائنگز، اسٹیل گریڈ اور پروجیکٹ کا شیڈول بھیجیں۔",
    "building-materials-precast": "مولڈ، کیورنگ اور ترسیل کی منصوبہ بندی کے لیے اجزاء کی ڈرائنگز، بوجھ اور سائٹ کا شیڈول بھیجیں۔",
    "professional-services": "ہر کام تحریری دائرے، طے شدہ نتائج اور رپورٹ کے فارمیٹ سے شروع ہوتا ہے۔",
  },
  id: {
    "engineering-testing": "Kirim jenis material, metode uji, dan jumlah sampel untuk merencanakan pengujian.",
    "industrial-equipment": "Bagikan gambar komponen, material, dan target produksi untuk menerima usulan mesin yang sesuai.",
    trading: "Kirim spesifikasi, jumlah, dan tujuan; kami menawarkan pasokan, inspeksi, dan dokumen ekspor sekaligus.",
    "construction-steel": "Kirim gambar, mutu baja, dan jadwal proyek untuk memulai tinjauan fabrikasi.",
    "building-materials-precast": "Bagikan gambar elemen, beban, dan jadwal lapangan agar kami merencanakan cetakan, perawatan, dan pengiriman.",
    "professional-services": "Setiap penugasan diawali lingkup tertulis, hasil yang disepakati, dan format laporan.",
  },
  vi: {
    "engineering-testing": "Gửi vật liệu, phương pháp thử và số lượng mẫu để lập kế hoạch thử nghiệm.",
    "industrial-equipment": "Gửi bản vẽ chi tiết, vật liệu và sản lượng mong muốn để nhận đề xuất máy phù hợp.",
    trading: "Gửi thông số, số lượng và điểm đến; chúng tôi báo giá cung ứng, kiểm tra và chứng từ xuất khẩu cùng lúc.",
    "construction-steel": "Gửi bản vẽ, mác thép và tiến độ dự án để bắt đầu rà soát gia công.",
    "building-materials-precast": "Gửi bản vẽ cấu kiện, tải trọng và tiến độ công trường để chúng tôi lên kế hoạch khuôn, dưỡng hộ và giao hàng.",
    "professional-services": "Mỗi hợp đồng bắt đầu bằng phạm vi bằng văn bản, sản phẩm bàn giao đã thống nhất và mẫu báo cáo.",
  },
};

export function getDemoNote(locale: LocaleCode, slug: TemplateSlug): string {
  return DEMO_NOTES[locale][slug];
}
