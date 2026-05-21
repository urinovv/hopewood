const { Markup } = require('telegraf');

// Tilga oid matnlar
const texts = {
  uz: {
    catalog: '🌿 Katalog',
    cart: '🛍 Savatcha',
    myOrders: '📦 Buyurtmalarim',
    about: 'ℹ️ Biz haqimizda',
    contact: '📞 Aloqa',
    language: '🌐 Til',
    admin: '👑 Admin panel'
  },
  ru: {
    catalog: '🌿 Каталог',
    cart: '🛍 Корзина',
    myOrders: '📦 Мои заказы',
    about: 'ℹ️ О нас',
    contact: '📞 Контакты',
    language: '🌐 Язык',
    admin: '👑 Админ панель'
  }
};

const getMainMenu = (isAdmin = false, lang = 'uz') => {
  const t = texts[lang] || texts.uz;
  
  const buttons = [
    [t.catalog, t.cart],
    [t.myOrders, t.about],
    [t.contact, t.language],
  ];
  
  if (isAdmin) {
    buttons.push([t.admin]);
  }
  
  return Markup.keyboard(buttons).resize();
};

const getAdminMenu = (lang = 'uz') => {
  const adminTexts = {
    uz: {
      stats: '📊 Statistika',
      orders: '📋 Buyurtmalar',
      products: '🪴 Mahsulotlar',
      users: '👥 Foydalanuvchilar',
      broadcast: '📢 Xabar yuborish'
    },
    ru: {
      stats: '📊 Статистика',
      orders: '📋 Заказы',
      products: '🪴 Товары',
      users: '👥 Пользователи',
      broadcast: '📢 Рассылка'
    }
  };
  
  const t = adminTexts[lang] || adminTexts.uz;
  
  return Markup.inlineKeyboard([
    [Markup.button.callback(t.stats, 'admin_stats')],
    [Markup.button.callback(t.orders, 'admin_orders')],
    [Markup.button.callback(t.products, 'admin_products')],
    [Markup.button.callback(t.users, 'admin_users')],
    [Markup.button.callback(t.broadcast, 'admin_broadcast')]
  ]);
};

module.exports = { getMainMenu, getAdminMenu };