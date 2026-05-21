const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { Telegraf, Markup } = require('telegraf');
const https = require('https');
require('dotenv').config();

// ============= MODELS =============
const Product = require('./models/Product');
const Order = require('./models/Order');
const User = require('./models/User');
const Image = require('./models/Image');

// ============= HANDLERS =============
const userHandler = require('./handlers/user');
const productHandler = require('./handlers/product');
const orderHandler = require('./handlers/order');
const adminHandler = require('./handlers/admin');

// ============= IMAGE UTILS =============
const { uploadImageToDB, getImageFromDB, deleteImageFromDB } = require('./utils/imageUpload');

// ============= MONGODB ULanish =============
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hopewood';
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✅ MongoDB ga ulandi'))
  .catch(err => console.error('❌ MongoDB xatosi:', err));

// ============= TELEGRAM BOT =============
const agent = new https.Agent({
  keepAlive: true,
  timeout: 60000,
  family: 4,
  rejectUnauthorized: false
});

const bot = new Telegraf(process.env.BOT_TOKEN, {
  telegram: {
    agent: agent,
    timeout: 60000
  }
});

global.userStates = new Map();

// Bot middleware
bot.use(async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    console.error('Bot error:', err);
    await ctx.reply('❌ Xatolik yuz berdi').catch(e => console.error('Reply error:', e));
  }
});

// ============= BOT BUYUQLARI =============
bot.start(userHandler.start);
bot.help(async (ctx) => {
  const user = await User.findOne({ userId: ctx.from.id });
  const lang = user?.language || 'uz';
  const isAdmin = adminHandler.isAdmin(ctx);
  
  const helpText = lang === 'uz' 
    ? `📖 *Yordam*\n\n/start - Botni boshlash\n/catalog - Mahsulotlar katalogi\n/myorders - Mening buyurtmalarim\n/admin - Admin panel\n\n❓ Savollar: @hopewood_admin`
    : `📖 *Помощь*\n\n/start - Запустить бота\n/catalog - Каталог товаров\n/myorders - Мои заказы\n/admin - Панель администратора\n\n❓ Вопросы: @hopewood_admin`;
  
  await ctx.replyWithHTML(helpText);
});

bot.command('catalog', (ctx) => productHandler.showCatalog(ctx));
bot.command('myorders', (ctx) => orderHandler.myOrders(ctx));
bot.command('admin', (ctx) => adminHandler.adminPanel(ctx));
bot.command('myid', async (ctx) => {
  await ctx.reply(`🆔 Sizning ID: \`${ctx.from.id}\``, { parse_mode: 'Markdown' });
});

// ============= MATNLI XABARLAR =============
bot.on('text', async (ctx) => {
  const isOrdering = await orderHandler.handleOrderMessage(ctx);
  if (isOrdering) return;
  
  const user = await User.findOne({ userId: ctx.from.id });
  const lang = user?.language || 'uz';
  const isAdmin = adminHandler.isAdmin(ctx);
  const text = ctx.message.text;
  
  const t = {
    catalog: lang === 'uz' ? '🌿 Katalog' : '🌿 Каталог',
    cart: lang === 'uz' ? '🛍 Savatcha' : '🛍 Корзина',
    myOrders: lang === 'uz' ? '📦 Buyurtmalarim' : '📦 Мои заказы',
    about: lang === 'uz' ? 'ℹ️ Biz haqimizda' : 'ℹ️ О нас',
    contact: lang === 'uz' ? '📞 Aloqa' : '📞 Контакты',
    language: lang === 'uz' ? '🌐 Til' : '🌐 Язык',
    admin: lang === 'uz' ? '👑 Admin panel' : '👑 Админ панель'
  };
  
  switch (text) {
    case t.catalog: await productHandler.showCatalog(ctx); break;
    case t.cart: await orderHandler.showCart(ctx); break;
    case t.myOrders: await orderHandler.myOrders(ctx); break;
    case t.about: await userHandler.about(ctx); break;
    case t.contact: await userHandler.contact(ctx); break;
    case t.language: await userHandler.changeLanguage(ctx); break;
    case t.admin: await adminHandler.adminPanel(ctx); break;
    default:
      await ctx.reply('❓ Iltimos, menyudagi tugmalardan foydalaning');
  }
});

