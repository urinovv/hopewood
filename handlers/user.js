const User = require('../models/User');
const { getMainMenu } = require('../keyboards/mainMenu');

// Tilga oid matnlar
const messages = {
  uz: {
    welcome: "🌳 *HopeWood botiga xush kelibsiz!*\n\n✨ Biz tabiiy yog'ochdan qo'lda tayyorlangan gultuvaklar ishlab chiqaramiz.\n\n🛍 Mahsulotlarni ko'rish uchun \"Katalog\" tugmasini bosing.",
    about: "🌳 *HopeWood haqida*\n\n✨ Afzalliklarimiz:\n• 100% tabiiy materiallar\n• Qo'lda ishlangan\n• 1 yillik kafolat\n\n📍 Manzil: Toshkent vil., Keles ATP\n⏰ Ish vaqti: Dushanba-Shanba 09:00-18:00",
    contact: "📞 *Aloqa ma'lumotlari*\n\n📱 Telefon: +998 90 928 87 87\n💬 Telegram: @hopewood_admin",
    languageChanged: "✅ Til o'zbek tiliga o'zgartirildi!",
    selectLanguage: "🌐 Tilni tanlang:",
    mainMenu: "🏠 Asosiy menyu"
  },
  ru: {
    welcome: "🌳 *Добро пожаловать в бот HopeWood!*\n\n✨ Мы производим кашпо из натурального дерева ручной работы.\n\n🛍 Посмотреть продукты нажмите \"Каталог\".",
    about: "🌳 *О HopeWood*\n\n✨ Наши преимущества:\n• 100% натуральные материалы\n• Ручная работа\n• 1 год гарантии\n\n📍 Адрес: Ташкент область, Келес ATП\n⏰ Режим работы: Пн-Сб 09:00-18:00",
    contact: "📞 *Контакты*\n\n📱 Телефон: +998 90 928 87 87\n💬 Telegram: @hopewood_admin",
    languageChanged: "✅ Язык изменен на русский!",
    selectLanguage: "🌐 Выберите язык:",
    mainMenu: "🏠 Главное меню"
  }
};

const start = async (ctx) => {
  try {
    let user = await User.findOne({ userId: ctx.from.id });
    const lang = user?.language || 'uz';
    const isAdmin = process.env.ADMIN_IDS?.split(',').map(Number).includes(ctx.from.id);
    
    if (!user) {
      user = new User({
        userId: ctx.from.id,
        username: ctx.from.username,
        firstName: ctx.from.first_name,
        lastName: ctx.from.last_name,
        role: isAdmin ? 'admin' : 'user',
        language: 'uz'
      });
      await user.save();
      console.log(`✅ Yangi foydalanuvchi: ${ctx.from.id} (${ctx.from.first_name})`);
    }
    
    await ctx.replyWithHTML(messages[lang].welcome, getMainMenu(isAdmin, lang));
  } catch (err) {
    console.error('Start error:', err);
    await ctx.reply('❌ Xatolik yuz berdi');
  }
};

const about = async (ctx) => {
  const user = await User.findOne({ userId: ctx.from.id });
  const lang = user?.language || 'uz';
  await ctx.replyWithHTML(messages[lang].about);
};

const contact = async (ctx) => {
  const user = await User.findOne({ userId: ctx.from.id });
  const lang = user?.language || 'uz';
  await ctx.replyWithHTML(messages[lang].contact);
};

const changeLanguage = async (ctx) => {
  const { Markup } = require('telegraf');
  const user = await User.findOne({ userId: ctx.from.id });
  const lang = user?.language || 'uz';
  
  await ctx.reply(messages[lang].selectLanguage, {
    ...Markup.inlineKeyboard([
      [Markup.button.callback('🇺🇿 O\'zbek tili', 'lang_uz')],
      [Markup.button.callback('🇷🇺 Русский язык', 'lang_ru')],
      [Markup.button.callback('⬅️ ' + (lang === 'uz' ? 'Orqaga' : 'Назад'), 'back_to_main')]
    ])
  });
};

const setLanguage = async (ctx, lang) => {
  await User.findOneAndUpdate(
    { userId: ctx.from.id }, 
    { language: lang },
    { upsert: true }
  );
  
  const isAdmin = process.env.ADMIN_IDS?.split(',').map(Number).includes(ctx.from.id);
  await ctx.reply(messages[lang].languageChanged);
  await ctx.reply(messages[lang].mainMenu, getMainMenu(isAdmin, lang));
};

module.exports = { start, about, contact, changeLanguage, setLanguage };