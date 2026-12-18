import type { LocaleCode } from "./i18n";

// Words of the sample enquiry form on the Contact page, in all 13 languages. The form is a local
// demonstration: it checks the required fields and shows the confirmation in the page, and nothing
// is sent or stored. The contact block holds obviously fictional example details.

export interface ContactCopy {
  formTitle: string;
  name: string;
  company: string;
  email: string;
  interest: string;
  interestAny: string;
  specs: string;
  specsHint: string;
  submit: string;
  sampleNote: string;
  errRequired: string;
  errEmail: string;
  successTitle: string;
  successBody: string;
  reset: string;
  asideTitle: string;
  emailLabel: string;
  phoneLabel: string;
  addressLabel: string;
  address: string;
}

export const EXAMPLE_EMAIL = "sales@example-brand.invalid";
export const EXAMPLE_PHONE = "+00 000 000 0000";

const row = (v: string[]): ContactCopy => {
  const [formTitle, name, company, email, interest, interestAny, specs, specsHint, submit, sampleNote, errRequired, errEmail, successTitle, successBody, reset, asideTitle, emailLabel, phoneLabel, addressLabel, address] = v;
  return { formTitle, name, company, email, interest, interestAny, specs, specsHint, submit, sampleNote, errRequired, errEmail, successTitle, successBody, reset, asideTitle, emailLabel, phoneLabel, addressLabel, address };
};

