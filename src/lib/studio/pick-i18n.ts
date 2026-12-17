import type { LocaleCode } from "./i18n";

// Copy for the tick-to-choose pricing view: the optional extras a visitor can tick
// and the plain-language notes for buyers who have never built a website. Kept in
// its own small file so the parity test (scripts/studio/test-r23-pick-and-language.mjs)
// can check all 13 locales on their own. No prices live here: ticking an extra adds
// nothing to any amount, every item is quoted in writing.

export interface PickDict {
  addT: string; addTpl: string; addBro: string; addVid: string; addLang: string; addNote: string;
  easyT: string; easy1: string; easy2: string; easy3: string;
  sumT: string;
}

const PICK: Record<LocaleCode, PickDict> = {
  en: {
    addT: "Add what you need", addTpl: "Build on the template I chose", addBro: "Brochure / catalogue", addVid: "Promo video", addLang: "Extra languages",
    addNote: "Ticking adds no price here. We quote every item in writing.",
    easyT: "Before you start, in plain words",
    easy1: "A domain is your web address (like yourcompany.com). You register and renew it separately, in your name; we connect it for you. No domain yet? Just tell us.",
    easy2: "Hosting, business email and other online accounts are paid to their providers and are not in the price. Each one is named in your written quote.",
    easy3: "Please gather your logo, product photos and details. We build the pages from them; new photo or video shoots are not included.",
    sumT: "Your pick",
  },
  es: {
    addT: "Añada lo que necesite", addTpl: "Basar el sitio en la plantilla elegida", addBro: "Folleto / catálogo", addVid: "Vídeo promocional", addLang: "Idiomas adicionales",
    addNote: "Marcar no suma ningún precio aquí. Cotizamos cada elemento por escrito.",
    easyT: "Antes de empezar, en palabras sencillas",
    easy1: "El dominio es la dirección de su web (como suempresa.com). Se registra y se renueva aparte, a su nombre; nosotros lo conectamos. ¿Aún no tiene uno? Solo díganoslo.",
    easy2: "El alojamiento, el correo empresarial y otras cuentas en línea se pagan a sus proveedores y no están en el precio. Cada uno se indica en su cotización escrita.",
    easy3: "Reúna su logotipo, fotos de producto y datos. Montamos las páginas con ellos; las sesiones nuevas de fotos o vídeo no están incluidas.",
    sumT: "Su selección",
  },
  zh: {
    addT: "按需勾选", addTpl: "按我选的模板来做", addBro: "宣传册 / 产品目录", addVid: "宣传视频", addLang: "更多语言",
    addNote: "勾选不会在此增加价格，每一项都以书面报价为准。",
    easyT: "开始前，先用大白话说清楚",
    easy1: "域名就是您网站的地址（如 yourcompany.com）。需要另外注册、每年续费，用您自己的名义；我们帮您连接上线。还没有域名？告诉我们就行。",
    easy2: "主机、企业邮箱和其他线上账号由对应服务商收费，不含在价格内；每一项都会写在书面报价里。",
    easy3: "请准备好公司标志、产品照片和资料，我们用它们搭建页面；新拍摄照片或视频不包含在内。",
    sumT: "您的选择",
  },
  ar: {
    addT: "أضف ما تحتاجه", addTpl: "ابنِ الموقع على القالب الذي اخترته", addBro: "بروشور / كتالوج", addVid: "فيديو ترويجي", addLang: "لغات إضافية",
    addNote: "التحديد لا يضيف سعراً هنا. نسعّر كل بند كتابياً.",
    easyT: "قبل أن نبدأ، بكلمات بسيطة",
    easy1: "النطاق (الدومين) هو عنوان موقعك (مثل yourcompany.com). يُسجَّل ويُجدَّد كل عام بشكل منفصل وباسمك، ونحن نربطه بالموقع. ليس لديك نطاق بعد؟ أخبرنا فقط.",
    easy2: "الاستضافة والبريد الإلكتروني للأعمال وأي حسابات إلكترونية أخرى تُدفع لمزوّديها ولا يشملها السعر. يُذكر كل بند في عرض السعر الكتابي.",
    easy3: "يُرجى تجهيز الشعار وصور المنتجات والبيانات. نبني الصفحات منها؛ ولا يشمل السعر تصوير صور أو فيديو جديد.",
    sumT: "اختيارك",
  },
  fa: {
    addT: "آنچه لازم دارید را اضافه کنید", addTpl: "بر پایهٔ قالبی که انتخاب کردم", addBro: "بروشور / کاتالوگ", addVid: "ویدیوی تبلیغاتی", addLang: "زبان‌های بیشتر",
    addNote: "علامت‌زدن در اینجا قیمتی اضافه نمی‌کند. هر مورد را کتبی قیمت‌گذاری می‌کنیم.",
    easyT: "پیش از شروع، به زبان ساده",
    easy1: "دامنه همان نشانی وب‌سایت شماست (مثل yourcompany.com). جداگانه و به نام شما ثبت و هر سال تمدید می‌شود؛ اتصال آن را ما انجام می‌دهیم. هنوز دامنه ندارید؟ فقط به ما بگویید.",
    easy2: "هاست، ایمیل سازمانی و دیگر حساب‌های آنلاین را به ارائه‌دهندگانشان می‌پردازید و در قیمت نیستند. هر مورد در پیشنهاد قیمت کتبی ذکر می‌شود.",
    easy3: "لطفاً لوگو، عکس محصولات و اطلاعات را آماده کنید. صفحه‌ها را از روی آن‌ها می‌سازیم؛ عکاسی یا فیلم‌برداری جدید شامل نیست.",
    sumT: "انتخاب شما",
  },
  ru: {
    addT: "Добавьте нужное", addTpl: "Сделать на выбранном мной шаблоне", addBro: "Брошюра / каталог", addVid: "Рекламный ролик", addLang: "Дополнительные языки",
    addNote: "Отметки не добавляют цену. Каждый пункт мы оцениваем письменно.",
    easyT: "Перед началом — простыми словами",
    easy1: "Домен — это адрес вашего сайта (например, yourcompany.com). Он регистрируется и продлевается отдельно, на ваше имя; подключаем его мы. Домена ещё нет? Просто скажите нам.",
    easy2: "Хостинг, корпоративная почта и другие онлайн-аккаунты оплачиваются их поставщикам и в цену не входят. Каждый пункт указан в письменном предложении.",
    easy3: "Подготовьте логотип, фото продукции и данные. Страницы мы соберём из них; новая фото- или видеосъёмка не входит.",
    sumT: "Ваш выбор",
  },
  th: {
    addT: "เพิ่มสิ่งที่คุณต้องการ", addTpl: "ทำตามเทมเพลตที่ฉันเลือก", addBro: "โบรชัวร์ / แคตตาล็อก", addVid: "วิดีโอโปรโมต", addLang: "ภาษาเพิ่มเติม",
    addNote: "การติ๊กเลือกไม่ได้บวกราคาที่นี่ เราจะเสนอราคาแต่ละรายการเป็นลายลักษณ์อักษร",
    easyT: "ก่อนเริ่ม อธิบายแบบเข้าใจง่าย",
    easy1: "โดเมนคือที่อยู่เว็บไซต์ของคุณ (เช่น yourcompany.com) ต้องจดทะเบียนและต่ออายุทุกปีแยกต่างหากในนามของคุณ เราช่วยเชื่อมต่อให้ ยังไม่มีโดเมน? บอกเราได้เลย",
    easy2: "โฮสติ้ง อีเมลธุรกิจ และบัญชีออนไลน์อื่น ๆ จ่ายให้ผู้ให้บริการโดยตรงและไม่รวมในราคา เราระบุแต่ละรายการไว้ในใบเสนอราคาเป็นลายลักษณ์อักษร",
    easy3: "โปรดเตรียมโลโก้ รูปสินค้า และข้อมูล เราจะสร้างหน้าเว็บจากสิ่งเหล่านี้ ไม่รวมการถ่ายภาพหรือวิดีโอใหม่",
    sumT: "ที่คุณเลือก",
  },
  pt: {
    addT: "Adicione o que precisa", addTpl: "Usar o modelo que escolhi", addBro: "Brochura / catálogo", addVid: "Vídeo promocional", addLang: "Idiomas adicionais",
    addNote: "Marcar não soma preço aqui. Orçamos cada item por escrito.",
    easyT: "Antes de começar, em palavras simples",
    easy1: "O domínio é o endereço do seu site (como suaempresa.com). É registrado e renovado à parte, em seu nome; nós fazemos a conexão. Ainda não tem um? É só nos avisar.",
    easy2: "Hospedagem, e-mail corporativo e outras contas online são pagos aos respectivos fornecedores e não estão no preço. Cada item consta no seu orçamento por escrito.",
    easy3: "Reúna seu logotipo, fotos de produtos e informações. Montamos as páginas a partir deles; novas sessões de foto ou vídeo não estão incluídas.",
    sumT: "Sua seleção",
  },
  fr: {
    addT: "Ajoutez ce dont vous avez besoin", addTpl: "Utiliser le modèle que j’ai choisi", addBro: "Brochure / catalogue", addVid: "Vidéo promotionnelle", addLang: "Langues supplémentaires",
    addNote: "Cocher n’ajoute aucun prix ici. Chaque élément est chiffré par écrit.",
    easyT: "Avant de commencer, en termes simples",
    easy1: "Le nom de domaine est l’adresse de votre site (comme votreentreprise.com). Il s’enregistre et se renouvelle chaque année séparément, à votre nom ; nous le connectons pour vous. Pas encore de domaine ? Dites-le-nous.",
    easy2: "L’hébergement, la messagerie professionnelle et les autres comptes en ligne sont réglés à leurs fournisseurs et ne sont pas dans le prix. Chacun figure dans votre devis écrit.",
    easy3: "Rassemblez votre logo, vos photos produits et vos informations. Nous construisons les pages à partir de ces éléments ; les nouvelles prises de vues photo ou vidéo ne sont pas incluses.",
    sumT: "Votre sélection",
  },
  tr: {
    addT: "İhtiyacınız olanı ekleyin", addTpl: "Seçtiğim şablonu temel al", addBro: "Broşür / katalog", addVid: "Tanıtım videosu", addLang: "Ek diller",
    addNote: "İşaretlemek burada fiyat eklemez. Her kalemi yazılı olarak teklif ederiz.",
    easyT: "Başlamadan önce, sade bir dille",
    easy1: "Alan adı, web sitenizin adresidir (ör. sirketiniz.com). Ayrıca, sizin adınıza kaydedilir ve her yıl yenilenir; bağlantısını biz yaparız. Henüz alan adınız yok mu? Bize söylemeniz yeterli.",
    easy2: "Barındırma, kurumsal e-posta ve diğer çevrimiçi hesaplar ilgili sağlayıcılara ödenir, fiyata dahil değildir. Her biri yazılı teklifinizde belirtilir.",
    easy3: "Logonuzu, ürün fotoğraflarınızı ve bilgilerinizi hazırlayın. Sayfaları bunlardan oluştururuz; yeni fotoğraf veya video çekimi dahil değildir.",
    sumT: "Seçiminiz",
  },
  ur: {
    addT: "جو درکار ہو شامل کریں", addTpl: "میرے منتخب کردہ ٹیمپلیٹ پر بنائیں", addBro: "بروشر / کیٹلاگ", addVid: "تشہیری ویڈیو", addLang: "اضافی زبانیں",
    addNote: "نشان لگانے سے یہاں کوئی قیمت شامل نہیں ہوتی۔ ہر چیز کی قیمت تحریری طور پر بتائی جاتی ہے۔",
    easyT: "شروع سے پہلے، آسان الفاظ میں",
    easy1: "ڈومین آپ کی ویب سائٹ کا پتہ ہے (جیسے yourcompany.com)۔ یہ الگ سے آپ کے نام پر رجسٹر ہوتا ہے اور ہر سال ری نیو کیا جاتا ہے؛ اسے جوڑنا ہمارا کام ہے۔ ابھی ڈومین نہیں ہے؟ بس ہمیں بتا دیں۔",
    easy2: "ہوسٹنگ، کاروباری ای میل اور دیگر آن لائن اکاؤنٹس کی ادائیگی متعلقہ فراہم کنندگان کو ہوتی ہے اور یہ قیمت میں شامل نہیں۔ ہر ایک کا ذکر آپ کے تحریری کوٹیشن میں ہوگا۔",
    easy3: "براہِ کرم لوگو، مصنوعات کی تصاویر اور تفصیلات تیار رکھیں۔ ہم انہی سے صفحات بناتے ہیں؛ نئی فوٹو یا ویڈیو شوٹنگ شامل نہیں۔",
    sumT: "آپ کا انتخاب",
  },
  id: {
    addT: "Tambahkan yang Anda perlukan", addTpl: "Gunakan template yang saya pilih", addBro: "Brosur / katalog", addVid: "Video promosi", addLang: "Bahasa tambahan",
    addNote: "Mencentang tidak menambah harga di sini. Setiap item kami tawarkan secara tertulis.",
    easyT: "Sebelum mulai, dengan bahasa sederhana",
    easy1: "Domain adalah alamat situs web Anda (seperti perusahaananda.com). Didaftarkan dan diperpanjang setiap tahun secara terpisah atas nama Anda; kami yang menghubungkannya. Belum punya domain? Cukup beri tahu kami.",
    easy2: "Hosting, email bisnis, dan akun online lainnya dibayar langsung ke penyedianya dan tidak termasuk dalam harga. Masing-masing dicantumkan dalam penawaran tertulis Anda.",
    easy3: "Siapkan logo, foto produk, dan datanya. Kami membangun halaman dari bahan itu; pemotretan foto atau video baru tidak termasuk.",
    sumT: "Pilihan Anda",
  },
  vi: {
    addT: "Thêm những gì bạn cần", addTpl: "Làm theo mẫu tôi đã chọn", addBro: "Brochure / catalogue", addVid: "Video quảng bá", addLang: "Thêm ngôn ngữ",
    addNote: "Đánh dấu không cộng thêm giá ở đây. Từng mục sẽ được báo giá bằng văn bản.",
    easyT: "Trước khi bắt đầu, nói đơn giản",
    easy1: "Tên miền là địa chỉ website của bạn (như congtycuaban.com). Tên miền được đăng ký và gia hạn hằng năm riêng, đứng tên bạn; chúng tôi sẽ kết nối giúp. Chưa có tên miền? Cứ báo cho chúng tôi.",
    easy2: "Hosting, email doanh nghiệp và các tài khoản trực tuyến khác trả riêng cho nhà cung cấp, không nằm trong giá. Từng khoản được nêu trong báo giá bằng văn bản.",
    easy3: "Hãy chuẩn bị logo, ảnh sản phẩm và thông tin. Chúng tôi dựng trang từ những tư liệu đó; chụp ảnh hoặc quay video mới không được bao gồm.",
    sumT: "Lựa chọn của bạn",
  },
};

export function getPick(locale: LocaleCode): PickDict {
  return PICK[locale] ?? PICK.en;
}

export const PICK_LOCALES = Object.keys(PICK) as LocaleCode[];
