import type { LocaleCode } from "./i18n";
import type { TemplateSlug } from "./core";

// Substantive, industry-specific card notes per demo (no invented claims).
export const DEMO_NOTES: Record<LocaleCode, Record<TemplateSlug, string>> = {
  en: {
    "engineering-testing": "Methods, instruments and reporting formats are shown with each service, so buyers can judge scope before enquiring.",
    "industrial-equipment": "Machine families are organised by application, with specifications and RFQ details side by side.",
    trading: "Product lines are grouped by specification and destination, with inspection and document services alongside.",
    "construction-steel": "Fabrication scope, traceability documents and delivery packing are presented per project type.",
    "building-materials-precast": "Elements are grouped by production line, with mould, curing and QC information per family.",
    "professional-services": "Each engagement type lists its scope, deliverables and reporting format up front.",
  },
  es: {
    "engineering-testing": "Métodos, instrumentos y formatos de informe se muestran con cada servicio para juzgar el alcance antes de consultar.",
    "industrial-equipment": "Las familias de máquinas se organizan por aplicación, con especificaciones y detalles de RFQ juntos.",
    trading: "Las líneas de productos se agrupan por especificación y destino, con servicios de inspección y documentos.",
    "construction-steel": "El alcance de fabricación, la trazabilidad y el embalaje de entrega se presentan por tipo de proyecto.",
    "building-materials-precast": "Los elementos se agrupan por línea de producción, con información de molde, curado y calidad por familia.",
    "professional-services": "Cada tipo de encargo enumera su alcance, entregables y formato de informe desde el inicio.",
  },
  zh: {
    "engineering-testing": "每项服务均列明方法、仪器与报告格式，买家询价前即可判断范围。",
    "industrial-equipment": "按应用组织设备系列，规格与询价细节并列呈现。",
    trading: "按规格与目的地归类产品线，并列检验与单证服务。",
    "construction-steel": "按项目类型呈现制造范围、追溯文件与交付包装。",
    "building-materials-precast": "按生产线归类构件，每类均含模具、养护与质量信息。",
    "professional-services": "每种委托类型均开列范围、交付成果与报告格式。",
  },
  ar: {
    "engineering-testing": "تُعرض الطرق والأدوات وتنسيقات التقارير مع كل خدمة، ليقيّم المشترون النطاق قبل الاستفسار.",
    "industrial-equipment": "تُنظَّم عائلات الآلات حسب التطبيق، مع المواصفات وتفاصيل طلب الأسعار جنبًا إلى جنب.",
    trading: "تُجمَّع خطوط الإنتاج حسب المواصفة والوجهة، مع خدمات الفحص والمستندات بجانبها.",
    "construction-steel": "يُقدَّم نطاق التصنيع ومستندات التتبع وتغليف التسليم لكل نوع مشروع.",
    "building-materials-precast": "تُجمَّع العناصر حسب خط الإنتاج، مع معلومات القالب والمعالجة ومراقبة الجودة لكل عائلة.",
    "professional-services": "يسرد كل نوع تكليف نطاقه ومخرجاته وتنسيق تقاريره من البداية.",
  },
  fa: {
    "engineering-testing": "روش‌ها، ابزارها و قالب‌های گزارش همراه هر خدمت نشان داده می‌شوند تا خریداران پیش از استعلام، دامنه را ارزیابی کنند.",
    "industrial-equipment": "خانواده‌های ماشین بر اساس کاربرد سازمان یافته‌اند و مشخصات و جزئیات استعلام کنار هم آمده‌اند.",
    trading: "خطوط محصول بر اساس مشخصات و مقصد گروه‌بندی شده‌اند و خدمات بازرسی و اسناد در کنارشان است.",
    "construction-steel": "دامنه ساخت، اسناد ردیابی و بسته‌بندی تحویل برای هر نوع پروژه ارائه می‌شود.",
    "building-materials-precast": "قطعات بر اساس خط تولید گروه‌بندی می‌شوند و اطلاعات قالب، عمل‌آوری و کنترل کیفیت برای هر خانواده آمده است.",
    "professional-services": "هر نوع مأموریت، دامنه، خروجی‌ها و قالب گزارش خود را از ابتدا فهرست می‌کند.",
  },
  ru: {
    "engineering-testing": "Методы, приборы и форматы отчётов показаны у каждой услуги — объём виден до запроса.",
    "industrial-equipment": "Семейства станков сгруппированы по применению; спецификации и данные для запроса предложений (RFQ) — рядом.",
    trading: "Продуктовые линейки сгруппированы по спецификации и назначению, рядом — инспекция и документы.",
    "construction-steel": "Объём изготовления, документы прослеживания и упаковка поставки — по типу проекта.",
    "building-materials-precast": "Элементы сгруппированы по производственной линии: формы, уход и QC по каждой семье.",
    "professional-services": "Каждый тип задания сразу перечисляет объём, результаты и формат отчёта.",
  },
  th: {
    "engineering-testing": "วิธี เครื่องมือ และรูปแบบรายงานแสดงไว้กับแต่ละบริการ ผู้ซื้อประเมินขอบเขตได้ก่อนสอบถาม",
    "industrial-equipment": "กลุ่มเครื่องจักรจัดตามการใช้งาน พร้อมสเปกและรายละเอียด RFQ เคียงกัน",
    trading: "กลุ่มสินค้าจัดตามสเปกและปลายทาง พร้อมบริการตรวจสอบและเอกสาร",
    "construction-steel": "ขอบเขตการผลิต เอกสารตรวจสอบย้อนกลับ และการบรรจุส่งมอบ นำเสนอแยกตามประเภทโปรเจกต์",
    "building-materials-precast": "ชิ้นส่วนจัดกลุ่มตามสายการผลิต พร้อมข้อมูลแม่พิมพ์ การบ่ม และ QC ในแต่ละกลุ่ม",
    "professional-services": "งานแต่ละประเภทระบุขอบเขต ผลลัพธ์ และรูปแบบรายงานไว้ตั้งแต่ต้น",
  },
  pt: {
    "engineering-testing": "Métodos, instrumentos e formatos de relatório aparecem em cada serviço, para avaliar o escopo antes de consultar.",
    "industrial-equipment": "Famílias de máquinas organizadas por aplicativo, com especificações e detalhes de RFQ lado a lado.",
    trading: "Linhas de produtos agrupadas por especificação e destino, com serviços de inspeção e documentos ao lado.",
    "construction-steel": "Escopo de fabricação, rastreabilidade e embalagem de entrega apresentados por tipo de projeto.",
    "building-materials-precast": "Elementos agrupados por linha de produção, com informações de molde, cura e QC por família.",
    "professional-services": "Cada tipo de trabalho lista escopo, entregáveis e formato de relatório desde o início.",
  },
  fr: {
    "engineering-testing": "Méthodes, instruments et formats de rapport figurent avec chaque service, pour évaluer le périmètre avant de demander.",
    "industrial-equipment": "Familles de machines organisées par application, spécifications et détails RFQ côte à côte.",
    trading: "Gammes regroupées par spécification et destination, avec services d'inspection et documentaires à côté.",
    "construction-steel": "Périmètre de fabrication, documents de traçabilité et emballage de livraison par type de projet.",
    "building-materials-precast": "Éléments regroupés par ligne de production, avec moules, cure et QC par famille.",
    "professional-services": "Chaque mission énumère d'emblée son périmètre, ses livrables et son format de rapport.",
  },
  tr: {
    "engineering-testing": "Yöntemler, cihazlar ve rapor formatları her hizmetle birlikte gösterilir; alıcılar sormadan önce kapsamı değerlendirebilir.",
    "industrial-equipment": "Makine aileleri uygulamaya göre düzenlenir; şartnameler ve RFQ ayrıntıları yan yana verilir.",
    trading: "Ürün grupları şartnameye ve varış noktasına göre toplanır; denetim ve belge hizmetleri yanında sunulur.",
    "construction-steel": "İmalat kapsamı, izlenebilirlik belgeleri ve teslimat ambalajı proje türüne göre sunulur.",
    "building-materials-precast": "Elemanlar üretim hattına göre gruplanır; kalıp, kür ve kalite bilgisi her ailede verilir.",
    "professional-services": "Her iş türü, kapsamını, çıktılarını ve rapor biçimini baştan listeler.",
  },
  ur: {
    "engineering-testing": "طریقے، آلات اور رپورٹ فارمیٹس ہر خدمت کے ساتھ دکھائے جاتے ہیں تاکہ خریدار استفسار سے پہلے دائرہ جانچ سکیں۔",
    "industrial-equipment": "مشین خاندان اطلاق کے حساب سے منظم ہیں، تصریحات اور RFQ تفصیلات ساتھ ساتھ۔",
    trading: "پروڈکٹ لائنیں تصریح اور منزل کے حساب سے گروپ کی گئی ہیں، ساتھ میں معائنہ اور دستاویزی خدمات۔",
    "construction-steel": "ہر پروجیکٹ قسم کے حساب سے تیاری کا دائرہ، سراغ دستاویزات اور ترسیل پیکنگ پیش کی جاتی ہے۔",
    "building-materials-precast": "اجزاء پروڈکشن لائن کے حساب سے گروپ کیے گئے ہیں، ہر خاندان کے ساتھ مولڈ، کیورنگ اور QC معلومات۔",
    "professional-services": "ہر کام کی قسم شروع سے اپنا دائرہ، نتائج اور رپورٹ فارمیٹ درج کرتی ہے۔",
  },
  id: {
    "engineering-testing": "Metode, instrumen, dan format laporan ditampilkan pada setiap layanan sehingga pembeli dapat menilai ruang lingkup sebelum bertanya.",
    "industrial-equipment": "Keluarga mesin diatur berdasarkan aplikasi, dengan spesifikasi dan detail RFQ berdampingan.",
    trading: "Lini produk dikelompokkan berdasarkan spesifikasi dan tujuan, dengan layanan inspeksi dan dokumen di sampingnya.",
    "construction-steel": "Ruang lingkup fabrikasi, dokumen ketertelusuran, dan kemasan pengiriman disajikan per jenis proyek.",
    "building-materials-precast": "Elemen dikelompokkan menurut lini produksi, dengan informasi cetakan, pengawetan, dan QC per keluarga.",
    "professional-services": "Setiap jenis pekerjaan mencantumkan ruang lingkup, hasil, dan format laporannya sejak awal.",
  },
  vi: {
    "engineering-testing": "Phương pháp, thiết bị và định dạng báo cáo được nêu cùng mỗi dịch vụ để người mua đánh giá phạm vi trước khi hỏi.",
    "industrial-equipment": "Các họ máy được sắp xếp theo ứng dụng, thông số và chi tiết RFQ đặt cạnh nhau.",
    trading: "Các dòng sản phẩm được nhóm theo thông số và điểm đến, kèm dịch vụ kiểm tra và hồ sơ.",
    "construction-steel": "Phạm vi chế tạo, hồ sơ truy xuất và đóng gói giao hàng được trình bày theo từng loại dự án.",
    "building-materials-precast": "Các cấu kiện được nhóm theo dây chuyền sản xuất, kèm thông tin khuôn, dưỡng hộ và QC cho từng họ.",
    "professional-services": "Mỗi loại công việc liệt kê phạm vi, đầu ra và định dạng báo cáo ngay từ đầu.",
  },
};

export function getDemoNote(locale: LocaleCode, slug: TemplateSlug): string {
  return DEMO_NOTES[locale][slug];
}
