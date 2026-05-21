require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hopewood';

const seed = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB ga ulandi');
    
    // Admin foydalanuvchini yaratish (agar mavjud bo'lmasa)
    const adminIds = process.env.ADMIN_IDS?.split(',').map(id => parseInt(id)) || [];
    
    for (const adminId of adminIds) {
      const existingAdmin = await User.findOne({ userId: adminId });
      if (!existingAdmin) {
        await User.create({
          userId: adminId,
          firstName: 'Admin',
          role: 'admin',
          language: 'uz'
        });
        console.log(`✅ Admin yaratildi: ${adminId}`);
      } else {
        console.log(`⚠️ Admin allaqachon mavjud: ${adminId}`);
      }
    }
    
    console.log('\n✅ Ma\'lumotlar bazasi tayyor!');
    console.log('💡 Mahsulotlarni admin panel orqali qo\'shing\n');
    process.exit();
  } catch (err) {
    console.error('❌ Xatolik:', err);
    process.exit(1);
  }
};

seed();