import Notification from '../models/Notification.js';

export const createNotification = async ({
  recipient,
  title,
  message,
  relatedComplaint = null,
}) => {
  try {
    return await Notification.create({
      recipient,
      title,
      message,
      relatedComplaint,
    });
  } catch (error) {
    console.error('Notification creation error:', error.message);
    return null;
  }
};
