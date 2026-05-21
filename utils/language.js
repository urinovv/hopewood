// utils/language.js
const User = require('../models/User');

// Tillar
const languages = {
  uz: {
    code: 'uz',
    name: "O'zbekcha",
    flag: '🇺🇿',
    translations: {
      // Umumiy
      welcome: "🌳 *HopeWood botiga xush kelibsiz!*\n\n✨ Biz tabiiy yog'ochdan qo'lda tayyorlangan *gultuvaklar* ishlab chiqaramiz.\n\n🛍 *Qanday buyurtma berish mumkin?*\n1️⃣ Katalogdan mahsulot tanlang\n2️⃣ Savatchaga qo'shing\n3️⃣ Buyurtma bering\n\n💡 *Yangiliklar:* @hopewood_uz\n📞 *Yordam:* @hopewood_admin",
      help: "📖 *Yordam va tez buyruqlar*\n\n/start - Botni qayta ishga tushirish\n/catalog - Mahsulotlar katalogi\n/myorders - Mening buyurtmalarim\n/orderstatus - Buyurtma holati\n/admin - Admin panel\n\n❓ *Ko'p beriladigan savollar:*\n• Yetkazib berish 1-3 kun ichida amalga oshiriladi\n• To'lov yetkazib berish vaqtida naqd yoki kartaga amalga oshiriladi\n• Kafolat - 1 yil\n\n📞 *Yordam xizmati:* @hopewood_admin",
      about: "🌳 *HopeWood haqida batafsil*\n\n🏢 *Tariximiz:*\nHopeWood 2020-yilda Toshkentda tashkil etilgan. Biz tabiiy yog'ochdan gultuvaklar ishlab chiqaramiz.\n\n🌟 *Missiyamiz:*\nHar bir uyga tabiiy go'zallik va sifat olib kirish.\n\n✨ *Afzalliklarimiz:*\n• ✅ 100% tabiiy materiallar\n• ✅ Qo'lda ishlangan mahsulotlar\n• ✅ Ekologik toza\n• ✅ 1 yillik kafolat\n• ✅ Bepul yetkazib berish (50km gacha)\n\n🏆 *Muvaffaqiyatlarimiz:*\n• 1500+ mijozlarimiz\n• 5000+ mahsulot sotilgan\n• 100+ tayyor loyihalar\n\n📍 *Manzil:* Toshkent sh., Chilonzor tumani\n⏰ *Ish vaqti:* Dushanba-Shanba 09:00-18:00",
      contact: "📞 *Barcha aloqa ma'lumotlari*\n\n📱 *Telefon:* +998 90 928 87 87\n💬 *Telegram:* @hopewood_admin\n📧 *Email:* info@hopewood.uz\n📷 *Instagram:* @hopewood_uz\n📘 *Facebook:* HopeWood Uzbekistan\n🎵 *TikTok:* @hopewood_uz\n\n🕐 *Qabul vaqti:* 09:00 - 21:00 (7/7)\n\n📍 *Manzil:*\nToshkent shahri, Chilonzor tumani,\nBunyodkor ko'chasi, 123-uy\n\n🗺 *Yandex Maps:* https://maps.yandex.uz/?text=Toshkent+Chilonzor+HopeWood",
      feedback: "⭐ *Fikr-mulohazangiz muhim!*\n\nSizning fikringiz bizni yanada yaxshilanishimizga yordam beradi.\n\n✍️ Iltimos, fikringizni yozib qoldiring:\n• Sifat haqida\n• Yetkazib berish tezligi\n• Takliflaringiz\n\n👨‍💼 Javobingiz tez orada ko'rib chiqiladi.",
      
      // Katalog
      catalog_title: "🏺 *HopeWood mahsulotlari* 🌳",
      catalog_empty: "😔 Hozircha mahsulotlar mavjud emas.",
      catalog_page: "📄 {page}/{totalPages} - sahifa",
      catalog_total: "📊 Jami: {total} ta mahsulot",
      in_stock: "Bor",
      out_of_stock: "Yo'q",
      
      // Mahsulot detali
      product_description: "📝 *Tavsif:*",
      product_price: "💰 *Narx:*",
      product_discount: "🎁 *Chegirma:*",
      product_stock: "📦 *Qoldiq:*",
      product_material: "🌳 *Material:*",
      product_status: "✅ *Holati:*",
      product_rating: "⭐ *Reyting:* {rating}/5 ({count} ta sharh)",
      product_available: "Mavjud",
      product_not_available: "Mavjud emas",
      
      // Savatcha
      cart_empty: "🛍 *Savatchangiz bo'sh*\n\nMahsulot qo'shish uchun katalogga o'ting:",
      cart_title: "🛍 *Sizning savatchingiz*",
      cart_total: "📦 *Jami:*",
      cart_delivery: "🚚 *Yetkazib berish:*",
      cart_grand_total: "💰 *Umumiy:*",
      cart_added: "✅ *\"{name}\"* savatchaga qo'shildi!",
      
      // Buyurtma
      order_start: "📝 *Buyurtma berish*",
      order_name_request: "Iltimos, ismingizni kiriting:",
      order_phone_request: "📞 Telefon raqamingizni kiriting:\nMasalan: +998 90 123 45 67",
      order_phone_invalid: "❌ Noto'g'ri telefon raqam! Iltimos, qaytadan kiriting:\nMasalan: +998 90 123 45 67",
      order_address_request: "📍 Yetkazib berish manzilingizni kiriting:",
      order_note_request: "📝 Izoh qoldirishni xohlaysizmi?\n\"Izoh yo'q\" deb yozing yoki izohingizni kiriting:",
      order_confirmed: "✅ *Buyurtma qabul qilindi!*\n\n🆔 Buyurtma raqamingiz: *{orderNumber}*\n💰 To'lov summasi: {total}\n\nBuyurtma holatini \"{orderNumber}\" raqam orqali kuzatishingiz mumkin.\n\nTez orada siz bilan bog'lanamiz!",
      order_error: "❌ Xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.",
      
      // Buyurtmalar
      my_orders_empty: "📭 Siz hali hech qanday buyurtma bermagansiz.",
      my_orders_title: "📦 *Sizning buyurtmalaringiz (oxirgi 10 ta)*",
      order_status_pending: "⏳ Kutilmoqda",
      order_status_confirmed: "✅ Tasdiqlangan",
      order_status_processing: "🔧 Tayyorlanmoqda",
      order_status_shipped: "🚚 Yo'lda",
      order_status_delivered: "📦 Yetkazilgan",
      order_status_completed: "🎉 Bajarilgan",
      order_status_cancelled: "❌ Bekor qilingan",
      
      // Admin
      admin_only: "⛔ Bu buyruq faqat admin uchun!",
      admin_panel: "👑 *Admin Panel* 🔐",
      admin_stats: "📊 *Statistika:*",
      admin_new_orders: "• ⏳ Yangi buyurtmalar: *{count}*",
      admin_total_orders: "• 📦 Jami buyurtmalar: *{count}*",
      admin_total_products: "• 🪴 Jami mahsulotlar: *{count}*",
      admin_total_users: "• 👥 Foydalanuvchilar: *{count}*",
      admin_total_revenue: "• 💰 Jami daromad: *{amount}*",
      admin_last_active: "📅 *Oxirgi faollik:* {date}",
      
      // Tugmalar
      btn_catalog: "🌿 Katalog",
      btn_categories: "📂 Kategoriyalar",
      btn_cart: "🛍 Savatcha",
      btn_my_orders: "📦 Mening buyurtmalarim",
      btn_order_status: "🔍 Buyurtma holati",
      btn_about: "ℹ️ Biz haqimizda",
      btn_contact: "📞 Aloqa",
      btn_feedback: "⭐ Fikr bildirish",
      btn_language: "🌐 Til",
      btn_admin: "👑 Admin panel",
      btn_back: "⬅️ Orqaga",
      btn_main_menu: "🏠 Bosh menyu",
      btn_add_to_cart: "🛒 Savatchaga qo'shish",
      btn_order: "✅ Buyurtma berish",
      btn_clear_cart: "🗑 Savatchani tozalash",
      
      // Xatoliklar
      error_general: "❌ Xatolik yuz berdi. Qaytadan urinib ko'ring.",
      error_product_not_found: "❌ Mahsulot topilmadi!",
      error_product_not_available: "❌ Bu mahsulot hozir mavjud emas!",
      error_order_not_found: "❌ Bunday buyurtma topilmadi!",
      error_check_connection: "❌ Internet aloqasini tekshiring",
      
      // Kategoriyalar
      categories_title: "📂 *Mahsulot kategoriyalari*",
      categories_empty: "😔 Hozircha kategoriyalar mavjud emas.",
      
      // Til
      language_title: "🌐 *Tilni tanlang*",
      language_changed_uz: "✅ Til o'zbek tiliga o'zgartirildi!",
      language_changed_ru: "✅ Язык изменен на русский!"
    }
  },
  ru: {
    code: 'ru',
    name: 'Русский',
    flag: '🇷🇺',
    translations: {
      welcome: "🌳 *Добро пожаловать в бот HopeWood!*\n\n✨ Мы производим *кашпо для цветов* из натурального дерева ручной работы.\n\n🛍 *Как сделать заказ?*\n1️⃣ Выберите товар в каталоге\n2️⃣ Добавьте в корзину\n3️⃣ Оформите заказ\n\n💡 *Новости:* @hopewood_uz\n📞 *Помощь:* @hopewood_admin",
      help: "📖 *Помощь и быстрые команды*\n\n/start - Перезапустить бота\n/catalog - Каталог товаров\n/myorders - Мои заказы\n/orderstatus - Статус заказа\n/admin - Панель администратора\n\n❓ *Часто задаваемые вопросы:*\n• Доставка осуществляется в течение 1-3 дней\n• Оплата при доставке наличными или картой\n• Гарантия - 1 год\n\n📞 *Служба поддержки:* @hopewood_admin",
      about: "🌳 *Подробно о HopeWood*\n\n🏢 *Наша история:*\nHopeWood основана в 2020 году в Ташкенте. Мы производим кашпо из натурального дерева.\n\n🌟 *Наша миссия:*\nПриносить естественную красоту и качество в каждый дом.\n\n✨ *Наши преимущества:*\n• ✅ 100% натуральные материалы\n• ✅ Ручная работа\n• ✅ Экологически чисто\n• ✅ 1 год гарантии\n• ✅ Бесплатная доставка (до 50 км)\n\n🏆 *Наши достижения:*\n• 1500+ довольных клиентов\n• 5000+ проданных товаров\n• 100+ готовых проектов\n\n📍 *Адрес:* г. Ташкент, Чиланзарский район\n⏰ *Режим работы:* Пн-Сб 09:00-18:00",
      contact: "📞 *Контактная информация*\n\n📱 *Телефон:* +998 90 123 45 67\n💬 *Telegram:* @hopewood_admin\n📧 *Email:* info@hopewood.uz\n📷 *Instagram:* @hopewood_uz\n📘 *Facebook:* HopeWood Uzbekistan\n🎵 *TikTok:* @hopewood_uz\n\n🕐 *Время приема:* 09:00 - 21:00 (7/7)\n\n📍 *Адрес:*\nг. Ташкент, Чиланзарский район,\nул. Бунёдкор, 123\n\n🗺 *Yandex Maps:* https://maps.yandex.uz/?text=Tashkent+Chilanzar+HopeWood",
      feedback: "⭐ *Ваше мнение важно для нас!*\n\nВаше мнение помогает нам становиться лучше.\n\n✍️ Пожалуйста, оставьте свой отзыв:\n• О качестве\n• О скорости доставки\n• Ваши предложения\n\n👨‍💼 Ваш ответ будет рассмотрен в ближайшее время.",
      
      catalog_title: "🏺 *Товары HopeWood* 🌳",
      catalog_empty: "😔 Товары пока отсутствуют.",
      catalog_page: "📄 {page}/{totalPages} - страница",
      catalog_total: "📊 Всего: {total} товаров",
      in_stock: "В наличии",
      out_of_stock: "Нет в наличии",
      
      product_description: "📝 *Описание:*",
      product_price: "💰 *Цена:*",
      product_discount: "🎁 *Скидка:*",
      product_stock: "📦 *Остаток:*",
      product_material: "🌳 *Материал:*",
      product_status: "✅ *Статус:*",
      product_rating: "⭐ *Рейтинг:* {rating}/5 ({count} отзывов)",
      product_available: "В наличии",
      product_not_available: "Нет в наличии",
      
      cart_empty: "🛍 *Ваша корзина пуста*\n\nЧтобы добавить товар, перейдите в каталог:",
      cart_title: "🛍 *Ваша корзина*",
      cart_total: "📦 *Итого:*",
      cart_delivery: "🚚 *Доставка:*",
      cart_grand_total: "💰 *Общая сумма:*",
      cart_added: "✅ *\"{name}\"* добавлен в корзину!",
      
      order_start: "📝 *Оформление заказа*",
      order_name_request: "Пожалуйста, введите ваше имя:",
      order_phone_request: "📞 Введите ваш номер телефона:\nНапример: +998 90 123 45 67",
      order_phone_invalid: "❌ Неверный формат телефона! Пожалуйста, введите заново:\nНапример: +998 90 123 45 67",
      order_address_request: "📍 Введите адрес доставки:",
      order_note_request: "📝 Хотите оставить комментарий?\nНапишите \"Нет комментария\" или введите ваш комментарий:",
      order_confirmed: "✅ *Заказ принят!*\n\n🆔 Номер вашего заказа: *{orderNumber}*\n💰 Сумма оплаты: {total}\n\nВы можете отслеживать статус заказа по номеру \"{orderNumber}\".\n\nСкоро мы свяжемся с вами!",
      order_error: "❌ Произошла ошибка. Пожалуйста, попробуйте еще раз.",
      
      my_orders_empty: "📭 Вы еще не сделали ни одного заказа.",
      my_orders_title: "📦 *Ваши заказы (последние 10)*",
      order_status_pending: "⏳ Ожидает",
      order_status_confirmed: "✅ Подтвержден",
      order_status_processing: "🔧 Готовится",
      order_status_shipped: "🚚 В пути",
      order_status_delivered: "📦 Доставлен",
      order_status_completed: "🎉 Завершен",
      order_status_cancelled: "❌ Отменен",
      
      admin_only: "⛔ Эта команда только для администратора!",
      admin_panel: "👑 *Панель администратора* 🔐",
      admin_stats: "📊 *Статистика:*",
      admin_new_orders: "• ⏳ Новые заказы: *{count}*",
      admin_total_orders: "• 📦 Всего заказов: *{count}*",
      admin_total_products: "• 🪴 Всего товаров: *{count}*",
      admin_total_users: "• 👥 Пользователей: *{count}*",
      admin_total_revenue: "• 💰 Общий доход: *{amount}*",
      admin_last_active: "📅 *Последняя активность:* {date}",
      
      btn_catalog: "🌿 Каталог",
      btn_categories: "📂 Категории",
      btn_cart: "🛍 Корзина",
      btn_my_orders: "📦 Мои заказы",
      btn_order_status: "🔍 Статус заказа",
      btn_about: "ℹ️ О нас",
      btn_contact: "📞 Контакты",
      btn_feedback: "⭐ Отзывы",
      btn_language: "🌐 Язык",
      btn_admin: "👑 Админ панель",
      btn_back: "⬅️ Назад",
      btn_main_menu: "🏠 Главное меню",
      btn_add_to_cart: "🛒 Добавить в корзину",
      btn_order: "✅ Оформить заказ",
      btn_clear_cart: "🗑 Очистить корзину",
      
      error_general: "❌ Произошла ошибка. Пожалуйста, попробуйте еще раз.",
      error_product_not_found: "❌ Товар не найден!",
      error_product_not_available: "❌ Этот товар временно недоступен!",
      error_order_not_found: "❌ Заказ не найден!",
      error_check_connection: "❌ Проверьте интернет соединение",
      
      categories_title: "📂 *Категории товаров*",
      categories_empty: "😔 Категории пока отсутствуют.",
      
      language_title: "🌐 *Выберите язык*",
      language_changed_uz: "✅ Язык изменен на узбекский!",
      language_changed_ru: "✅ Язык изменен на русский!"
    }
  }
};

