import type { LocaleCode } from "./i18n";

// The words of the v2 entries, the short enquiry and the two disclosures (who runs the site,
// what the web address search sends). One file, so every locale is checked together.
// `{price}` is replaced with the USD starting price from cart.ts.

export interface V2Words {
  viewSample: string;
  freePreview: string;
  fromNav: string; // top bar
  fromBar: string; // phone bar, shorter
  enquiryLead: string;
  langIncluded: string; // shown beside the two add-a-language prices
  domainSent: string; // shown before the web address search is used
  privWhoH: string;
  privLookupH: string;
  privLookup: string;
  privWa: string; // under the heading "WhatsApp"
}

const V2_WORDS: Record<LocaleCode, V2Words> = {
  en: {
    viewSample: "View sample", freePreview: "Free preview", fromNav: "Website from {price}", fromBar: "From {price}",
    enquiryLead: "Send your company name and pick a look. Product list, logo and photos can follow later.",
    langIncluded: "Your local language is already included, Arabic too. These two prices apply only to extra languages.",
    domainSent: "The brand word, filled in from your company name, is sent to Cloudflare’s domain registrar to check availability.",
    privWhoH: "Who runs this site", privLookupH: "Web address search",
    privLookup: "When you search for a new web address, the brand word (filled in from your company name) is sent to Cloudflare’s registrar service to check availability. Nothing is registered or bought.",
    privWa: "If you message us on WhatsApp, we receive your number, profile name and what you send, and use them only to answer you. WhatsApp (Meta) processes the messages under its own privacy terms.",
  },
  es: {
    viewSample: "Ver muestra", freePreview: "Vista previa gratis", fromNav: "Sitio web desde {price}", fromBar: "Desde {price}",
    enquiryLead: "Envíe el nombre de su empresa y elija un diseño. La lista de productos, el logotipo y las fotos pueden llegar después.",
    langIncluded: "Su idioma local ya está incluido, también el árabe. Estos dos precios solo se aplican a idiomas adicionales.",
    domainSent: "La palabra de marca, tomada del nombre de su empresa, se envía al registrador de dominios de Cloudflare para comprobar la disponibilidad.",
    privWhoH: "Quién gestiona este sitio", privLookupH: "Búsqueda de dirección web",
    privLookup: "Cuando busca una dirección nueva, la palabra de marca (tomada del nombre de su empresa) se envía al servicio de registro de Cloudflare para comprobar la disponibilidad. No se registra ni se compra nada.",
    privWa: "Si nos escribe por WhatsApp, recibimos su número, el nombre de su perfil y lo que envíe, y los usamos solo para responderle. WhatsApp (Meta) trata los mensajes según sus propias condiciones de privacidad.",
  },
  zh: {
    viewSample: "查看样站", freePreview: "免费预览", fromNav: "建站 {price} 起", fromBar: "{price} 起",
    enquiryLead: "发来公司名称、选一个风格即可。产品清单、Logo 和照片可以之后再补。",
    langIncluded: "本地语言已包含在内（阿拉伯语也一样）。这两档价格只针对额外增加的语言。",
    domainSent: "品牌词（默认取自您的公司名称）会发送给 Cloudflare 域名注册服务，查询能否注册。",
    privWhoH: "本站运营方", privLookupH: "网站地址查询",
    privLookup: "查找新网站地址时，品牌词（默认取自您的公司名称）会发送到 Cloudflare 域名注册服务查询能否注册。不会注册或购买任何域名。",
    privWa: "如果您通过 WhatsApp 联系我们，我们会收到您的号码、账号名称和发送的内容，仅用于回复您。WhatsApp（Meta）按其自身的隐私条款处理这些消息。",
  },
  ar: {
    viewSample: "عرض النموذج", freePreview: "معاينة مجانية", fromNav: "موقع من {price}", fromBar: "من {price}",
    enquiryLead: "أرسل اسم شركتك واختر الشكل. يمكن إرسال قائمة المنتجات والشعار والصور لاحقًا.",
    langIncluded: "لغتك المحلية مشمولة في السعر، والعربية كذلك. هذان السعران للغات الإضافية فقط.",
    domainSent: "تُرسل كلمة العلامة (المأخوذة من اسم شركتك) إلى خدمة تسجيل النطاقات في Cloudflare للتحقق من توفرها.",
    privWhoH: "الجهة المشغّلة للموقع", privLookupH: "البحث عن عنوان الموقع",
    privLookup: "عند البحث عن عنوان جديد، تُرسل كلمة العلامة (المأخوذة من اسم شركتك) إلى خدمة تسجيل النطاقات في Cloudflare للتحقق من التوفر. لا يتم تسجيل أو شراء أي شيء.",
    privWa: "إذا راسلتنا عبر WhatsApp فإننا نستلم رقمك واسم حسابك وما ترسله، ونستخدمها للرد عليك فقط. وتعالج WhatsApp (Meta) الرسائل وفق شروط الخصوصية الخاصة بها.",
  },
  fa: {
    viewSample: "دیدن نمونه", freePreview: "پیش‌نمایش رایگان", fromNav: "وب‌سایت از {price}", fromBar: "از {price}",
    enquiryLead: "نام شرکت را بفرستید و یک ظاهر انتخاب کنید. فهرست محصولات، لوگو و عکس‌ها را می‌توانید بعداً بفرستید.",
    langIncluded: "زبان محلی شما در قیمت پایه هست، عربی هم. این دو قیمت فقط برای زبان‌های اضافه است.",
    domainSent: "واژهٔ برند (برگرفته از نام شرکت شما) برای بررسی آزاد بودن به سرویس ثبت دامنهٔ Cloudflare فرستاده می‌شود.",
    privWhoH: "گردانندهٔ این سایت", privLookupH: "جست‌وجوی نشانی سایت",
    privLookup: "هنگام جست‌وجوی نشانی تازه، واژهٔ برند (برگرفته از نام شرکت شما) برای بررسی آزاد بودن به سرویس ثبت دامنهٔ Cloudflare فرستاده می‌شود. چیزی ثبت یا خریده نمی‌شود.",
    privWa: "اگر از طریق WhatsApp به ما پیام دهید، شماره، نام نمایه و آنچه می‌فرستید را دریافت می‌کنیم و فقط برای پاسخ دادن به شما استفاده می‌کنیم. WhatsApp (Meta) پیام‌ها را طبق شرایط حریم خصوصی خود پردازش می‌کند.",
  },
  ru: {
    viewSample: "Смотреть пример", freePreview: "Бесплатное демо", fromNav: "Сайт от {price}", fromBar: "От {price}",
    enquiryLead: "Пришлите название компании и выберите стиль. Список продукции, логотип и фото можно прислать позже.",
    langIncluded: "Ваш местный язык уже входит в цену, арабский тоже. Эти две цены — только за дополнительные языки.",
    domainSent: "Слово бренда (из названия вашей компании) отправляется регистратору доменов Cloudflare для проверки доступности.",
    privWhoH: "Кто управляет сайтом", privLookupH: "Поиск адреса сайта",
    privLookup: "При поиске нового адреса слово бренда (из названия вашей компании) отправляется в службу регистрации доменов Cloudflare для проверки доступности. Ничего не регистрируется и не покупается.",
    privWa: "Если вы пишете нам в WhatsApp, мы получаем ваш номер, имя профиля и то, что вы отправляете, и используем это только для ответа. WhatsApp (Meta) обрабатывает сообщения по собственным правилам конфиденциальности.",
  },
  th: {
    viewSample: "ดูเว็บตัวอย่าง", freePreview: "ตัวอย่างฟรี", fromNav: "เว็บไซต์เริ่ม {price}", fromBar: "เริ่ม {price}",
    enquiryLead: "ส่งชื่อบริษัทแล้วเลือกสไตล์ รายการสินค้า โลโก้ และรูปภาพส่งตามมาภายหลังได้",
    langIncluded: "ภาษาท้องถิ่นของคุณรวมอยู่แล้ว รวมถึงภาษาอาหรับ สองราคานี้คิดเฉพาะภาษาที่เพิ่ม",
    domainSent: "คำแบรนด์ (ดึงจากชื่อบริษัทของคุณ) จะถูกส่งไปยังบริการจดโดเมนของ Cloudflare เพื่อตรวจว่าว่างหรือไม่",
    privWhoH: "ผู้ดำเนินการเว็บไซต์", privLookupH: "การค้นหาที่อยู่เว็บ",
    privLookup: "เมื่อคุณค้นหาที่อยู่เว็บใหม่ คำแบรนด์ (ดึงจากชื่อบริษัทของคุณ) จะถูกส่งไปยังบริการจดโดเมนของ Cloudflare เพื่อตรวจว่าว่างหรือไม่ ไม่มีการจดหรือซื้อใด ๆ",
    privWa: "หากคุณส่งข้อความถึงเราทาง WhatsApp เราจะได้รับหมายเลข ชื่อโปรไฟล์ และสิ่งที่คุณส่ง และใช้เพื่อตอบกลับคุณเท่านั้น WhatsApp (Meta) ประมวลผลข้อความตามข้อกำหนดความเป็นส่วนตัวของตนเอง",
  },
  pt: {
    viewSample: "Ver exemplo", freePreview: "Prévia grátis", fromNav: "Site a partir de {price}", fromBar: "Desde {price}",
    enquiryLead: "Envie o nome da empresa e escolha um visual. A lista de produtos, o logotipo e as fotos podem vir depois.",
    langIncluded: "O seu idioma local já está incluído, o árabe também. Estes dois preços valem apenas para idiomas adicionais.",
    domainSent: "A palavra da marca, tirada do nome da empresa, é enviada à registradora de domínios da Cloudflare para verificar a disponibilidade.",
    privWhoH: "Quem opera este site", privLookupH: "Busca de endereço do site",
    privLookup: "Ao procurar um endereço novo, a palavra da marca (tirada do nome da empresa) é enviada ao serviço de registro da Cloudflare para verificar a disponibilidade. Nada é registrado nem comprado.",
    privWa: "Se nos escrever pelo WhatsApp, recebemos o seu número, o nome do perfil e o que enviar, e usamos apenas para lhe responder. O WhatsApp (Meta) trata as mensagens segundo os seus próprios termos de privacidade.",
  },
  fr: {
    viewSample: "Voir l’exemple", freePreview: "Aperçu gratuit", fromNav: "Site web dès {price}", fromBar: "Dès {price}",
    enquiryLead: "Envoyez le nom de votre entreprise et choisissez un style. La liste des produits, le logo et les photos peuvent suivre plus tard.",
    langIncluded: "Votre langue locale est déjà comprise, l’arabe aussi. Ces deux tarifs ne concernent que les langues ajoutées.",
    domainSent: "Le mot de marque, repris du nom de votre entreprise, est envoyé au bureau d’enregistrement de Cloudflare pour vérifier sa disponibilité.",
    privWhoH: "Qui exploite ce site", privLookupH: "Recherche d’adresse web",
    privLookup: "Quand vous cherchez une nouvelle adresse, le mot de marque (repris du nom de votre entreprise) est envoyé au service d’enregistrement de Cloudflare pour vérifier sa disponibilité. Rien n’est enregistré ni acheté.",
    privWa: "Si vous nous écrivez sur WhatsApp, nous recevons votre numéro, votre nom de profil et ce que vous envoyez, et ne les utilisons que pour vous répondre. WhatsApp (Meta) traite les messages selon ses propres conditions de confidentialité.",
  },
  tr: {
    viewSample: "Örneği gör", freePreview: "Ücretsiz önizleme", fromNav: "Web sitesi {price} ve üzeri", fromBar: "{price}+",
    enquiryLead: "Şirket adınızı gönderin ve bir görünüm seçin. Ürün listesi, logo ve fotoğraflar sonra gelebilir.",
    langIncluded: "Yerel diliniz fiyata dâhildir, Arapça da. Bu iki fiyat yalnızca ek diller içindir.",
    domainSent: "Marka sözcüğü (şirket adınızdan alınır), uygunluk kontrolü için Cloudflare’in alan adı kayıt hizmetine gönderilir.",
    privWhoH: "Siteyi kim işletiyor", privLookupH: "Web adresi arama",
    privLookup: "Yeni bir adres aradığınızda marka sözcüğü (şirket adınızdan alınır), uygunluk kontrolü için Cloudflare’in kayıt hizmetine gönderilir. Hiçbir şey kaydedilmez veya satın alınmaz.",
    privWa: "Bize WhatsApp’tan yazarsanız numaranızı, profil adınızı ve gönderdiklerinizi alır, yalnızca size yanıt vermek için kullanırız. WhatsApp (Meta) mesajları kendi gizlilik koşullarına göre işler.",
  },
  ur: {
    viewSample: "نمونہ دیکھیں", freePreview: "مفت پیشگی جھلک", fromNav: "ویب سائٹ {price} سے", fromBar: "{price} سے",
    enquiryLead: "اپنی کمپنی کا نام بھیجیں اور ایک انداز چنیں۔ مصنوعات کی فہرست، لوگو اور تصاویر بعد میں بھیجی جا سکتی ہیں۔",
    langIncluded: "آپ کی مقامی زبان قیمت میں شامل ہے، عربی بھی۔ یہ دو قیمتیں صرف اضافی زبانوں کے لیے ہیں۔",
    domainSent: "برانڈ کا لفظ (کمپنی کے نام سے) دستیابی دیکھنے کے لیے Cloudflare کی ڈومین رجسٹرار سروس کو بھیجا جاتا ہے۔",
    privWhoH: "سائٹ کون چلاتا ہے", privLookupH: "ویب پتے کی تلاش",
    privLookup: "نیا پتہ تلاش کرتے وقت برانڈ کا لفظ (کمپنی کے نام سے) دستیابی دیکھنے کے لیے Cloudflare کی رجسٹرار سروس کو بھیجا جاتا ہے۔ کچھ رجسٹر یا خریدا نہیں جاتا۔",
    privWa: "اگر آپ ہمیں WhatsApp پر پیغام بھیجیں تو ہمیں آپ کا نمبر، پروفائل کا نام اور بھیجا گیا مواد ملتا ہے، جو صرف آپ کو جواب دینے کے لیے استعمال ہوتا ہے۔ WhatsApp (Meta) پیغامات اپنی رازداری کی شرائط کے مطابق پروسیس کرتا ہے۔",
  },
  id: {
    viewSample: "Lihat contoh", freePreview: "Pratinjau gratis", fromNav: "Situs web mulai {price}", fromBar: "Mulai {price}",
    enquiryLead: "Kirim nama perusahaan dan pilih tampilan. Daftar produk, logo, dan foto bisa menyusul.",
    langIncluded: "Bahasa lokal Anda sudah termasuk, bahasa Arab juga. Dua harga ini hanya untuk bahasa tambahan.",
    domainSent: "Kata merek (diambil dari nama perusahaan) dikirim ke registrar domain Cloudflare untuk memeriksa ketersediaan.",
    privWhoH: "Pengelola situs ini", privLookupH: "Pencarian alamat situs",
    privLookup: "Saat Anda mencari alamat baru, kata merek (diambil dari nama perusahaan) dikirim ke layanan registrar Cloudflare untuk memeriksa ketersediaan. Tidak ada yang didaftarkan atau dibeli.",
    privWa: "Jika Anda mengirim pesan lewat WhatsApp, kami menerima nomor, nama profil, dan isi yang Anda kirim, dan memakainya hanya untuk membalas Anda. WhatsApp (Meta) memproses pesan menurut ketentuan privasinya sendiri.",
  },
  vi: {
    viewSample: "Xem mẫu", freePreview: "Demo miễn phí", fromNav: "Website từ {price}", fromBar: "Từ {price}",
    enquiryLead: "Gửi tên công ty và chọn một giao diện. Danh sách sản phẩm, logo và hình ảnh có thể gửi sau.",
    langIncluded: "Ngôn ngữ địa phương đã có trong giá, kể cả tiếng Ả Rập. Hai mức giá này chỉ áp dụng cho ngôn ngữ thêm.",
    domainSent: "Từ khóa thương hiệu (lấy từ tên công ty) được gửi tới dịch vụ đăng ký tên miền của Cloudflare để kiểm tra còn trống hay không.",
    privWhoH: "Đơn vị vận hành website", privLookupH: "Tìm địa chỉ website",
    privLookup: "Khi bạn tìm địa chỉ mới, từ khóa thương hiệu (lấy từ tên công ty) được gửi tới dịch vụ đăng ký của Cloudflare để kiểm tra còn trống hay không. Không đăng ký hay mua gì cả.",
    privWa: "Nếu bạn nhắn cho chúng tôi qua WhatsApp, chúng tôi nhận được số điện thoại, tên hồ sơ và nội dung bạn gửi, và chỉ dùng để trả lời bạn. WhatsApp (Meta) xử lý tin nhắn theo điều khoản quyền riêng tư của họ.",
  },
};

export function getV2Words(locale: LocaleCode): V2Words {
  return V2_WORDS[locale] ?? V2_WORDS.en;
}

/** The starting price inside a label, kept left-to-right in right-to-left text. */
export function withPrice(label: string, price: string): string {
  return label.replace("{price}", `\u2066${price}\u2069`);
}
