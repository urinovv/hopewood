const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Image = require('../models/Image');
const { Markup } = require('telegraf');
const { formatPrice } = require('../utils/helpers');

// Admin tekshiruvi
const isAdmin = (ctx) => {
  const adminIds = process.env.ADMIN_IDS?.split(',').map(id => parseInt(id.trim())) || [];
  const userId = ctx.from.id;
  return adminIds.includes(userId);
};

// Admin panel
const adminPanel = async (ctx) => {
  if (!isAdmin(ctx)) {
    return ctx.reply('⛔ Bu buyruq faqat admin uchun!');
  }
  
  const [pending, total, products, users, revenue] = await Promise.all([
    Order.countDocuments({ status: 'pending' }),
    Order.countDocuments(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments(),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ])
  ]);
  
  const message = `👑 *Admin Panel*\n\n📊 *Statistika:*\n• Yangi buyurtmalar: ${pending}\n• Jami buyurtmalar: ${total}\n• Mahsulotlar: ${products}\n• Foydalanuvchilar: ${users}\n• Daromad: ${formatPrice(revenue[0]?.total || 0)}`;
  
  const buttons = Markup.inlineKeyboard([
    [Markup.button.callback('📊 Statistika', 'admin_stats')],
    [Markup.button.callback('📋 Buyurtmalar', 'admin_orders')],
    [Markup.button.callback('🪴 Mahsulotlar', 'admin_products')],
    [Markup.button.callback('👥 Foydalanuvchilar', 'admin_users')],
    [Markup.button.callback('📢 Xabar yuborish', 'admin_broadcast')]
  ]);
  
  await ctx.replyWithHTML(message, buttons);
};

// ============= MAHSULOTLAR BO'LIMI =============

// Mahsulotlarni boshqarish menyusi
const manageProducts = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const buttons = Markup.inlineKeyboard([
    [Markup.button.callback('➕ Yangi mahsulot qo\'shish', 'admin_add_product')],
    [Markup.button.callback('✏️ Mahsulot tahrirlash', 'admin_edit_product')],
    [Markup.button.callback('🗑 Mahsulot o\'chirish', 'admin_delete_product')],
    [Markup.button.callback('📋 Mahsulotlar ro\'yxati', 'admin_product_list')],
    [Markup.button.callback('⬅️ Orqaga', 'back_to_main')]
  ]);
  
  await ctx.replyWithHTML('🪴 *Mahsulotlarni boshqarish*\n\nQuyidagi amallardan birini tanlang:', buttons);
};

// Mahsulotlar ro'yxati
const productList = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });
  
  if (products.length === 0) {
    return ctx.reply('📭 Hozircha mahsulotlar yo\'q');
  }
  
  let message = '📋 *Mahsulotlar ro\'yxati*\n\n';
  
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const stock = p.stock || 0;
    message += `${i+1}. *${p.name}*\n`;
    message += `   💰 Narxi: ${formatPrice(p.currentPrice || p.price)}\n`;
    message += `   📦 Qoldiq: ${stock} dona\n`;
    if (p.discount > 0) {
      message += `   🏷️ Chegirma: ${p.discount}%\n`;
    }
    message += `   🆔 ID: \`${p._id.toString().slice(-8)}\`\n`;
    message += `   ─────────────────\n\n`;
  }
  
  const buttons = [[Markup.button.callback('⬅️ Orqaga', 'admin_products')]];
  await ctx.replyWithHTML(message, Markup.inlineKeyboard(buttons));
};

// Mahsulot qo'shish prompt
const addProductPrompt = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const message = `➕ *Yangi mahsulot qo'shish*\n\nQuyidagi formatda yuboring:\n\n` +
    `\`/addproduct Nomi | Narxi | Tavsifi\`\n\n` +
    `*Misol:*\n` +
    `\`/addproduct Chiroyli gultuvak | 150000 | Tabiiy yog'ochdan tayyorlangan\`\n\n` +
    `Rasmni admin panel orqali yuklang!`;
  
  await ctx.replyWithHTML(message);
};