// Foydalanuvchi tilini olish
const getUserLanguage = async (userId) => {
  try {
    const user = await User.findOne({ userId: userId });
    if (user && user.language) {
      return languages[user.language] || languages.uz;
    }
    return languages.uz;
  } catch (error) {
    console.error('Get user language error:', error);
    return languages.uz;
  }
};

// Matnni olish
const t = async (ctx, key, params = {}) => {
  try {
    const userId = ctx.from?.id;
    let lang = languages.uz;
    
    if (userId) {
      const userLang = await getUserLanguage(userId);
      lang = userLang;
    }
    
    let text = lang.translations[key] || key;
    
    // Parametrlarni almashtirish
    for (const [paramKey, paramValue] of Object.entries(params)) {
      text = text.replace(`{${paramKey}}`, paramValue);
    }
    
    return text;
  } catch (error) {
    console.error('Translation error:', error);
    return key;
  }
};

// Synchronous version for non-async contexts
const tSync = (langCode, key, params = {}) => {
  try {
    const lang = languages[langCode] || languages.uz;
    let text = lang.translations[key] || key;
    
    for (const [paramKey, paramValue] of Object.entries(params)) {
      text = text.replace(`{${paramKey}}`, paramValue);
    }
    
    return text;
  } catch (error) {
    return key;
  }
};