// ============= CALLBACK QUERY HANDLERS =============
bot.on('callback_query', async (ctx) => {
  const data = ctx.callbackQuery.data;
  
  // Product handlers
  if (data.startsWith('add_to_cart_')) {
    await orderHandler.addToCart(ctx, data.replace('add_to_cart_', ''));
  }
  else if (data.startsWith('catalog_page_')) {
    await productHandler.showCatalog(ctx, parseInt(data.replace('catalog_page_', '')));
  }
  else if (data.startsWith('show_image_')) {
    const productId = data.replace('show_image_', '');
    await productHandler.showProductImage(ctx, productId);
  }
  else if (data.startsWith('back_to_product_')) {
    const productId = data.replace('back_to_product_', '');
    await productHandler.productDetail(ctx, productId);
  }
  else if (data.startsWith('category_')) {
    await productHandler.productsByCategory(ctx, data.replace('category_', ''));
  }
  
  // Order handlers
  else if (data === 'order_checkout') {
    await orderHandler.startOrder(ctx);
  }
  else if (data === 'clear_cart') {
    await orderHandler.clearCart(ctx);
  }
  
  // Navigation
  else if (data === 'back_to_catalog') {
    await productHandler.showCatalog(ctx);
  }
  else if (data === 'back_to_categories') {
    await productHandler.showCategories(ctx);
  }
  else if (data === 'back_to_cart') {
    await orderHandler.showCart(ctx);
  }
  else if (data === 'back_to_main') {
    await ctx.reply('🏠 Asosiy menyu');
  }
  
  // Admin panel handlers
  else if (data === 'admin_stats') {
    await adminHandler.stats(ctx);
  }
  else if (data === 'admin_orders') {
    await adminHandler.viewOrders(ctx);
  }
  else if (data === 'admin_products') {
    await adminHandler.manageProducts(ctx);
  }
  else if (data === 'admin_users') {
    await adminHandler.usersList(ctx);
  }
  else if (data === 'admin_add_product') {
    await adminHandler.addProductPrompt(ctx);
  }
  else if (data === 'admin_edit_product') {
    await adminHandler.editProductPrompt(ctx);
  }
  else if (data === 'admin_delete_product') {
    await adminHandler.deleteProductPrompt(ctx);
  }
  else if (data === 'admin_product_list') {
    await adminHandler.productList(ctx);
  }
  else if (data.startsWith('edit_product_')) {
    const productId = data.replace('edit_product_', '');
    await adminHandler.editProductForm(ctx, productId);
  }
  else if (data.startsWith('edit_field_')) {
    const parts = data.split('_');
    const productId = parts[2];
    const field = parts[3];
    await adminHandler.editProductField(ctx, productId, field);
  }
  else if (data.startsWith('delete_product_')) {
    const productId = data.replace('delete_product_', '');
    await adminHandler.deleteProductConfirm(ctx, productId);
  }
  else if (data.startsWith('confirm_delete_')) {
    const productId = data.replace('confirm_delete_', '');
    await adminHandler.deleteProduct(ctx, productId);
  }
  else if (data.startsWith('status_')) {
    const parts = data.split('_');
    await adminHandler.updateStatus(ctx, parts[1], parts[2]);
  }
  
  // Language handlers
  else if (data === 'lang_uz') {
    await userHandler.setLanguage(ctx, 'uz');
  }
  else if (data === 'lang_ru') {
    await userHandler.setLanguage(ctx, 'ru');
  }
  
  await ctx.answerCbQuery();
});

// ============= ADMIN BUYUQLARI =============
bot.command('addproduct', async (ctx) => {
  if (adminHandler.isAdmin(ctx)) {
    const text = ctx.message.text.replace('/addproduct', '').trim();
    if (text) await adminHandler.addProduct(ctx, text);
    else await adminHandler.addProductPrompt(ctx);
  }
});

bot.command('editproduct', async (ctx) => {
  if (adminHandler.isAdmin(ctx)) {
    const text = ctx.message.text.replace('/editproduct', '').trim();
    if (text) {
      const parts = text.split(' ');
      if (parts.length >= 2) {
        await adminHandler.editProductField(ctx, parts[0], parts[1], parts.slice(2).join(' '));
      } else {
        await adminHandler.editProductPrompt(ctx);
      }
    } else {
      await adminHandler.editProductPrompt(ctx);
    }
  }
});

bot.command('deleteproduct', async (ctx) => {
  if (adminHandler.isAdmin(ctx)) {
    const productId = ctx.message.text.replace('/deleteproduct', '').trim();
    if (productId) {
      await adminHandler.deleteProduct(ctx, productId);
    } else {
      await adminHandler.deleteProductPrompt(ctx);
    }
  }
});

bot.command('broadcast', async (ctx) => {
  if (adminHandler.isAdmin(ctx)) {
    const msg = ctx.message.text.replace('/broadcast', '').trim();
    if (msg) await adminHandler.broadcast(ctx, msg);
    else await ctx.reply('❌ Xabar matnini kiriting: /broadcast Xabar matni');
  }
});