// Mahsulot qo'shish
const addProduct = async (ctx, productData) => {
  if (!isAdmin(ctx)) return;
  
  try {
    const parts = productData.split('|').map(p => p.trim());
    
    if (parts.length < 3) {
      return ctx.replyWithHTML('❌ Noto\'g\'ri format!\n\nFormat: `/addproduct Nomi | Narxi | Tavsifi`');
    }
    
    const [name, price, description] = parts;
    
    const newProduct = new Product({
      name: name,
      price: parseInt(price),
      description: description,
      stock: 0,
      discount: 0,
      inStock: false,
      isActive: true
    });
    
    await newProduct.save();
    
    await ctx.replyWithHTML(`✅ *"${name}"* mahsuloti qo'shildi!\n\n💰 Narxi: ${formatPrice(parseInt(price))}\n🆔 ID: \`${newProduct._id.toString().slice(-8)}\`\n\nRasm qo'shish uchun admin panelga kiring!`);
    
  } catch (error) {
    console.error('Add product error:', error);
    await ctx.reply('❌ Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
  }
};

// Mahsulot tahrirlash prompt
const editProductPrompt = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const products = await Product.find({ isActive: true }).limit(20);
  
  if (products.length === 0) {
    return ctx.reply('📭 Hozircha mahsulotlar yo\'q');
  }
  
  let message = '✏️ *Tahrirlash uchun mahsulotni tanlang:*\n\n';
  const buttons = [];
  
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    message += `${i+1}. ${product.name}\n`;
    buttons.push([Markup.button.callback(`✏️ ${product.name}`, `edit_product_${product._id}`)]);
  }
  
  buttons.push([Markup.button.callback('⬅️ Orqaga', 'admin_products')]);
  
  await ctx.replyWithHTML(message, Markup.inlineKeyboard(buttons));
};

// Mahsulot tahrirlash formasi
const editProductForm = async (ctx, productId) => {
  if (!isAdmin(ctx)) return;
  
  const product = await Product.findById(productId);
  if (!product) return ctx.reply('❌ Mahsulot topilmadi!');
  
  const stock = product.stock || 0;
  const message = `✏️ *${product.name}* mahsulotini tahrirlash\n\n` +
    `💰 Narxi: ${formatPrice(product.price)}\n` +
    `📦 Qoldiq: ${stock} dona\n` +
    `🏷️ Chegirma: ${product.discount}%\n` +
    `📝 Tavsif: ${product.description.substring(0, 50)}...\n\n` +
    `Qaysi maydonni o'zgartirmoqchisiz?`;
  
  const buttons = Markup.inlineKeyboard([
    [Markup.button.callback('📝 Nomi', `edit_field_${productId}_name`)],
    [Markup.button.callback('💰 Narxi', `edit_field_${productId}_price`)],
    [Markup.button.callback('📝 Tavsifi', `edit_field_${productId}_description`)],
    [Markup.button.callback('📦 Soni', `edit_field_${productId}_stock`)],
    [Markup.button.callback('🏷️ Chegirma', `edit_field_${productId}_discount`)],
    [Markup.button.callback('⬅️ Orqaga', 'admin_products')]
  ]);
  
  await ctx.replyWithHTML(message, buttons);
};

// Mahsulot maydonini tahrirlash
const editProductField = async (ctx, productId, field, value = null) => {
  if (!isAdmin(ctx)) return;
  
  const product = await Product.findById(productId);
  if (!product) return ctx.reply('❌ Mahsulot topilmadi!');
  
  if (!value) {
    const fieldNames = {
      name: 'yangi nom',
      price: 'yangi narx',
      description: 'yangi tavsif',
      stock: 'yangi son',
      discount: 'yangi chegirma foizi'
    };
    
    const message = `✏️ *${product.name}* mahsulotining ${fieldNames[field]} ni kiriting:`;
    ctx.session = ctx.session || {};
    ctx.session.editProduct = { productId, field };
    await ctx.reply(message);
    return;
  }
  
  try {
    const updates = {};
    switch (field) {
      case 'name':
        updates.name = value;
        break;
      case 'price':
        updates.price = parseInt(value);
        break;
      case 'description':
        updates.description = value;
        break;
      case 'stock':
        updates.stock = parseInt(value);
        updates.inStock = parseInt(value) > 0;
        break;
      case 'discount':
        updates.discount = parseInt(value);
        break;
    }
    
    await Product.findByIdAndUpdate(productId, updates);
    await ctx.reply(`✅ Mahsulot muvaffaqiyatli yangilandi!`);
    await editProductForm(ctx, productId);
    
  } catch (error) {
    console.error('Edit product error:', error);
    await ctx.reply('❌ Xatolik yuz berdi.');
  }
  
  delete ctx.session.editProduct;
};