// Telefon raqam validatsiyasi
const validatePhone = (phone) => {
  // +998 XX XXX XX XX formatini tekshirish
  const phoneRegex = /^\+998[0-9]{9}$/;
  const phoneRegex2 = /^\+998\s[0-9]{2}\s[0-9]{3}\s[0-9]{2}\s[0-9]{2}$/;
  const phoneRegex3 = /^998[0-9]{9}$/;
  const phoneRegex4 = /^[0-9]{9}$/;
  
  // Bo'shliqlarni tozalash
  let cleanPhone = phone.replace(/\s/g, '');
  
  if (phoneRegex.test(cleanPhone)) return true;
  if (phoneRegex3.test(cleanPhone)) return true;
  if (phoneRegex4.test(cleanPhone) && cleanPhone.length === 9) return true;
  if (phoneRegex2.test(phone)) return true;
  
  return false;
};

// Telefon raqamni formatlash
const formatPhone = (phone) => {
  let cleanPhone = phone.replace(/\s/g, '');
  
  if (cleanPhone.length === 9) {
    return `+998 ${cleanPhone.slice(0, 2)} ${cleanPhone.slice(2, 5)} ${cleanPhone.slice(5, 7)} ${cleanPhone.slice(7, 9)}`;
  }
  if (cleanPhone.length === 12 && cleanPhone.startsWith('998')) {
    return `+${cleanPhone.slice(0, 3)} ${cleanPhone.slice(3, 5)} ${cleanPhone.slice(5, 8)} ${cleanPhone.slice(8, 10)} ${cleanPhone.slice(10, 12)}`;
  }
  if (cleanPhone.length === 13 && cleanPhone.startsWith('+998')) {
    return `${cleanPhone.slice(0, 4)} ${cleanPhone.slice(4, 6)} ${cleanPhone.slice(6, 9)} ${cleanPhone.slice(9, 11)} ${cleanPhone.slice(11, 13)}`;
  }
  
  return phone;
};

module.exports = {
  languages,
  getUserLanguage,
  t,
  tSync,
  validatePhone,
  formatPhone
};