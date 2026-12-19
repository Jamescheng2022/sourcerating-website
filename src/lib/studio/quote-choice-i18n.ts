import type { LocaleCode } from "./i18n";

export const OTHER_TEMPLATE = "other";

export interface QuoteChoiceCopy {
  label: string;
  other: string;
  hint: string;
}

/** The Request-quote layout/industry selector, translated for every Studio locale. */
export const QUOTE_CHOICE_COPY: Record<LocaleCode, QuoteChoiceCopy> = {
  en: {
    label: "Preferred layout / industry (optional)",
    other: "Other industry / Not sure yet",
    hint: "Works for any B2B industry — pick the closest style or choose Other.",
  },
  es: {
    label: "Diseño / sector preferido (opcional)",
    other: "Otro sector / Aún no lo sé",
    hint: "Funciona para cualquier sector B2B: elija el estilo más cercano u Otro.",
  },
  zh: {
    label: "偏好版式 / 行业（可选）",
    other: "其他行业 / 暂不确定",
    hint: "适用于任何 B2B 行业——选择最接近的风格，或选择“其他”。",
  },
  ar: {
    label: "التصميم / القطاع المفضل (اختياري)",
    other: "قطاع آخر / لست متأكدًا بعد",
    hint: "يناسب أي قطاع B2B — اختر الأسلوب الأقرب أو اختر «آخر».",
  },
  fa: {
    label: "چیدمان / صنعت ترجیحی (اختیاری)",
    other: "صنعت دیگر / هنوز مطمئن نیستم",
    hint: "برای هر صنعت B2B مناسب است — نزدیک‌ترین سبک را انتخاب کنید یا «دیگر» را بزنید.",
  },
  ru: {
    label: "Предпочитаемый макет / отрасль (необязательно)",
    other: "Другая отрасль / Пока не уверен",
    hint: "Подходит для любой сферы B2B — выберите ближайший стиль или «Другое».",
  },
  th: {
    label: "เลย์เอาต์ / อุตสาหกรรมที่ต้องการ (ไม่บังคับ)",
    other: "อุตสาหกรรมอื่น / ยังไม่แน่ใจ",
    hint: "ใช้ได้กับธุรกิจ B2B ทุกประเภท — เลือกสไตล์ที่ใกล้ที่สุดหรือเลือกอื่นๆ",
  },
  pt: {
    label: "Layout / setor preferido (opcional)",
    other: "Outro setor / Ainda não sei",
    hint: "Funciona para qualquer setor B2B — escolha o estilo mais próximo ou Outro.",
  },
  fr: {
    label: "Mise en page / secteur préféré (facultatif)",
    other: "Autre secteur / Je ne sais pas encore",
    hint: "Convient à tout secteur B2B — choisissez le style le plus proche ou Autre.",
  },
  tr: {
    label: "Tercih edilen düzen / sektör (isteğe bağlı)",
    other: "Diğer sektör / Henüz emin değilim",
    hint: "Her B2B sektörü için uygundur — en yakın stili seçin veya Diğer’i seçin.",
  },
  ur: {
    label: "پسندیدہ لے آؤٹ / صنعت (اختیاری)",
    other: "دیگر صنعت / ابھی یقین نہیں",
    hint: "کسی بھی B2B صنعت کے لیے موزوں — قریب ترین انداز چنیں یا «دیگر» منتخب کریں۔",
  },
  id: {
    label: "Tata letak / industri pilihan (opsional)",
    other: "Industri lain / Belum yakin",
    hint: "Cocok untuk semua industri B2B — pilih gaya terdekat atau pilih Lainnya.",
  },
  vi: {
    label: "Bố cục / ngành ưu tiên (tùy chọn)",
    other: "Ngành khác / Chưa chắc chắn",
    hint: "Phù hợp với mọi ngành B2B — chọn phong cách gần nhất hoặc chọn Khác.",
  },
};

export function getQuoteChoice(locale: LocaleCode): QuoteChoiceCopy {
  return QUOTE_CHOICE_COPY[locale] ?? QUOTE_CHOICE_COPY.en;
}