// Mahsulot o'chirish prompt
const deleteProductPrompt = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const products = await Product.find({ isActive: true }).limit(20);
  
  if (products.length === 0) {
    return ctx.reply('📭 Hozircha mahsulotlar yo\'q');
  }
  
  let message = '🗑 *O\'chirish uchun mahsulotni tanlang:*\n\n';
  const buttons = [];
  
  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    message += `${i+1}. ${product.name} - ${formatPrice(product.price)}\n`;
    buttons.push([Markup.button.callback(`❌ ${product.name}`, `delete_product_${product._id}`)]);
  }
  
  buttons.push([Markup.button.callback('⬅️ Orqaga', 'admin_products')]);
  
  await ctx.replyWithHTML(message, Markup.inlineKeyboard(buttons));
};

// Mahsulot o'chirish tasdiqlash
const deleteProductConfirm = async (ctx, productId) => {
  if (!isAdmin(ctx)) return;
  
  const product = await Product.findById(productId);
  if (!product) return ctx.reply('❌ Mahsulot topilmadi!');
  
  const buttons = Markup.inlineKeyboard([
    [Markup.button.callback('✅ Ha, o\'chirish', `confirm_delete_${productId}`)],
    [Markup.button.callback('❌ Bekor qilish', 'admin_products')]
  ]);
  
  await ctx.replyWithHTML(`⚠️ *"${product.name}"* mahsulotini o'chirmoqchimisiz?\n\nBu amal qaytarilmas!`, buttons);
};

// Mahsulot o'chirish
const deleteProduct = async (ctx, productId) => {
  if (!isAdmin(ctx)) return;
  
  try {
    const product = await Product.findById(productId);
    if (!product) return ctx.reply('❌ Mahsulot topilmadi!');
    
    // Rasmni ham o'chirish (agar mavjud bo'lsa)
    if (product.imageId) {
      await Image.findByIdAndDelete(product.imageId);
    }
    
    await Product.findByIdAndDelete(productId);
    await ctx.replyWithHTML(`✅ *"${product.name}"* mahsuloti o'chirildi!`);
    await manageProducts(ctx);
    
  } catch (error) {
    console.error('Delete product error:', error);
    await ctx.reply('❌ Xatolik yuz berdi.');
  }
};

// ============= STATISTIKA =============
const stats = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const today = new Date();
  today.setHours(0,0,0,0);
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  
  const [todayOrders, weekOrders, monthOrders, topProducts, totalRevenue, pendingOrders] = await Promise.all([
    Order.countDocuments({ 
      createdAt: { $gte: today },
      status: { $ne: 'cancelled' }
    }),
    Order.countDocuments({ 
      createdAt: { $gte: weekAgo },
      status: { $ne: 'cancelled' }
    }),
    Order.countDocuments({ 
      createdAt: { $gte: monthAgo },
      status: { $ne: 'cancelled' }
    }),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.name', count: { $sum: '$items.quantity' } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]),
    Order.countDocuments({ status: 'pending' })
  ]);
  
  let msg = `📈 *Batafsil statistika*\n\n` +
    `📅 Bugungi buyurtmalar: ${todayOrders} ta\n` +
    `📊 Haftalik buyurtmalar: ${weekOrders} ta\n` +
    `📆 Oylik buyurtmalar: ${monthOrders} ta\n` +
    `💰 Jami daromad: ${formatPrice(totalRevenue[0]?.total || 0)}\n` +
    `⏳ Kutilayotgan buyurtmalar: ${pendingOrders} ta\n\n` +
    `🏆 Eng ko'p sotilgan mahsulotlar:\n`;
  
  if (topProducts.length === 0) {
    msg += `• Hali ma'lumot yo'q\n`;
  } else {
    for (const p of topProducts) {
      msg += `• ${p._id}: ${p.count} dona\n`;
    }
  }
  
  await ctx.replyWithHTML(msg);
};

// ============= BUYURTMALAR =============
const viewOrders = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const orders = await Order.find().sort({ createdAt: -1 }).limit(20);
  
  if (!orders.length) {
    return ctx.reply('📭 Buyurtmalar yo\'q');
  }
  
  const statusMap = {
    pending: '⏳ Kutilmoqda',
    confirmed: '✅ Tasdiqlangan',
    processing: '🔧 Tayyorlanmoqda',
    shipped: '🚚 Yo\'lda',
    delivered: '📦 Yetkazilgan',
    completed: '🎉 Bajarilgan',
    cancelled: '❌ Bekor qilingan'
  };
  
  for (const o of orders) {
    const itemsList = o.items.map(item => `• ${item.name} (${item.quantity} dona) - ${formatPrice(item.total)}`).join('\n');
    
    const msg = `🆔 *Buyurtma #${o.orderNumber}*\n\n` +
      `👤 *Mijoz:* ${o.customerInfo.fullName}\n` +
      `📞 *Telefon:* ${o.customerInfo.phone}\n` +
      `📍 *Manzil:* ${o.customerInfo.address}\n` +
      `📦 *Mahsulotlar:*\n${itemsList}\n\n` +
      `💰 *Jami:* ${formatPrice(o.total)}\n` +
      `📊 *Holat:* ${statusMap[o.status] || o.status}\n` +
      `📅 *Vaqt:* ${new Date(o.createdAt).toLocaleString()}`;
    
    const buttons = Markup.inlineKeyboard([
      [Markup.button.callback('✅ Tasdiqlash', `status_${o._id}_confirmed`)],
      [Markup.button.callback('🚚 Yetkazish', `status_${o._id}_shipped`)],
      [Markup.button.callback('🎉 Bajarish', `status_${o._id}_completed`)],
      [Markup.button.callback('❌ Bekor qilish', `status_${o._id}_cancelled`)]
    ]);
    
    await ctx.replyWithHTML(msg, buttons);
  }
};

