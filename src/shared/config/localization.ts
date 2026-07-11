import { create } from 'zustand';

type Lang = 'en' | 'hi';

const strings = {
  en: {
    home: 'Home',
    consultations: 'Consultations',
    shop: 'Shop',
    records: 'Health Records',
    consultShort: 'Consult',
    book: 'Book',
    cancel: 'Cancel',
    upcoming: 'Upcoming',
    addToCart: 'Add',
    wishlist: 'Wishlist',
    checkout: 'Checkout',
    cart: 'Cart',
    search: 'Search',
    doctors: 'doctors',
    products: 'products',
    healthRecords: 'records',
    placeOrder: 'Place Order',
    orderPlaced: 'Order placed',
    noRecords: 'No records found',
    noDoctors: 'No doctors found',
    noProducts: 'No products found',
    language: 'Language',
    featureFlags: 'Feature Flags',
    wishlistDisabled: 'Wishlist is disabled by feature flag',
    attachmentPreviewDisabled: 'Attachment preview is disabled by feature flag',
    queueDisabled: 'Offline booking queue is disabled',
  },
  hi: {
    home: 'होम',
    consultations: 'परामर्श',
    shop: 'दुकान',
    records: 'स्वास्थ्य रिकॉर्ड',
    consultShort: 'परामर्श',
    book: 'बुक करें',
    cancel: 'रद्द करें',
    upcoming: 'आगामी',
    addToCart: 'जोड़ें',
    wishlist: 'विशलिस्ट',
    checkout: 'चेकआउट',
    cart: 'कार्ट',
    search: 'खोजें',
    doctors: 'डॉक्टर',
    products: 'उत्पाद',
    healthRecords: 'रिकॉर्ड',
    placeOrder: 'ऑर्डर दें',
    orderPlaced: 'ऑर्डर हो गया',
    noRecords: 'कोई रिकॉर्ड नहीं',
    noDoctors: 'कोई डॉक्टर नहीं',
    noProducts: 'कोई उत्पाद नहीं',
    language: 'भाषा',
    featureFlags: 'फीचर फ्लैग्स',
    wishlistDisabled: 'विशलिस्ट फीचर फ्लैग से बंद है',
    attachmentPreviewDisabled: 'अटैचमेंट प्रीव्यू फीचर फ्लैग से बंद है',
    queueDisabled: 'ऑफलाइन बुकिंग क्यू बंद है',
  },
};

type StringKey = keyof typeof strings.en;

type LocalizationStore = {
  lang: Lang;
  t: (key: StringKey) => string;
  setLang: (lang: Lang) => void;
};

export const useLocalization = create<LocalizationStore>()((set, get) => ({
  lang: 'en',
  t: (key) => strings[get().lang][key],
  setLang: (lang) => set({ lang }),
}));
