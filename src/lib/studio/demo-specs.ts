import type { LocaleCode } from "./i18n";
import type { TemplateSlug } from "./core";

// Specifications and standards shown on the sample sites, in all 13 languages. Standard numbers,
// trade terms and units (ISO/IEC 17025, ASTM, EN 10204 3.1, CE, Incoterms 2020, FOB / CIF, kN/m²)
// stay in their international form. The rows describe what a sample company states or confirms;
// they claim no accreditation or certificate.

export type SpecRow = [label: string, value: string];

export interface DemoSpecs {
  title: string;
  rows: Record<TemplateSlug, SpecRow[]>;
}

export const DEMO_SPECS: Record<LocaleCode, DemoSpecs> = {
  en: {
    title: "Specifications and standards",
    rows: {
      "engineering-testing": [["Accreditation", "Stated per method; ISO/IEC 17025 status confirmed at quotation"], ["Test methods", "ASTM · EN · ISO · GB as applicable"], ["Reports", "Traceable to sample and instrument"], ["Turnaround", "Confirmed at quotation"]],
      "industrial-equipment": [["Machines", "CNC machining centers · press brakes"], ["Tolerances", "Documented per model"], ["Conformity", "CE documentation confirmed per model and market"], ["Delivery terms", "FOB / CIF quotation on request (Incoterms 2020)"], ["After-sales", "Spare parts program"]],
      trading: [["Product lines", "Steel coils · sections · fasteners"], ["Inspection", "Pre-shipment checks available"], ["Documents", "Full export pack per shipment"], ["Delivery terms", "Incoterms 2020, quoted per destination"]],
      "construction-steel": [["Fabrication", "Cutting · welding · coating"], ["Traceability", "Certificates linked to heat numbers"], ["Material certificates", "EN 10204 3.1 documentation"], ["Delivery", "Project-lot packing and marking"]],
      "building-materials-precast": [["Elements", "Panels · slabs · custom molds"], ["Design loads", "Stated per element in kN/m²"], ["Curing", "Controlled, documented cycle"], ["Quality control", "Batch records per element"], ["Delivery", "Site-sequenced loads"]],
      "professional-services": [["Engagements", "Scoped in writing, fixed-fee options"], ["Reporting", "Evidence-based, plain language"], ["Review languages", "English, Spanish, Thai, Chinese, Arabic"], ["Scheduling", "Confirmed at engagement"]],
    },
  },
  es: {
    title: "Especificaciones y normas",
    rows: {
      "engineering-testing": [["Acreditación", "Indicada por método; situación ISO/IEC 17025 confirmada en la oferta"], ["Métodos de ensayo", "ASTM · EN · ISO · GB según corresponda"], ["Informes", "Trazables a la muestra y al instrumento"], ["Plazo", "Se confirma en la oferta"]],
      "industrial-equipment": [["Máquinas", "Centros de mecanizado CNC · prensas plegadoras"], ["Tolerancias", "Documentadas por modelo"], ["Conformidad", "Documentación CE confirmada por modelo y mercado"], ["Condiciones de entrega", "Cotización FOB / CIF a solicitud (Incoterms 2020)"], ["Posventa", "Programa de repuestos"]],
      trading: [["Líneas de producto", "Bobinas de acero · perfiles · fijaciones"], ["Inspección", "Revisiones previas al envío disponibles"], ["Documentos", "Expediente de exportación completo por envío"], ["Condiciones de entrega", "Incoterms 2020, cotizado según destino"]],
      "construction-steel": [["Fabricación", "Corte · soldadura · recubrimiento"], ["Trazabilidad", "Certificados vinculados al número de colada"], ["Certificados de material", "Documentación EN 10204 3.1"], ["Entrega", "Embalaje y marcado por lote de obra"]],
      "building-materials-precast": [["Elementos", "Paneles · losas · moldes a medida"], ["Cargas de diseño", "Indicadas por elemento en kN/m²"], ["Curado", "Ciclo controlado y documentado"], ["Control de calidad", "Registros de lote por elemento"], ["Entrega", "Cargas secuenciadas según la obra"]],
      "professional-services": [["Encargos", "Alcance por escrito, opciones de precio cerrado"], ["Informes", "Basados en evidencias, en lenguaje claro"], ["Idiomas de revisión", "Inglés, español, tailandés, chino, árabe"], ["Calendario", "Se confirma al contratar"]],
    },
  },
  zh: {
    title: "规格与标准",
    rows: {
      "engineering-testing": [["认可情况", "按检测方法逐项说明；ISO/IEC 17025 状态在报价时确认"], ["检测方法", "按适用情况采用 ASTM · EN · ISO · GB"], ["检测报告", "可追溯至样品与仪器"], ["检测周期", "报价时确认"]],
      "industrial-equipment": [["设备类型", "数控加工中心 · 折弯机"], ["精度公差", "按机型提供书面记录"], ["合规文件", "CE 文件按机型与目标市场确认"], ["交货条款", "可按需提供 FOB / CIF 报价（Incoterms 2020）"], ["售后支持", "备件供应计划"]],
      trading: [["产品线", "钢卷 · 型钢 · 紧固件"], ["检验", "可安排发运前检查"], ["单证", "每批货物提供整套出口单证"], ["交货条款", "按 Incoterms 2020 及目的地报价"]],
      "construction-steel": [["加工制造", "切割 · 焊接 · 涂装"], ["可追溯性", "证书与炉号一一对应"], ["材质证明", "EN 10204 3.1 材质证明文件"], ["交付", "按工程批次包装与标识"]],
      "building-materials-precast": [["构件类型", "墙板 · 楼板 · 定制模具"], ["设计荷载", "按构件标注，单位 kN/m²"], ["养护", "受控并记录的养护周期"], ["质量控制", "每个构件均有批次记录"], ["交付", "按现场施工顺序发货"]],
      "professional-services": [["委托方式", "书面界定范围，可选固定费用"], ["报告", "以证据为基础，表述清晰"], ["审阅语言", "英语、西班牙语、泰语、中文、阿拉伯语"], ["时间安排", "签约时确认"]],
    },
  },
  ar: {
    title: "المواصفات والمعايير",
    rows: {
      "engineering-testing": [["الاعتماد", "يُذكر لكل طريقة، وتُؤكَّد حالة ISO/IEC 17025 في عرض السعر"], ["طرق الاختبار", "ASTM · EN · ISO · GB حسب الاقتضاء"], ["التقارير", "قابلة للتتبع حتى العينة والجهاز"], ["مدة الإنجاز", "تُؤكَّد في عرض السعر"]],
      "industrial-equipment": [["الآلات", "مراكز تشغيل CNC · مكابس ثني"], ["التفاوتات", "موثقة لكل طراز"], ["المطابقة", "تُؤكَّد وثائق CE حسب الطراز والسوق"], ["شروط التسليم", "عرض سعر FOB / CIF عند الطلب (Incoterms 2020)"], ["خدمة ما بعد البيع", "برنامج قطع الغيار"]],
      trading: [["خطوط المنتجات", "لفائف فولاذية · مقاطع · مثبتات"], ["الفحص", "فحوص ما قبل الشحن متاحة"], ["المستندات", "حزمة تصدير كاملة لكل شحنة"], ["شروط التسليم", "وفق Incoterms 2020 ويُسعَّر حسب الوجهة"]],
      "construction-steel": [["التصنيع", "قص · لحام · طلاء"], ["التتبع", "شهادات مرتبطة برقم الصبة"], ["شهادات المواد", "وثائق EN 10204 3.1"], ["التسليم", "تغليف وترقيم حسب دفعات المشروع"]],
      "building-materials-precast": [["العناصر", "ألواح · بلاطات · قوالب مخصصة"], ["أحمال التصميم", "تُذكر لكل عنصر بوحدة kN/m²"], ["المعالجة", "دورة مضبوطة وموثقة"], ["مراقبة الجودة", "سجلات دفعات لكل عنصر"], ["التسليم", "حمولات مرتبة حسب تسلسل الموقع"]],
      "professional-services": [["التكليفات", "نطاق محدد كتابةً مع خيارات أتعاب ثابتة"], ["التقارير", "قائمة على الأدلة وبلغة واضحة"], ["لغات المراجعة", "الإنجليزية والإسبانية والتايلاندية والصينية والعربية"], ["الجدولة", "تُؤكَّد عند التكليف"]],
    },
  },
  fa: {
    title: "مشخصات و استانداردها",
    rows: {
      "engineering-testing": [["اعتباربخشی", "برای هر روش اعلام می‌شود؛ وضعیت ISO/IEC 17025 در پیش‌فاکتور تأیید می‌شود"], ["روش‌های آزمون", "بر حسب مورد ASTM · EN · ISO · GB"], ["گزارش‌ها", "قابل ردیابی تا نمونه و دستگاه"], ["مدت انجام", "در پیش‌فاکتور تأیید می‌شود"]],
      "industrial-equipment": [["ماشین‌آلات", "مراکز ماشین‌کاری CNC · خم‌کن ورق"], ["رواداری‌ها", "برای هر مدل مستند می‌شود"], ["انطباق", "مدارک CE بر اساس مدل و بازار تأیید می‌شود"], ["شرایط تحویل", "قیمت FOB / CIF بنا به درخواست (Incoterms 2020)"], ["پس از فروش", "برنامه قطعات یدکی"]],
      trading: [["خطوط محصول", "کلاف فولادی · مقاطع · بست‌ها"], ["بازرسی", "بازرسی پیش از ارسال امکان‌پذیر است"], ["اسناد", "بسته کامل اسناد صادرات برای هر محموله"], ["شرایط تحویل", "بر پایه Incoterms 2020 و قیمت‌گذاری بر حسب مقصد"]],
      "construction-steel": [["ساخت", "برش · جوشکاری · پوشش"], ["ردیابی", "گواهی‌ها با شماره ذوب پیوند دارند"], ["گواهی مواد", "مدارک EN 10204 3.1"], ["تحویل", "بسته‌بندی و نشانه‌گذاری بر اساس بخش‌های پروژه"]],
      "building-materials-precast": [["قطعات", "پانل · دال · قالب سفارشی"], ["بارهای طراحی", "برای هر قطعه بر حسب kN/m² اعلام می‌شود"], ["عمل‌آوری", "چرخه کنترل‌شده و مستند"], ["کنترل کیفیت", "سوابق بچ برای هر قطعه"], ["تحویل", "بارها به ترتیب نیاز کارگاه"]],
      "professional-services": [["مأموریت‌ها", "دامنه مکتوب با امکان حق‌الزحمه ثابت"], ["گزارش‌دهی", "مبتنی بر شواهد و با زبان روشن"], ["زبان‌های بازبینی", "انگلیسی، اسپانیایی، تایلندی، چینی، عربی"], ["زمان‌بندی", "هنگام عقد قرارداد تأیید می‌شود"]],
    },
  },
  ru: {
    title: "Характеристики и стандарты",
    rows: {
      "engineering-testing": [["Аккредитация", "Указывается по каждому методу; статус по ISO/IEC 17025 подтверждается в предложении"], ["Методы испытаний", "ASTM · EN · ISO · GB по применимости"], ["Протоколы", "Прослеживаются до образца и прибора"], ["Срок", "Подтверждается в предложении"]],
      "industrial-equipment": [["Оборудование", "Обрабатывающие центры с ЧПУ · листогибочные прессы"], ["Допуски", "Документируются по каждой модели"], ["Соответствие", "Документация CE подтверждается по модели и рынку"], ["Условия поставки", "Цена FOB / CIF по запросу (Incoterms 2020)"], ["Сервис", "Программа запасных частей"]],
      trading: [["Продуктовые линии", "Рулонная сталь · профили · крепёж"], ["Инспекция", "Возможна предотгрузочная проверка"], ["Документы", "Полный экспортный пакет на каждую отгрузку"], ["Условия поставки", "Incoterms 2020, цена по пункту назначения"]],
      "construction-steel": [["Изготовление", "Резка · сварка · покрытие"], ["Прослеживаемость", "Сертификаты привязаны к номеру плавки"], ["Сертификаты материала", "Документы по EN 10204 3.1"], ["Поставка", "Упаковка и маркировка по очередям проекта"]],
      "building-materials-precast": [["Элементы", "Панели · плиты · формы на заказ"], ["Расчётные нагрузки", "Указываются по элементам в kN/m²"], ["Твердение", "Контролируемый и документированный цикл"], ["Контроль качества", "Записи по партии для каждого элемента"], ["Поставка", "Отгрузки в порядке монтажа"]],
      "professional-services": [["Задания", "Объём фиксируется письменно, возможна фиксированная оплата"], ["Отчётность", "На основе фактов, простым языком"], ["Языки проверки", "Английский, испанский, тайский, китайский, арабский"], ["Сроки", "Подтверждаются при заключении договора"]],
    },
  },
  th: {
    title: "ข้อกำหนดและมาตรฐาน",
    rows: {
      "engineering-testing": [["การรับรองระบบ", "ระบุแยกตามวิธีทดสอบ และยืนยันสถานะ ISO/IEC 17025 ในใบเสนอราคา"], ["วิธีทดสอบ", "ASTM · EN · ISO · GB ตามที่เกี่ยวข้อง"], ["รายงาน", "ตรวจสอบย้อนกลับถึงตัวอย่างและเครื่องมือได้"], ["ระยะเวลา", "ยืนยันในใบเสนอราคา"]],
      "industrial-equipment": [["เครื่องจักร", "ศูนย์เครื่องจักร CNC · เครื่องพับโลหะ"], ["ค่าความคลาดเคลื่อน", "มีเอกสารระบุแยกตามรุ่น"], ["ความสอดคล้อง", "ยืนยันเอกสาร CE ตามรุ่นและตลาดปลายทาง"], ["เงื่อนไขส่งมอบ", "เสนอราคา FOB / CIF ตามคำขอ (Incoterms 2020)"], ["บริการหลังการขาย", "โปรแกรมอะไหล่"]],
      trading: [["กลุ่มสินค้า", "เหล็กม้วน · เหล็กรูปพรรณ · ตัวยึด"], ["การตรวจสอบ", "มีบริการตรวจสอบก่อนจัดส่ง"], ["เอกสาร", "ชุดเอกสารส่งออกครบถ้วนทุกการจัดส่ง"], ["เงื่อนไขส่งมอบ", "ตาม Incoterms 2020 เสนอราคาตามปลายทาง"]],
      "construction-steel": [["งานแปรรูป", "ตัด · เชื่อม · เคลือบผิว"], ["การตรวจสอบย้อนกลับ", "ใบรับรองเชื่อมโยงกับหมายเลขหลอม"], ["ใบรับรองวัสดุ", "เอกสาร EN 10204 3.1"], ["การส่งมอบ", "บรรจุและทำเครื่องหมายตามล็อตของโครงการ"]],
      "building-materials-precast": [["ชิ้นส่วน", "แผ่นผนัง · แผ่นพื้น · แม่พิมพ์สั่งทำ"], ["น้ำหนักออกแบบ", "ระบุแยกตามชิ้นส่วน หน่วย kN/m²"], ["การบ่ม", "รอบการบ่มที่ควบคุมและบันทึกไว้"], ["การควบคุมคุณภาพ", "บันทึกล็อตของทุกชิ้นส่วน"], ["การส่งมอบ", "จัดส่งตามลำดับงานหน้างาน"]],
      "professional-services": [["การว่าจ้าง", "กำหนดขอบเขตเป็นลายลักษณ์อักษร เลือกค่าบริการแบบคงที่ได้"], ["การรายงาน", "อ้างอิงหลักฐาน ใช้ภาษาเข้าใจง่าย"], ["ภาษาที่ตรวจทาน", "อังกฤษ สเปน ไทย จีน อาหรับ"], ["กำหนดเวลา", "ยืนยันเมื่อตกลงว่าจ้าง"]],
    },
  },
  pt: {
    title: "Especificações e normas",
    rows: {
      "engineering-testing": [["Acreditação", "Indicada por método; situação ISO/IEC 17025 confirmada na proposta"], ["Métodos de ensaio", "ASTM · EN · ISO · GB conforme aplicável"], ["Relatórios", "Rastreáveis à amostra e ao instrumento"], ["Prazo", "Confirmado na proposta"]],
      "industrial-equipment": [["Máquinas", "Centros de usinagem CNC · dobradeiras"], ["Tolerâncias", "Documentadas por modelo"], ["Conformidade", "Documentação CE confirmada por modelo e mercado"], ["Condições de entrega", "Cotação FOB / CIF sob consulta (Incoterms 2020)"], ["Pós-venda", "Programa de peças de reposição"]],
      trading: [["Linhas de produto", "Bobinas de aço · perfis · fixadores"], ["Inspeção", "Verificações pré-embarque disponíveis"], ["Documentos", "Pacote de exportação completo por embarque"], ["Condições de entrega", "Incoterms 2020, cotado por destino"]],
      "construction-steel": [["Fabricação", "Corte · soldagem · revestimento"], ["Rastreabilidade", "Certificados vinculados ao número da corrida"], ["Certificados de material", "Documentação EN 10204 3.1"], ["Entrega", "Embalagem e marcação por lote da obra"]],
      "building-materials-precast": [["Elementos", "Painéis · lajes · moldes sob medida"], ["Cargas de projeto", "Indicadas por elemento em kN/m²"], ["Cura", "Ciclo controlado e documentado"], ["Controle de qualidade", "Registros de lote por elemento"], ["Entrega", "Cargas na sequência da obra"]],
      "professional-services": [["Contratações", "Escopo por escrito, opções de preço fechado"], ["Relatórios", "Baseados em evidências, em linguagem clara"], ["Idiomas de revisão", "Inglês, espanhol, tailandês, chinês, árabe"], ["Cronograma", "Confirmado na contratação"]],
    },
  },
  fr: {
    title: "Spécifications et normes",
    rows: {
      "engineering-testing": [["Accréditation", "Précisée par méthode ; statut ISO/IEC 17025 confirmé au devis"], ["Méthodes d'essai", "ASTM · EN · ISO · GB selon le cas"], ["Rapports", "Traçables jusqu'à l'échantillon et l'instrument"], ["Délai", "Confirmé au devis"]],
      "industrial-equipment": [["Machines", "Centres d'usinage CNC · presses plieuses"], ["Tolérances", "Documentées par modèle"], ["Conformité", "Documentation CE confirmée selon le modèle et le marché"], ["Conditions de livraison", "Cotation FOB / CIF sur demande (Incoterms 2020)"], ["Après-vente", "Programme de pièces de rechange"]],
      trading: [["Gammes", "Bobines d'acier · profilés · fixations"], ["Inspection", "Contrôles avant expédition disponibles"], ["Documents", "Dossier export complet par expédition"], ["Conditions de livraison", "Incoterms 2020, prix selon la destination"]],
      "construction-steel": [["Fabrication", "Découpe · soudage · revêtement"], ["Traçabilité", "Certificats liés au numéro de coulée"], ["Certificats matière", "Documentation EN 10204 3.1"], ["Livraison", "Colisage et repérage par lot de chantier"]],
      "building-materials-precast": [["Éléments", "Panneaux · dalles · moules sur mesure"], ["Charges de calcul", "Indiquées par élément en kN/m²"], ["Cure", "Cycle maîtrisé et documenté"], ["Contrôle qualité", "Fiches de lot pour chaque élément"], ["Livraison", "Chargements dans l'ordre du chantier"]],
      "professional-services": [["Missions", "Périmètre écrit, forfaits possibles"], ["Rapports", "Fondés sur des preuves, en langage clair"], ["Langues de revue", "Anglais, espagnol, thaï, chinois, arabe"], ["Calendrier", "Confirmé à la commande"]],
    },
  },
  tr: {
    title: "Şartnameler ve standartlar",
    rows: {
      "engineering-testing": [["Akreditasyon", "Yönteme göre belirtilir; ISO/IEC 17025 durumu teklifte teyit edilir"], ["Test yöntemleri", "Uygulamaya göre ASTM · EN · ISO · GB"], ["Raporlar", "Numune ve cihaza kadar izlenebilir"], ["Süre", "Teklifte teyit edilir"]],
      "industrial-equipment": [["Makineler", "CNC işleme merkezleri · abkant presler"], ["Toleranslar", "Modele göre belgelenir"], ["Uygunluk", "CE belgeleri model ve pazara göre teyit edilir"], ["Teslim şartları", "Talep üzerine FOB / CIF teklifi (Incoterms 2020)"], ["Satış sonrası", "Yedek parça programı"]],
      trading: [["Ürün grupları", "Çelik rulolar · profiller · bağlantı elemanları"], ["Denetim", "Sevkiyat öncesi kontrol sağlanabilir"], ["Belgeler", "Her sevkiyat için eksiksiz ihracat dosyası"], ["Teslim şartları", "Incoterms 2020, varış yerine göre fiyatlandırılır"]],
      "construction-steel": [["İmalat", "Kesim · kaynak · kaplama"], ["İzlenebilirlik", "Döküm numarasına bağlı sertifikalar"], ["Malzeme sertifikaları", "EN 10204 3.1 belgeleri"], ["Teslimat", "Proje partilerine göre paketleme ve işaretleme"]],
      "building-materials-precast": [["Elemanlar", "Paneller · döşemeler · özel kalıplar"], ["Tasarım yükleri", "Her eleman için kN/m² olarak belirtilir"], ["Kür", "Kontrollü ve kayıtlı kür döngüsü"], ["Kalite kontrol", "Her eleman için parti kayıtları"], ["Teslimat", "Saha sırasına göre yükleme"]],
      "professional-services": [["Görevlendirmeler", "Kapsam yazılı belirlenir, sabit ücret seçeneği"], ["Raporlama", "Kanıta dayalı, sade dille"], ["İnceleme dilleri", "İngilizce, İspanyolca, Tayca, Çince, Arapça"], ["Takvim", "Anlaşma sırasında teyit edilir"]],
    },
  },
  ur: {
    title: "تصریحات اور معیارات",
    rows: {
      "engineering-testing": [["منظوری", "ہر طریقے کے لیے بیان کی جاتی ہے؛ ISO/IEC 17025 کی حیثیت کوٹیشن میں طے ہوتی ہے"], ["جانچ کے طریقے", "حسبِ ضرورت ASTM · EN · ISO · GB"], ["رپورٹس", "نمونے اور آلے تک قابلِ سراغ"], ["مدت", "کوٹیشن میں طے ہوتی ہے"]],
      "industrial-equipment": [["مشینیں", "CNC مشیننگ مراکز · پریس بریکس"], ["برداشت کی حدود", "ہر ماڈل کے لیے دستاویزی"], ["مطابقت", "CE دستاویزات ماڈل اور منڈی کے مطابق طے ہوتی ہیں"], ["ترسیل کی شرائط", "درخواست پر FOB / CIF کوٹیشن (Incoterms 2020)"], ["بعد از فروخت", "اسپیئر پارٹس پروگرام"]],
      trading: [["پروڈکٹ لائنیں", "اسٹیل کوائلز · سیکشنز · فاسٹنرز"], ["معائنہ", "ترسیل سے پہلے جانچ دستیاب"], ["دستاویزات", "ہر شپمنٹ کے لیے مکمل برآمدی دستاویزات"], ["ترسیل کی شرائط", "Incoterms 2020 کے تحت، منزل کے حساب سے قیمت"]],
      "construction-steel": [["تیاری", "کٹائی · ویلڈنگ · کوٹنگ"], ["سراغ پذیری", "سرٹیفکیٹس ہیٹ نمبر سے منسلک"], ["مواد کے سرٹیفکیٹس", "EN 10204 3.1 دستاویزات"], ["ترسیل", "پروجیکٹ کے مراحل کے مطابق پیکنگ اور نشان"]],
      "building-materials-precast": [["اجزاء", "پینلز · سلیب · خصوصی مولڈز"], ["ڈیزائن بوجھ", "ہر جزو کے لیے kN/m² میں بیان"], ["کیورنگ", "منظم اور ریکارڈ شدہ دور"], ["معیار کی نگرانی", "ہر جزو کا بیچ ریکارڈ"], ["ترسیل", "سائٹ کی ترتیب کے مطابق لوڈ"]],
      "professional-services": [["کام کی نوعیت", "دائرہ تحریری، مقررہ فیس کا اختیار"], ["رپورٹنگ", "شواہد پر مبنی، سادہ زبان میں"], ["جائزے کی زبانیں", "انگریزی، ہسپانوی، تھائی، چینی، عربی"], ["شیڈول", "معاہدے کے وقت طے ہوتا ہے"]],
    },
  },
  id: {
    title: "Spesifikasi dan standar",
    rows: {
      "engineering-testing": [["Akreditasi", "Dinyatakan per metode; status ISO/IEC 17025 dikonfirmasi saat penawaran"], ["Metode uji", "ASTM · EN · ISO · GB sesuai kebutuhan"], ["Laporan", "Tertelusur hingga sampel dan instrumen"], ["Waktu pengerjaan", "Dikonfirmasi saat penawaran"]],
      "industrial-equipment": [["Mesin", "Pusat permesinan CNC · mesin tekuk"], ["Toleransi", "Didokumentasikan per model"], ["Kesesuaian", "Dokumen CE dikonfirmasi per model dan pasar"], ["Syarat pengiriman", "Penawaran FOB / CIF sesuai permintaan (Incoterms 2020)"], ["Purnajual", "Program suku cadang"]],
      trading: [["Lini produk", "Gulungan baja · profil · pengencang"], ["Inspeksi", "Pemeriksaan pra-pengiriman tersedia"], ["Dokumen", "Paket ekspor lengkap untuk setiap pengiriman"], ["Syarat pengiriman", "Incoterms 2020, harga sesuai tujuan"]],
      "construction-steel": [["Fabrikasi", "Pemotongan · pengelasan · pelapisan"], ["Ketertelusuran", "Sertifikat terhubung ke nomor lebur"], ["Sertifikat material", "Dokumen EN 10204 3.1"], ["Pengiriman", "Pengemasan dan penandaan per lot proyek"]],
      "building-materials-precast": [["Elemen", "Panel · pelat · cetakan khusus"], ["Beban rencana", "Dinyatakan per elemen dalam kN/m²"], ["Perawatan beton", "Siklus terkendali dan tercatat"], ["Kendali mutu", "Catatan batch per elemen"], ["Pengiriman", "Muatan sesuai urutan pekerjaan lapangan"]],
      "professional-services": [["Penugasan", "Lingkup tertulis, tersedia biaya tetap"], ["Pelaporan", "Berbasis bukti, bahasa lugas"], ["Bahasa peninjauan", "Inggris, Spanyol, Thai, Mandarin, Arab"], ["Jadwal", "Dikonfirmasi saat penugasan"]],
    },
  },
  vi: {
    title: "Thông số và tiêu chuẩn",
    rows: {
      "engineering-testing": [["Công nhận", "Nêu theo từng phương pháp; tình trạng ISO/IEC 17025 được xác nhận khi báo giá"], ["Phương pháp thử", "ASTM · EN · ISO · GB tùy trường hợp"], ["Báo cáo", "Truy xuất được đến mẫu và thiết bị"], ["Thời gian thực hiện", "Xác nhận khi báo giá"]],
      "industrial-equipment": [["Máy móc", "Trung tâm gia công CNC · máy chấn"], ["Dung sai", "Có hồ sơ theo từng model"], ["Sự phù hợp", "Hồ sơ CE được xác nhận theo model và thị trường"], ["Điều kiện giao hàng", "Báo giá FOB / CIF theo yêu cầu (Incoterms 2020)"], ["Hậu mãi", "Chương trình phụ tùng"]],
      trading: [["Dòng sản phẩm", "Thép cuộn · thép hình · chốt buộc"], ["Kiểm tra", "Có kiểm tra trước khi giao"], ["Hồ sơ", "Bộ chứng từ xuất khẩu đầy đủ cho mỗi lô"], ["Điều kiện giao hàng", "Theo Incoterms 2020, báo giá theo điểm đến"]],
      "construction-steel": [["Gia công", "Cắt · hàn · phủ bề mặt"], ["Truy xuất nguồn gốc", "Chứng chỉ gắn với số mẻ"], ["Chứng chỉ vật liệu", "Hồ sơ EN 10204 3.1"], ["Giao hàng", "Đóng gói và đánh dấu theo lô công trình"]],
      "building-materials-precast": [["Cấu kiện", "Tấm tường · tấm sàn · khuôn theo yêu cầu"], ["Tải trọng thiết kế", "Nêu theo từng cấu kiện, đơn vị kN/m²"], ["Dưỡng hộ", "Chu trình được kiểm soát và ghi chép"], ["Kiểm soát chất lượng", "Hồ sơ lô cho từng cấu kiện"], ["Giao hàng", "Xếp chuyến theo trình tự thi công"]],
      "professional-services": [["Hợp đồng dịch vụ", "Phạm vi bằng văn bản, có phương án phí cố định"], ["Báo cáo", "Dựa trên bằng chứng, ngôn ngữ dễ hiểu"], ["Ngôn ngữ rà soát", "Anh, Tây Ban Nha, Thái, Trung, Ả Rập"], ["Lịch trình", "Xác nhận khi ký kết"]],
    },
  },
};

export function getDemoSpecs(locale: LocaleCode): DemoSpecs {
  return DEMO_SPECS[locale] ?? DEMO_SPECS.en;
}
