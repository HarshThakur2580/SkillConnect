const fs = require('fs');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadImage = async (file, folder = 'skillconnect') => {
  if (!file) return '';

  if (isCloudinaryConfigured()) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1200, crop: 'limit', quality: 'auto' }],
      });
      // Remove local temp file after successful Cloudinary upload
      fs.unlink(file.path, () => {});
      return result.secure_url;
    } catch (error) {
      console.warn('Cloudinary upload failed, falling back to local storage:', error.message);
    }
  }

  return `/uploads/${file.filename}`;
};

module.exports = { uploadImage };
