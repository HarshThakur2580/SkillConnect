const fs = require('fs');

const isImageKitConfigured = () => {
  return Boolean(
    process.env.IMAGEKIT_PUBLIC_KEY &&
      process.env.IMAGEKIT_PRIVATE_KEY &&
      process.env.IMAGEKIT_URL_ENDPOINT
  );
};

const uploadToImageKit = async (file, folder = 'skillconnect') => {
  const fileBuffer = fs.readFileSync(file.path);
  const base64File = `data:${file.mimetype || 'image/jpeg'};base64,${fileBuffer.toString('base64')}`;

  const formData = new FormData();
  formData.append('file', base64File);
  formData.append('fileName', file.filename || file.originalname || `upload-${Date.now()}.jpg`);
  formData.append('folder', folder.startsWith('/') ? folder : `/${folder}`);
  formData.append('useUniqueFileName', 'true');

  const authHeader = Buffer.from(`${process.env.IMAGEKIT_PRIVATE_KEY}:`).toString('base64');

  const response = await fetch('https://upload.imagekit.io/api/v1/files/upload', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${authHeader}`,
    },
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `ImageKit upload failed with status ${response.status}`);
  }

  return data;
};

module.exports = { isImageKitConfigured, uploadToImageKit };
