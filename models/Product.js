const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  nameRu: { type: String, default: null },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  descriptionRu: { type: String, default: null },
  imageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Image' }, // MongoDB dagi rasm ID si
  imageUrl: { type: String, default: null }, // URL manzil (ixtiyoriy)
  stock: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  inStock: { type: Boolean, default: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

productSchema.virtual('currentPrice').get(function() {
  if (this.discount > 0) {
    return Math.round(this.price * (1 - this.discount / 100));
  }
  return this.price;
});

productSchema.methods.decreaseStock = async function(quantity = 1) {
  if (this.stock >= quantity) {
    this.stock -= quantity;
    this.inStock = this.stock > 0;
    await this.save();
    return true;
  }
  return false;
};

module.exports = mongoose.model('Product', productSchema);