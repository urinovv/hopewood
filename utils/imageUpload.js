const Image = require('../models/Image');
const fs = require('fs');
const path = require('path');

// Rasmni MongoDB ga yuklash
const uploadImageToDB = async (fileBuffer, filename, contentType, productId = null) => {
  try {
    const image = new Image({
      filename: filename,
      contentType: contentType,
      data: fileBuffer,
      size: fileBuffer.length,
      productId: productId
    });
    await image.save();
    return image._id;
  } catch (error) {
    console.error('Rasm yuklash xatosi:', error);
    return null;
  }
};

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

// Rasmni o'chirish
const deleteImageFromDB = async (imageId) => {
  try {
    await Image.findByIdAndDelete(imageId);
    return true;
  } catch (error) {
    console.error('Rasm o\'chirish xatosi:', error);
    return false;
  }
};

// Fayldan rasm o'qib MongoDB ga yuklash
const uploadLocalFileToDB = async (filePath, productId = null) => {
  try {
    const fileBuffer = fs.readFileSync(filePath);
    const filename = path.basename(filePath);
    const contentType = `image/${path.extname(filePath).substring(1)}`;
    return await uploadImageToDB(fileBuffer, filename, contentType, productId);
  } catch (error) {
    console.error('Local fayl yuklash xatosi:', error);
    return null;
  }
};

module.exports = {
  uploadImageToDB,
  getImageFromDB,
  deleteImageFromDB,
  uploadLocalFileToDB
};