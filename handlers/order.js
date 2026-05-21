const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { Markup } = require('telegraf');
const { formatPrice, validatePhone, formatPhone } = require('../utils/helpers');

const orderStates = new Map();

const showCart = async (ctx) => {
  try {
    const user = await User.findOne({ userId: ctx.from.id }).populate('cart.items.productId');
    
    if (!user?.cart?.items?.length) {
      return ctx.reply('🛍 *Savatchangiz bo\'sh*', { parse_mode: 'Markdown' });
    }
    
    let message = '🛍 *Savatchingiz*\n\n';
    let total = 0;
    
    for (const item of user.cart.items) {
      const p = item.productId;
      if (!p) continue;
      const price = p.currentPrice || p.price;
      const itemTotal = price * item.quantity;
      total += itemTotal;
      message += `🪴 ${p.name}\n💰 ${formatPrice(price)} × ${item.quantity} = ${formatPrice(itemTotal)}\n─────────────────\n`;
    }
    
    message += `\n📦 Jami: ${formatPrice(total)}\n🚚 Yetkazib berish: ${formatPrice(30000)}\n💰 Umumiy: ${formatPrice(total + 30000)}`;
    
    const buttons = Markup.inlineKeyboard([
      [Markup.button.callback('✅ Buyurtma berish', 'order_checkout')],
      [Markup.button.callback('🗑 Tozalash', 'clear_cart')],
      [Markup.button.callback('⬅️ Orqaga', 'back_to_catalog')]
    ]);
    
    await ctx.replyWithHTML(message, buttons);
  } catch (err) {
    console.error('Show cart error:', err);
    await ctx.reply('❌ Xatolik yuz berdi');
  }
};

const addToCart = async (ctx, productId) => {
  try {
    const product = await Product.findById(productId);
    if (!product || !product.inStock) {
      return ctx.reply('❌ Mahsulot mavjud emas');
    }
    
    let user = await User.findOne({ userId: ctx.from.id });
    if (!user) {
      user = new User({ 
        userId: ctx.from.id, 
        firstName: ctx.from.first_name,
        username: ctx.from.username
      });
      await user.save();
    }
    
    await user.addToCart(productId);
    await ctx.reply(`✅ "${product.name}" savatchaga qo'shildi!`);
  } catch (err) {
    console.error('Add to cart error:', err);
    await ctx.reply('❌ Xatolik yuz berdi');
  }
};

const clearCart = async (ctx) => {
  try {
    const user = await User.findOne({ userId: ctx.from.id });
    if (user) await user.clearCart();
    await ctx.reply('🗑 Savatcha tozalandi');
    await showCart(ctx);
  } catch (err) {
    console.error('Clear cart error:', err);
    await ctx.reply('❌ Xatolik yuz berdi');
  }
};

const startOrder = async (ctx) => {
  try {
    const user = await User.findOne({ userId: ctx.from.id }).populate('cart.items.productId');
    if (!user?.cart?.items?.length) {
      return ctx.reply('❌ Savatchangiz bo\'sh');
    }
    
    orderStates.set(ctx.from.id, { step: 'phone' });
    await ctx.reply('📞 *Buyurtma berish*\n\nIltimos, telefon raqamingizni kiriting:\n+998 90 123 45 67', { parse_mode: 'Markdown' });
  } catch (err) {
    console.error('Start order error:', err);
    await ctx.reply('❌ Xatolik yuz berdi');
  }
};

const handleOrderMessage = async (ctx) => {
  try {
    const state = orderStates.get(ctx.from.id);
    if (!state) return false;
    
    const text = ctx.message.text;
    
    if (state.step === 'phone') {
      if (!validatePhone(text)) {
        await ctx.reply('❌ Noto\'g\'ri format! Qaytadan kiriting:\n+998 90 123 45 67');
        return true;
      }
      
      const phone = formatPhone(text);
      const user = await User.findOne({ userId: ctx.from.id }).populate('cart.items.productId');
      
      if (!user?.cart?.items?.length) {
        orderStates.delete(ctx.from.id);
        await ctx.reply('❌ Savatchangiz bo\'sh');
        return true;
      }
      
      let items = [], subtotal = 0;
      
      for (const item of user.cart.items) {
        const p = item.productId;
        if (!p) continue;
        const price = p.currentPrice || p.price;
        const total = price * item.quantity;
        subtotal += total;
        items.push({
          productId: p._id,
          name: p.name,
          price,
          quantity: item.quantity,
          total
        });
        await p.decreaseStock(item.quantity);
      }
      
      const order = new Order({
        userId: ctx.from.id,
        username: ctx.from.username,
        items,
        customerInfo: {
          fullName: ctx.from.first_name || 'Mijoz',
          phone: phone,
          address: 'Yetkazib berish orqali',
          note: ''
        },
        subtotal,
        total: subtotal + 30000
      });
      
      await order.save();
      
      // Foydalanuvchi statistikasini yangilash
      user.totalOrders = (user.totalOrders || 0) + 1;
      user.totalSpent = (user.totalSpent || 0) + (subtotal + 30000);
      user.orders.push(order._id);
      await user.clearCart();
      await user.save();
      
      await ctx.replyWithHTML(
        `✅ *Buyurtma qabul qilindi!*\n\n` +
        `🆔 Buyurtma raqami: ${order.orderNumber}\n` +
        `💰 Summa: ${formatPrice(order.total)}\n\n` +
        `Tez orada siz bilan bog'lanamiz!`
      );
      
      const admins = process.env.ADMIN_IDS?.split(',').map(Number) || [];
      for (const admin of admins) {
        try {
          await ctx.telegram.sendMessage(admin, 
            `🆕 *YANGI BUYURTMA!*\n\n` +
            `👤 Mijoz: ${ctx.from.first_name}\n` +
            `📞 Tel: ${phone}\n` +
            `💰 Summa: ${formatPrice(order.total)}\n` +
            `🆔 Buyurtma: ${order.orderNumber}`,
            { parse_mode: 'Markdown' }
          );
        } catch(e) {}
      }
      
      orderStates.delete(ctx.from.id);
    }
    
    return true;
  } catch (err) {
    console.error('Handle order message error:', err);
    orderStates.delete(ctx.from.id);
    await ctx.reply('❌ Xatolik yuz berdi. Qaytadan urinib ko\'ring.');
    return false;
  }
};

const myOrders = async (ctx) => {
  try {
    const orders = await Order.find({ userId: ctx.from.id }).sort({ createdAt: -1 }).limit(10);
    if (!orders.length) {
      return ctx.reply('📭 Sizning buyurtmalaringiz yo\'q');
    }
    
    let message = '📦 *Buyurtmalaringiz*\n\n';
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
      message += `🆔 *${o.orderNumber}*\n`;
      message += `📅 ${o.createdAt.toLocaleDateString()}\n`;
      message += `📊 ${statusMap[o.status] || o.status}\n`;
      message += `💰 ${formatPrice(o.total)}\n`;
      message += `─────────────────\n\n`;
    }
    
    await ctx.replyWithHTML(message);
  } catch (err) {
    console.error('My orders error:', err);
    await ctx.reply('❌ Xatolik yuz berdi');
  }
};

module.exports = { showCart, addToCart, clearCart, startOrder, handleOrderMessage, myOrders };