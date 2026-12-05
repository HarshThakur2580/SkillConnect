const Notification = require('../models/Notification');

const createNotification = async ({ recipient, sender, message, type = 'system', link = '' }, io = null) => {
  if (!recipient) return null;
  const notification = await Notification.create({
    recipient,
    sender,
    message,
    type,
    link,
  });

  if (io) {
    io.to(`user:${recipient.toString()}`).emit('notification:new', notification);
  }

  return notification;
};

module.exports = { createNotification };
