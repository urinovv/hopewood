const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  userId: { type: Number, required: true, unique: true },
  username: { type: String, default: null },
  firstName: { type: String, required: true },
  lastName: { type: String, default: null },
  phone: { type: String, default: null },
  language: { type: String, default: 'uz' },
  role: { type: String, default: 'user' },
  cart: {
    items: [{
      productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
      quantity: { type: Number, default: 1 }
    }],
    totalItems: { type: Number, default: 0 }
  },
  orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }],
  totalOrders: { type: Number, default: 0 },
  totalSpent: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Buyurtma qo'shilganda statistikani yangilash
userSchema.methods.updateOrderStats = async function(orderTotal) {
  this.totalOrders += 1;
  this.totalSpent += orderTotal;
  this.orders.push(orderId);
  await this.save();
};

userSchema.methods.addToCart = async function(productId, quantity = 1) {
  const existing = this.cart.items.find(i => i.productId && i.productId.toString() === productId.toString());
  if (existing) {
    existing.quantity += quantity;
  } else {
    this.cart.items.push({ productId, quantity });
  }
  this.cart.totalItems += quantity;
  await this.save();
};

userSchema.methods.removeFromCart = async function(productId) {
  const item = this.cart.items.find(i => i.productId && i.productId.toString() === productId.toString());
  if (item) {
    this.cart.totalItems -= item.quantity;
    this.cart.items = this.cart.items.filter(i => i.productId.toString() !== productId.toString());
    await this.save();
  }
};

userSchema.methods.clearCart = async function() {
  this.cart = { items: [], totalItems: 0 };
  await this.save();
};

module.exports = mongoose.model('User', userSchema);