export const CONTACT_COPY: Record<LocaleCode, ContactCopy> = {
  en: row(["Send an enquiry", "Name", "Company", "Work email", "Product or service (optional)", "General enquiry", "Requirements / specifications", "Quantity, dimensions, standards, destination", "Send enquiry", "Sample form: nothing is sent or stored.", "Please fill in this field.", "Enter a valid email address.", "Thank you — sample enquiry received", "This is a demonstration: nothing was sent or stored. On a live website, enquiries go straight to the company's own business email or enquiry system.", "Start a new enquiry", "Sample contact details", "Email", "Phone", "Address", "Example Industrial Park, Sample City"]),
  es: row(["Envíe una consulta", "Nombre", "Empresa", "Correo de trabajo", "Producto o servicio (opcional)", "Consulta general", "Requisitos / especificaciones", "Cantidad, medidas, normas, destino", "Enviar consulta", "Formulario de muestra: no se envía ni se guarda nada.", "Complete este campo.", "Introduzca un correo válido.", "Gracias: consulta de muestra recibida", "Es una demostración: no se ha enviado ni guardado nada. En un sitio real, las consultas llegan directamente al correo o al sistema de atención de la empresa.", "Nueva consulta", "Datos de contacto de ejemplo", "Correo", "Teléfono", "Dirección", "Parque Industrial Ejemplo, Ciudad Muestra"]),
  zh: row(["发送询价", "姓名", "公司名称", "工作邮箱", "关注的产品或服务（选填）", "综合咨询", "需求与规格备注", "数量、尺寸、执行标准、目的地", "提交询价", "示例表单：不会发送或保存任何内容。", "请填写此项。", "请填写有效的邮箱地址。", "已收到示例询价", "这是样板演示：内容没有外发，也没有保存。正式上线后，询价将直连客户指定的企业邮箱或接待系统。", "再填一条", "示例联系信息", "邮箱", "电话", "地址", "示例市示例工业园"]),
  ar: row(["أرسل استفسارًا", "الاسم", "اسم الشركة", "بريد العمل", "المنتج أو الخدمة (اختياري)", "استفسار عام", "المتطلبات / المواصفات", "الكمية والأبعاد والمعايير والوجهة", "إرسال الاستفسار", "نموذج تجريبي: لا يُرسل أي شيء ولا يُحفظ.", "يرجى ملء هذا الحقل.", "أدخل بريدًا إلكترونيًا صحيحًا.", "شكرًا، تم استلام الاستفسار التجريبي", "هذا عرض تجريبي: لم يُرسل أي شيء ولم يُحفظ. في الموقع الفعلي تصل الاستفسارات مباشرة إلى بريد الشركة أو نظام الاستقبال الذي تحدده.", "استفسار جديد", "بيانات تواصل نموذجية", "البريد الإلكتروني", "الهاتف", "العنوان", "المجمع الصناعي النموذجي، مدينة المثال"]),
  fa: row(["ارسال استعلام", "نام", "نام شرکت", "ایمیل کاری", "محصول یا خدمت (اختیاری)", "استعلام کلی", "نیازها / مشخصات", "تعداد، ابعاد، استانداردها، مقصد", "ثبت استعلام", "فرم نمونه: چیزی ارسال یا ذخیره نمی‌شود.", "لطفاً این قسمت را پر کنید.", "یک نشانی ایمیل معتبر وارد کنید.", "سپاسگزاریم؛ استعلام نمونه دریافت شد", "این یک نمایش است: چیزی ارسال یا ذخیره نشد. در سایت واقعی، استعلام‌ها مستقیم به ایمیل یا سامانه پذیرش شرکت می‌رسد.", "استعلام جدید", "اطلاعات تماس نمونه", "ایمیل", "تلفن", "نشانی", "شهرک صنعتی نمونه، شهر مثال"]),
  ru: row(["Отправить запрос", "Имя", "Компания", "Рабочий e-mail", "Продукт или услуга (необязательно)", "Общий вопрос", "Требования / характеристики", "Количество, размеры, стандарты, пункт назначения", "Отправить запрос", "Образец формы: ничего не отправляется и не сохраняется.", "Заполните это поле.", "Введите корректный e-mail.", "Спасибо, пробный запрос принят", "Это демонстрация: ничего не отправлено и не сохранено. На рабочем сайте запросы поступают прямо на корпоративную почту или в систему приёма обращений.", "Новый запрос", "Пример контактных данных", "E-mail", "Телефон", "Адрес", "Промышленный парк «Пример», город Образец"]),
  th: row(["ส่งคำสอบถาม", "ชื่อ", "บริษัท", "อีเมลที่ทำงาน", "สินค้าหรือบริการ (ไม่บังคับ)", "สอบถามทั่วไป", "ความต้องการ / สเปก", "จำนวน ขนาด มาตรฐาน ปลายทาง", "ส่งคำสอบถาม", "แบบฟอร์มตัวอย่าง: ไม่มีการส่งหรือเก็บข้อมูล", "กรุณากรอกช่องนี้", "กรุณากรอกอีเมลให้ถูกต้อง", "ขอบคุณ ได้รับคำสอบถามตัวอย่างแล้ว", "นี่คือการสาธิต ไม่มีการส่งหรือเก็บข้อมูลใด ๆ บนเว็บไซต์จริง คำสอบถามจะส่งตรงถึงอีเมลธุรกิจหรือระบบรับเรื่องของบริษัท", "กรอกรายการใหม่", "ข้อมูลติดต่อตัวอย่าง", "อีเมล", "โทรศัพท์", "ที่อยู่", "นิคมอุตสาหกรรมตัวอย่าง เมืองตัวอย่าง"]),
  pt: row(["Envie uma consulta", "Nome", "Empresa", "E-mail de trabalho", "Produto ou serviço (opcional)", "Consulta geral", "Requisitos / especificações", "Quantidade, dimensões, normas, destino", "Enviar consulta", "Formulário de exemplo: nada é enviado nem guardado.", "Preencha este campo.", "Informe um e-mail válido.", "Obrigado: consulta de exemplo recebida", "Esta é uma demonstração: nada foi enviado nem guardado. Em um site real, as consultas vão direto para o e-mail ou o sistema de atendimento da empresa.", "Nova consulta", "Contatos de exemplo", "E-mail", "Telefone", "Endereço", "Parque Industrial Exemplo, Cidade Modelo"]),
  fr: row(["Envoyer une demande", "Nom", "Entreprise", "E-mail professionnel", "Produit ou service (facultatif)", "Demande générale", "Besoins / spécifications", "Quantité, dimensions, normes, destination", "Envoyer la demande", "Formulaire d'exemple : rien n'est envoyé ni conservé.", "Veuillez remplir ce champ.", "Saisissez une adresse e-mail valide.", "Merci, demande d'exemple reçue", "Ceci est une démonstration : rien n'a été envoyé ni conservé. Sur un site réel, les demandes arrivent directement dans la messagerie ou l'outil de réception de l'entreprise.", "Nouvelle demande", "Coordonnées d'exemple", "E-mail", "Téléphone", "Adresse", "Parc industriel Exemple, Ville Modèle"]),
  tr: row(["Talep gönderin", "Ad", "Şirket", "İş e-postası", "Ürün veya hizmet (isteğe bağlı)", "Genel talep", "Gereksinimler / özellikler", "Miktar, ölçüler, standartlar, varış yeri", "Talebi gönder", "Örnek form: hiçbir şey gönderilmez veya saklanmaz.", "Lütfen bu alanı doldurun.", "Geçerli bir e-posta adresi girin.", "Teşekkürler, örnek talep alındı", "Bu bir gösterimdir: hiçbir şey gönderilmedi veya saklanmadı. Gerçek sitede talepler doğrudan şirketin kurumsal e-postasına veya talep sistemine ulaşır.", "Yeni talep", "Örnek iletişim bilgileri", "E-posta", "Telefon", "Adres", "Örnek Sanayi Sitesi, Örnek Şehir"]),
  ur: row(["استفسار بھیجیں", "نام", "کمپنی", "دفتری ای میل", "پروڈکٹ یا خدمت (اختیاری)", "عمومی استفسار", "ضروریات / تصریحات", "مقدار، پیمائش، معیارات، منزل", "استفسار جمع کریں", "نمونہ فارم: کچھ بھی بھیجا یا محفوظ نہیں ہوتا۔", "براہ کرم یہ خانہ پُر کریں۔", "درست ای میل پتہ درج کریں۔", "شکریہ، نمونہ استفسار موصول ہوا", "یہ ایک مظاہرہ ہے: کچھ بھی بھیجا یا محفوظ نہیں کیا گیا۔ اصل ویب سائٹ پر استفسارات براہِ راست کمپنی کی ای میل یا استقبالیہ نظام تک پہنچتے ہیں۔", "نیا استفسار", "نمونہ رابطہ معلومات", "ای میل", "فون", "پتہ", "نمونہ صنعتی علاقہ، مثالی شہر"]),
  id: row(["Kirim pertanyaan", "Nama", "Perusahaan", "Email kerja", "Produk atau layanan (opsional)", "Pertanyaan umum", "Kebutuhan / spesifikasi", "Jumlah, ukuran, standar, tujuan", "Kirim", "Formulir contoh: tidak ada yang dikirim atau disimpan.", "Harap isi kolom ini.", "Masukkan alamat email yang valid.", "Terima kasih, pertanyaan contoh diterima", "Ini hanya demonstrasi: tidak ada yang dikirim atau disimpan. Di situs sebenarnya, pertanyaan langsung masuk ke email bisnis atau sistem penerimaan perusahaan.", "Isi yang baru", "Contoh informasi kontak", "Email", "Telepon", "Alamat", "Kawasan Industri Contoh, Kota Sampel"]),
  vi: row(["Gửi yêu cầu", "Họ tên", "Công ty", "Email công việc", "Sản phẩm hoặc dịch vụ (không bắt buộc)", "Yêu cầu chung", "Nhu cầu / thông số", "Số lượng, kích thước, tiêu chuẩn, điểm đến", "Gửi yêu cầu", "Biểu mẫu minh họa: không gửi và không lưu nội dung nào.", "Vui lòng điền mục này.", "Nhập địa chỉ email hợp lệ.", "Cảm ơn, đã nhận yêu cầu minh họa", "Đây là bản minh họa: không có nội dung nào được gửi hay lưu lại. Trên website thật, yêu cầu được chuyển thẳng đến email doanh nghiệp hoặc hệ thống tiếp nhận của công ty.", "Gửi yêu cầu khác", "Thông tin liên hệ mẫu", "Email", "Điện thoại", "Địa chỉ", "Khu công nghiệp Mẫu, Thành phố Ví dụ"]),
};

export function getContactCopy(locale: LocaleCode): ContactCopy {
  return CONTACT_COPY[locale] ?? CONTACT_COPY.en;
}
