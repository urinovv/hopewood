const Product = require('../models/Product');
const Category = require('../models/Category');
const User = require('../models/User');
const Image = require('../models/Image');
const { Markup } = require('telegraf');
const { formatPrice } = require('../utils/helpers');

// Rasmni MongoDB dan olish
const getImageFromDB = async (imageId) => {
  try {
    const image = await Image.findById(imageId);
    if (!image) return null;
    return image;
  } catch (error) {
    console.error('Rasm olish xatosi:', error);
    return null;
  }
};

// Mahsulot rasmini ko'rsatish (MongoDB dan)
const showProductImage = async (ctx, productId) => {
  try {
    const product = await Product.findById(productId);
    if (!product) {
      return ctx.reply('❌ Mahsulot topilmadi!');
    }
    
    const user = await User.findOne({ userId: ctx.from.id });
    const lang = user?.language || 'uz';
    
    // MongoDB dan rasmni olish
    if (product.imageId) {
      const image = await getImageFromDB(product.imageId);
      if (image) {
        const caption = `🖼️ *${product.name}* ${lang === 'uz' ? 'rasmi' : 'изображение'}`;
        const buttons = Markup.inlineKeyboard([
          [Markup.button.callback('⬅️ ' + (lang === 'uz' ? 'Orqaga' : 'Назад'), `back_to_product_${product._id}`)]
        ]);
        
        // Rasmni buffer formatida yuborish
        await ctx.replyWithPhoto({ source: image.data }, {
          caption: caption,
          parse_mode: 'Markdown',
          ...buttons
        });
        return;
      }
    }
    
    // Agar URL rasm bo'lsa
    if (product.imageUrl) {
      await ctx.replyWithPhoto(product.imageUrl, {
        caption: `🖼️ *${product.name}* ${lang === 'uz' ? 'rasmi' : 'изображение'}`,
        parse_mode: 'Markdown'
      });
      return;
    }
    
    const noImageText = lang === 'uz' 
      ? '❌ Bu mahsulot uchun rasm mavjud emas.'
      : '❌ Изображение для этого товара отсутствует.';
    await ctx.reply(noImageText);
    
  } catch (error) {
    console.error('Show product image error:', error);
    await ctx.reply('❌ Xatolik yuz berdi.');
  }
};