// ============= WEB SERVER (API) =============
const app = express();

// Multer sozlamalari (xotirada saqlash - MongoDB uchun)
const storage = multer.memoryStorage();

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Faqat rasm fayllari yuklanadi!'));
    }
  }
});

app.use(cors());
app.use(express.json());

// Admin auth middleware
const authMiddleware = (req, res, next) => {
  const adminId = req.headers['x-admin-id'];
  const adminIds = process.env.ADMIN_IDS?.split(',').map(id => parseInt(id.trim())) || [];
  if (!adminId || !adminIds.includes(parseInt(adminId))) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// ============= API ENDPOINTS =============

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ status: 'ok', message: 'API is working!' });
});

// Statistika
app.get('/api/stats', authMiddleware, async (req, res) => {
  try {
    const validStatuses = ['confirmed', 'processing', 'shipped', 'delivered', 'completed'];
    
    const [totalOrders, pendingOrders, totalProducts, totalUsers, revenue] = await Promise.all([
      Order.countDocuments(), // BARCHA buyurtmalar (bekor qilinganlar ham)
      Order.countDocuments({ status: 'pending' }),
      Product.countDocuments({ isActive: true }),
      User.countDocuments(),
      Order.aggregate([
        { $match: { status: { $in: validStatuses } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ])
    ]);
    
    res.json({ 
      totalOrders,      // BARCHA buyurtmalar soni
      pendingOrders, 
      totalProducts, 
      totalUsers, 
      revenue: revenue[0]?.total || 0  // FAQAT to'langanlar
    });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ============= MAHSULOTLAR API =============

// Get all products
app.get('/api/products', authMiddleware, async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single product
app.get('/api/products/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create product (with image upload to MongoDB)
app.post('/api/products', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    let imageId = null;
    
    // Agar rasm yuklangan bo'lsa, MongoDB ga saqlash
    if (req.file) {
      const image = new Image({
        filename: req.file.originalname,
        contentType: req.file.mimetype,
        data: req.file.buffer,
        size: req.file.size
      });
      await image.save();
      imageId = image._id;
    }
    
    const product = new Product({
      name: req.body.name,
      nameRu: req.body.nameRu || null,
      price: parseInt(req.body.price),
      description: req.body.description,
      descriptionRu: req.body.descriptionRu || null,
      imageId: imageId,
      imageUrl: req.body.mainImage || null,
      stock: parseInt(req.body.stock) || 0,
      discount: parseInt(req.body.discount) || 0,
      inStock: (parseInt(req.body.stock) || 0) > 0,
      isActive: true
    });
    
    await product.save();
    res.json(product);
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update product
app.put('/api/products/:id', authMiddleware, upload.single('image'), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    
    product.name = req.body.name;
    product.nameRu = req.body.nameRu || null;
    product.price = parseInt(req.body.price);
    product.description = req.body.description;
    product.descriptionRu = req.body.descriptionRu || null;
    product.stock = parseInt(req.body.stock) || 0;
    product.discount = parseInt(req.body.discount) || 0;
    product.inStock = (parseInt(req.body.stock) || 0) > 0;
    
    // Yangi rasm yuklangan bo'lsa
    if (req.file) {
      // Eski rasmni o'chirish
      if (product.imageId) {
        await Image.findByIdAndDelete(product.imageId);
      }
      // Yangi rasmni saqlash
      const image = new Image({
        filename: req.file.originalname,
        contentType: req.file.mimetype,
        data: req.file.buffer,
        size: req.file.size
      });
      await image.save();
      product.imageId = image._id;
    } else if (req.body.mainImage !== undefined) {
      product.imageUrl = req.body.mainImage || null;
    }
    
    await product.save();
    res.json(product);
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete product
app.delete('/api/products/:id', authMiddleware, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product) {
      // Rasmni o'chirish
      if (product.imageId) {
        await Image.findByIdAndDelete(product.imageId);
      }
      await Product.findByIdAndDelete(req.params.id);
    }
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get image from MongoDB (for bot)
app.get('/api/image/:id', async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) return res.status(404).json({ error: 'Image not found' });
    
    res.set('Content-Type', image.contentType);
    res.send(image.data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= BUYURTMALAR API =============

// Get orders
app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { status, search, limit = 100 } = req.query;
    let query = {};
    
    if (status && status !== 'all') {
      query.status = status;
    }
    
    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'customerInfo.fullName': { $regex: search, $options: 'i' } },
        { 'customerInfo.phone': { $regex: search, $options: 'i' } }
      ];
    }
    
    const orders = await Order.find(query).sort({ createdAt: -1 }).limit(parseInt(limit));
    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single order
app.get('/api/orders/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update order status
app.put('/api/orders/:id/status', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= FOYDALANUVCHILAR API =============

app.get('/api/users', authMiddleware, async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).limit(50);
    
    const usersWithStats = await Promise.all(users.map(async (user) => {
      // BARCHA buyurtmalarni olish
      const allOrders = await Order.find({ userId: user.userId });
      
      // Jami buyurtmalar soni
      const allOrdersCount = allOrders.length;
      
      // BEKOR QILINGAN buyurtmalar soni (cancelled status)
      const cancelledOrders = allOrders.filter(o => o.status === 'cancelled');
      const cancelledCount = cancelledOrders.length;
      
      // FAOL buyurtmalar (bekor qilinmagan)
      const activeOrders = allOrders.filter(o => o.status !== 'cancelled');
      const activeCount = activeOrders.length;
      
      // TO'LANGAN buyurtmalar (pul hisobiga qo'shiladigan)
      const paidStatuses = ['confirmed', 'processing', 'shipped', 'delivered', 'completed'];
      const paidOrders = allOrders.filter(o => paidStatuses.includes(o.status));
      const totalSpent = paidOrders.reduce((sum, order) => sum + order.total, 0);
      
      console.log(`User ${user.firstName}: Jami=${allOrdersCount}, Bekor=${cancelledCount}, Faol=${activeCount}, Pul=${totalSpent}`);
      
      return {
        _id: user._id,
        userId: user.userId,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        orderCount: allOrdersCount,     // Jami buyurtmalar (bekor qilinganlar ham)
        cancelledCount: cancelledCount,  // Bekor qilinganlar soni
        activeCount: activeCount,        // Faol buyurtmalar soni
        totalSpent: totalSpent,          // To'langan pul
        createdAt: user.createdAt
      };
    }));
    
    // User ID bo'yicha saralash
    usersWithStats.sort((a, b) => a.userId - b.userId);
    
    res.json(usersWithStats);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single user with stats
app.get('/api/users/:id', authMiddleware, async (req, res) => {
  try {
    const user = await User.findOne({ userId: parseInt(req.params.id) });
    if (!user) return res.status(404).json({ error: 'User not found' });
    
    // Faqat bekor qilinmagan buyurtmalarni olish
    const orders = await Order.find({ 
      userId: user.userId,
      status: { $ne: 'cancelled' }
    });
    
    const orderCount = orders.length;
    const totalSpent = orders.reduce((sum, order) => sum + order.total, 0);
    
    res.json({
      _id: user._id,
      userId: user.userId,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      language: user.language,
      orderCount: orderCount,
      totalSpent: totalSpent,
      createdAt: user.createdAt
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============= SERVERLARNI ISHGA TUSHIRISH =============
const WEB_PORT = process.env.WEB_PORT || 3001;

// Web server
app.listen(WEB_PORT, () => {
  console.log(`\n🌐 Web Admin Panel: http://localhost:${WEB_PORT}`);
  console.log(`📡 API: http://localhost:${WEB_PORT}/api`);
  console.log(`📁 Images stored in MongoDB GridFS`);
});

// Telegram bot
bot.launch({
  dropPendingUpdates: true
}).then(() => {
  console.log(`🤖 Telegram Bot ishga tushdi: @${bot.botInfo?.username}`);
  console.log(`👑 Admin ID: ${process.env.ADMIN_IDS}`);
  console.log(`📊 MongoDB: ${mongoose.connection.name}`);
  console.log('\n✅ BARCHA SERVERS ISHGA TUSHDI!');
  console.log('='.repeat(50));
}).catch(err => {
  console.error('❌ Bot ishga tushmadi:', err.message);
  console.log('\n💡 Muammoni hal qilish uchun:');
  console.log('1. Internet ulanishingizni tekshiring');
  console.log('2. Bot tokeni to\'g\'riligini tekshiring');
  console.log('3. /etc/hosts fayliga quyidagilarni qo\'shing:');
  console.log('   149.154.167.91 api.telegram.org');
  console.log('   149.154.167.92 api.telegram.org');
  console.log('   149.154.167.93 api.telegram.org\n');
});

// Graceful shutdown
process.once('SIGINT', () => {
  console.log('\n🛑 Serverlar to\'xtatilmoqda...');
  bot.stop('SIGINT');
  mongoose.disconnect();
  process.exit();
});

process.once('SIGTERM', () => {
  console.log('\n🛑 Serverlar to\'xtatilmoqda...');
  bot.stop('SIGTERM');
  mongoose.disconnect();
  process.exit();
});

module.exports = { bot, app };