const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const { isImageKitConfigured, uploadToImageKit } = require('../config/imagekit');

const uploadImage = async (file, folder = 'skillconnect') => {
  if (!file) return '';

  // 1. Prefer ImageKit if configured
  if (isImageKitConfigured()) {
    try {
      const result = await uploadToImageKit(file, folder);
      fs.unlink(file.path, () => {});
      return result.url;
    } catch (error) {
      console.warn('ImageKit upload failed, trying fallback storage:', error.message);
    }
  }

  // 2. Fallback to Cloudinary if configured
  if (isCloudinaryConfigured()) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
      });
      fs.unlink(file.path, () => {});
      return result.secure_url;
    } catch (error) {
      console.warn('Cloudinary upload failed, falling back to local storage:', error.message);
    }
  }

  // 3. Local storage fallback
  return `/uploads/${file.filename}`;
};

module.exports = { uploadImage };