const updateStatus = async (ctx, orderId, status) => {
  if (!isAdmin(ctx)) return;
  
  await Order.findByIdAndUpdate(orderId, { status });
  await ctx.reply(`✅ Buyurtma statusi "${status}" ga o'zgartirildi`);
};

// ============= FOYDALANUVCHILAR BO'LIMI =============
const usersList = async (ctx) => {
  if (!isAdmin(ctx)) return;
  
  const users = await User.find().sort({ createdAt: -1 }).limit(20);
  
  if (!users.length) {
    return ctx.reply('👥 Foydalanuvchilar yo\'q');
  }
  
  let msg = '👥 *Foydalanuvchilar ro\'yxati*\n\n';
  
  for (let i = 0; i < users.length; i++) {
    const u = users[i];
    
    // Foydalanuvchining haqiqiy buyurtmalarini hisoblash
    const userOrders = await Order.find({ userId: u.userId });
    const orderCount = userOrders.length;
    const totalSpent = userOrders.reduce((sum, order) => sum + order.total, 0);
    const activeOrders = userOrders.filter(o => o.status === 'pending' || o.status === 'confirmed').length;
    
    msg += `${i+1}. 👤 *${u.firstName} ${u.lastName || ''}*\n`;
    msg += `   🆔 ID: \`${u.userId}\`\n`;
    if (u.username) msg += `   📱 Username: @${u.username}\n`;
    msg += `   📞 Tel: ${u.phone || '❌ Yo\'q'}\n`;
    msg += `   🌐 Til: ${u.language === 'uz' ? 'O\'zbekcha' : 'Русский'}\n`;
    msg += `   📦 Jami buyurtmalar: ${orderCount} ta\n`;
    msg += `   ⏳ Faol buyurtmalar: ${activeOrders} ta\n`;
    msg += `   💰 Sarflangan: ${formatPrice(totalSpent)}\n`;
    msg += `   📅 Qo'shilgan: ${new Date(u.createdAt).toLocaleDateString()}\n`;
    msg += `   ─────────────────\n\n`;
  }
  
  const buttons = [[Markup.button.callback('🔄 Yangilash', 'admin_users')]];
  await ctx.replyWithHTML(msg, Markup.inlineKeyboard(buttons));
};

// ============= XABAR YUBORISH =============
const broadcast = async (ctx, messageText) => {
  if (!isAdmin(ctx)) return;
  
  const message = messageText || ctx.message?.text?.replace('/broadcast', '')?.trim();
  
  if (!message) {
    return ctx.reply('❌ Xabar matnini kiriting: /broadcast Xabar matni');
  }
  
  await ctx.reply('📢 Xabar yuborilmoqda... Iltimos kuting.');
  
  const users = await User.find({}, 'userId');
  let sent = 0;
  let failed = 0;
  
  for (const u of users) {
    try {
      await ctx.telegram.sendMessage(u.userId, `📢 *Xabar:*\n\n${message}`, { parse_mode: 'Markdown' });
      sent++;
      await new Promise(resolve => setTimeout(resolve, 50));
    } catch(e) {
      failed++;
    }
  }
  
  await ctx.reply(`✅ Xabar ${sent} ta foydalanuvchiga yuborildi\n❌ Yuborilmagan: ${failed}`);
};

module.exports = { 
  isAdmin, 
  adminPanel, 
  manageProducts,
  productList,
  addProductPrompt,
  addProduct, 
  editProductPrompt,
  editProductForm,
  editProductField,
  deleteProductPrompt,
  deleteProductConfirm,
  deleteProduct,
  stats, 
  viewOrders, 
  updateStatus, 
  usersList, 
  broadcast 
};