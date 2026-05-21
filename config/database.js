const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Agar allaqachon ulangan bo'lsa
    if (mongoose.connection.readyState === 1) {
      console.log('✅ MongoDB allaqachon ulangan');
      console.log(`📊 Database: ${mongoose.connection.name}`);
      console.log(`🔗 Host: ${mongoose.connection.host}`);
      return true;
    }
    
    // Agar ulanish jarayonida bo'lsa
    if (mongoose.connection.readyState === 2) {
      console.log('⏳ MongoDB ulanish jarayonida...');
      return true;
    }
    
    console.log('📊 MongoDB ga ulanish...');
    
    // Ulanish opsiyalari
    const options = {
      serverSelectionTimeoutMS: 10000, // 10 soniya
      socketTimeoutMS: 45000,
      connectTimeoutMS: 10000,
    };
    
    await mongoose.connect(process.env.MONGODB_URI, options);
    
    console.log('✅ MongoDB ga muvaffaqiyatli ulandi!');
    console.log(`📊 Database nomi: ${mongoose.connection.name}`);
    console.log(`🔗 Host: ${mongoose.connection.host}`);
    console.log(`🔢 Port: ${mongoose.connection.port}`);
    
    // MongoDB ulanish holatini kuzatish
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB xatosi:', err.message);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB dan uzildi');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB qayta ulandi');
    });
    
    return true;
    
  } catch (error) {
    console.error('❌ MongoDB ulanish xatosi:', error.message);
    console.log('\n💡 Muammoni hal qilish uchun:');
    console.log('1. MongoDB ni ishga tushiring:');
    console.log('   sudo systemctl start mongod');
    console.log('   yoki');
    console.log('   docker run -d -p 27017:27017 --name mongodb mongo:latest');
    console.log('');
    console.log('2. MongoDB holatini tekshiring:');
    console.log('   sudo systemctl status mongod');
    console.log('');
    console.log('3. MongoDB ni qayta ishga tushiring:');
    console.log('   sudo systemctl restart mongod');
    console.log('');
    console.log('4. Yoki MongoDB Atlas cloud dan foydalaning:');
    console.log('   https://www.mongodb.com/cloud/atlas');
    console.log('');
    console.log('5. .env faylini tekshiring:');
    console.log(`   MONGODB_URI=${process.env.MONGODB_URI}`);
    
    return false;
  }
};

// MongoDB holatini tekshirish funksiyasi
const checkDBConnection = async () => {
  const state = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  
  console.log(`📊 MongoDB holati: ${states[state] || 'unknown'} (${state})`);
  return state === 1;
};

// MongoDB dan uzilish
const disconnectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
    console.log('✅ MongoDB dan uzildi');
  }
};

module.exports = { connectDB, checkDBConnection, disconnectDB };