// Mahsulotlar katalogi (rasm va pagination bilan)
const showCatalog = async (ctx, page = 1) => {
  try {
    const limit = 5;
    const skip = (page - 1) * limit;
    
    const user = await User.findOne({ userId: ctx.from.id });
    const lang = user?.language || 'uz';
    
    const total = await Product.countDocuments({ isActive: true });
    const totalPages = Math.ceil(total / limit);
    
    const products = await Product.find({ isActive: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    if (products.length === 0) {
      const emptyText = lang === 'uz' 
        ? '😔 Hozircha mahsulotlar mavjud emas.'
        : '😔 Товары пока отсутствуют.';
      return ctx.reply(emptyText);
    }
    
    const pageInfo = lang === 'uz'
      ? `🏺 *Mahsulotlar katalogi*\n\n📄 Sahifa ${page}/${totalPages} | 📊 Jami ${total} ta mahsulot`
      : `🏺 *Каталог товаров*\n\n📄 Страница ${page}/${totalPages} | 📊 Всего ${total} товаров`;
    
    await ctx.replyWithHTML(pageInfo);
    
    for (const product of products) {
      const name = lang === 'ru' && product.nameRu ? product.nameRu : product.name;
      const description = (lang === 'ru' && product.descriptionRu) 
        ? product.descriptionRu.substring(0, 80) 
        : product.description.substring(0, 80);
      
      const inStockText = lang === 'uz' ? '✅ Bor' : '✅ В наличии';
      const outStockText = lang === 'uz' ? '❌ Yo\'q' : '❌ Нет';
      
      let priceText = `💰 ${formatPrice(product.currentPrice || product.price)}`;
      if (product.discount > 0) {
        priceText = `💰 ~~${formatPrice(product.price)}~~ → ${formatPrice(product.currentPrice)} (${product.discount}% ${lang === 'uz' ? 'chegirma' : 'скидка'})`;
      }
      
      const stock = product.stock || 0;
      const caption = `*${name}*\n\n📝 ${description}...\n\n${priceText}\n${product.inStock ? inStockText : outStockText}\n📦 Qoldiq: ${stock} dona`;
      
      const buttons = Markup.inlineKeyboard([
        [
          Markup.button.callback('🖼️ ' + (lang === 'uz' ? 'Rasmni ko\'rish' : 'Показать фото'), `show_image_${product._id}`),
          Markup.button.callback('🛒 ' + (lang === 'uz' ? 'Savatchaga' : 'В корзину'), `add_to_cart_${product._id}`)
        ]
      ]);
      
      await ctx.replyWithHTML(caption, buttons);
    }
    
    if (totalPages > 1) {
      const navButtons = [];
      if (page > 1) {
        navButtons.push(Markup.button.callback('◀️ ' + (lang === 'uz' ? 'Oldingi' : 'Назад'), `catalog_page_${page - 1}`));
      }
      if (page < totalPages) {
        navButtons.push(Markup.button.callback((lang === 'uz' ? 'Keyingi' : 'Вперед') + ' ▶️', `catalog_page_${page + 1}`));
      }
      
      if (navButtons.length > 0) {
        await ctx.reply((lang === 'uz' ? '📖 Sahifalar' : '📖 Страницы'), Markup.inlineKeyboard([navButtons]));
      }
    }
    
  } catch (error) {
    console.error('Show catalog error:', error);
    const user = await User.findOne({ userId: ctx.from.id });
    const lang = user?.language || 'uz';
    const errorText = lang === 'uz' 
      ? '❌ Xatolik yuz berdi. Qaytadan urinib ko\'ring.'
      : '❌ Произошла ошибка. Попробуйте еще раз.';
    await ctx.reply(errorText);
  }
};

// Mahsulot detali (to'liq ma'lumot)
const productDetail = async (ctx, productId) => {
  try {
    const product = await Product.findById(productId);
    if (!product) {
      return ctx.reply('❌ Mahsulot topilmadi!');
    }
    
    const user = await User.findOne({ userId: ctx.from.id });
    const lang = user?.language || 'uz';
    
    const name = lang === 'ru' && product.nameRu ? product.nameRu : product.name;
    const description = (lang === 'ru' && product.descriptionRu) 
      ? product.descriptionRu 
      : product.description;
    
    const inStockText = lang === 'uz' ? 'Mavjud' : 'В наличии';
    const outStockText = lang === 'uz' ? 'Mavjud emas' : 'Нет в наличии';
    const priceLabel = lang === 'uz' ? 'Narxi' : 'Цена';
    const discountLabel = lang === 'uz' ? 'Chegirma' : 'Скидка';
    const stockLabel = lang === 'uz' ? 'Qoldiq' : 'Остаток';
    const statusLabel = lang === 'uz' ? 'Holati' : 'Статус';
    
    const currentPrice = product.currentPrice || product.price;
    let priceText = `*${priceLabel}:* ${formatPrice(currentPrice)}`;
    if (product.discount > 0) {
      priceText = `*${priceLabel}:* ~~${formatPrice(product.price)}~~ → ${formatPrice(currentPrice)}\n*${discountLabel}:* ${product.discount}%`;
    }
    
    const stock = product.stock || 0;
    
    const message = `🏺 *${name}*\n\n📝 *Tavsif:* ${description}\n\n${priceText}\n\n*${stockLabel}:* ${stock} dona\n*${statusLabel}:* ${product.inStock ? inStockText : outStockText}`;
    
    const buttons = Markup.inlineKeyboard([
      [Markup.button.callback('🖼️ ' + (lang === 'uz' ? 'Rasmni ko\'rish' : 'Показать фото'), `show_image_${product._id}`)],
      [Markup.button.callback('🛒 ' + (lang === 'uz' ? 'Savatchaga qo\'shish' : 'В корзину'), `add_to_cart_${product._id}`)],
      [Markup.button.callback('⬅️ ' + (lang === 'uz' ? 'Katalogga qaytish' : 'Назад в каталог'), 'back_to_catalog')]
    ]);
    
    // Rasmni tekshirish va ko'rsatish
    if (product.imageId) {
      const image = await getImageFromDB(product.imageId);
      if (image) {
        try {
          await ctx.replyWithPhoto({ source: image.data }, {
            caption: message,
            parse_mode: 'Markdown',
            ...buttons
          });
          return;
        } catch (err) {
          console.error('Rasm yuklash xatosi:', err.message);
        }
      }
    }
    
    if (product.imageUrl) {
      try {
        await ctx.replyWithPhoto(product.imageUrl, {
          caption: message,
          parse_mode: 'Markdown',
          ...buttons
        });
        return;
      } catch (err) {
        console.error('URL rasm yuklash xatosi:', err.message);
      }
    }
    
    // Rasm bo'lmasa faqat matn
    await ctx.replyWithHTML(message, buttons);
    
  } catch (error) {
    console.error('Product detail error:', error);
    await ctx.reply('❌ Xatolik yuz berdi.');
  }
};

// Kategoriyalarni ko'rsatish
const showCategories = async (ctx) => {
  try {
    const user = await User.findOne({ userId: ctx.from.id });
    const lang = user?.language || 'uz';
    
    const categories = await Category.find({ isActive: true }).sort({ order: 1 });
    
    if (categories.length === 0) {
      const emptyText = lang === 'uz' 
        ? '😔 Hozircha kategoriyalar mavjud emas.'
        : '😔 Категории пока отсутствуют.';
      return ctx.reply(emptyText);
    }
    
    const buttons = [];
    for (const category of categories) {
      let catName = category.name;
      if (lang === 'ru' && category.nameRu) {
        catName = category.nameRu;
      }
      buttons.push([Markup.button.callback(`${category.icon || '📂'} ${catName}`, `category_${category.slug}`)]);
    }
    
    buttons.push([Markup.button.callback('⬅️ ' + (lang === 'uz' ? 'Bosh menyu' : 'Главное меню'), 'back_to_main')]);
    
    const title = lang === 'uz' ? '📂 *Mahsulot kategoriyalari*' : '📂 *Категории товаров*';
    await ctx.reply(title, { parse_mode: 'Markdown', ...Markup.inlineKeyboard(buttons) });
    
  } catch (error) {
    console.error('Show categories error:', error);
    await ctx.reply('❌ Xatolik yuz berdi.');
  }
};

// Kategoriya bo'yicha mahsulotlar
const productsByCategory = async (ctx, slug) => {
  try {
    const user = await User.findOne({ userId: ctx.from.id });
    const lang = user?.language || 'uz';
    
    const category = await Category.findOne({ slug });
    if (!category) {
      const notFoundText = lang === 'uz' 
        ? '❌ Kategoriya topilmadi!'
        : '❌ Категория не найдена!';
      return ctx.reply(notFoundText);
    }
    
    let catName = category.name;
    if (lang === 'ru' && category.nameRu) {
      catName = category.nameRu;
    }
    
    const products = await Product.find({ category: category.name, isActive: true });
    
    if (products.length === 0) {
      const emptyText = lang === 'uz' 
        ? `😔 "${catName}" kategoriyasida mahsulotlar yo'q.`
        : `😔 В категории "${catName}" нет товаров.`;
      return ctx.reply(emptyText);
    }
    
    const title = lang === 'uz' 
      ? `🏺 *${catName}* kategoriyasi\n\n`
      : `🏺 *${catName}* категория\n\n`;
    
    let message = title;
    const buttons = [];
    
    for (const product of products) {
      const productName = (lang === 'ru' && product.nameRu) ? product.nameRu : product.name;
      message += `🪴 ${productName} - ${formatPrice(product.currentPrice || product.price)}\n`;
      buttons.push([Markup.button.callback(`🛒 ${productName}`, `add_to_cart_${product._id}`)]);
    }
    
    buttons.push([Markup.button.callback('⬅️ ' + (lang === 'uz' ? 'Kategoriyalar' : 'Категории'), 'back_to_categories')]);
    
    await ctx.replyWithHTML(message, Markup.inlineKeyboard(buttons));
    
  } catch (error) {
    console.error('Products by category error:', error);
    await ctx.reply('❌ Xatolik yuz berdi.');
  }
};

module.exports = { 
  showCatalog, 
  productDetail, 
  showCategories, 
  productsByCategory,
  showProductImage
};