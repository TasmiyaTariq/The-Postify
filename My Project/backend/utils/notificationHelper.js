
const db = require("../database");

// Create a notification for a specific user
const createNotification = ({
  userId,
  type = "content",
  title,
  message,
}) => {
  try {
    // Do not create notifications without a valid user ID.
    if (
      !Number.isInteger(Number(userId)) ||
      Number(userId) <= 0 ||
      !title?.trim() ||
      !message?.trim()
    ) {
      console.error(
        "Notification not created: valid userId, title, and message are required."
      );
      return;
    }

    const result = db
      .prepare(`
        INSERT INTO notifications
          (user_id, type, title, message, read)
        VALUES (?, ?, ?, ?, 0)
      `)
      .run(
        Number(userId),
        type,
        title.trim(),
        message.trim()
      );

    console.log(
      `Notification created for user ${userId}, notification ID ${result.lastInsertRowid}.`
    );
  } catch (error) {
    console.error(
      "Create automatic notification error:",
      error
    );
  }
};

module.exports = {
  createNotification,
};
