
const express = require("express");
const router = express.Router();

const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

// Protect every notification endpoint.
router.use(authMiddleware);

// GET: Fetch notifications for the logged-in user.
router.get("/", (req, res) => {
  try {
    const notifications = db
      .prepare(`
        SELECT id, type, title, message, read, created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC, id DESC
      `)
      .all(req.user.id);

    return res.status(200).json(notifications);
  } catch (error) {
    console.error("Fetch notifications error:", error);

    return res.status(500).json({
      message: "Failed to fetch notifications.",
    });
  }
});

// POST: Create a notification for the logged-in user.
router.post("/", (req, res) => {
  try {
    const { type = "content", title, message } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        message: "Title and message are required.",
      });
    }

    const allowedTypes = [
      "content",
      "schedule",
      "success",
      "warning",
      "error",
      "info",
    ];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid notification type.",
      });
    }

    const result = db
      .prepare(`
        INSERT INTO notifications
          (user_id, type, title, message, read)
        VALUES (?, ?, ?, ?, 0)
      `)
      .run(
        req.user.id,
        type,
        title.trim(),
        message.trim()
      );

    const notification = db
      .prepare(`
        SELECT id, type, title, message, read, created_at
        FROM notifications
        WHERE id = ? AND user_id = ?
      `)
      .get(result.lastInsertRowid, req.user.id);

    return res.status(201).json({
      message: "Notification created successfully.",
      notification,
    });
  } catch (error) {
    console.error("Create notification error:", error);

    return res.status(500).json({
      message: "Failed to create notification.",
    });
  }
});

// PUT: Mark one of the user's notifications as read.
router.put("/:id/read", (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (
      !Number.isSafeInteger(notificationId) ||
      notificationId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    const result = db
      .prepare(`
        UPDATE notifications
        SET read = 1
        WHERE id = ? AND user_id = ?
      `)
      .run(notificationId, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      message: "Notification marked as read.",
    });
  } catch (error) {
    console.error("Mark notification read error:", error);

    return res.status(500).json({
      message: "Failed to update notification.",
    });
  }
});

// PUT: Mark all of the user's notifications as read.
router.put("/read-all", (req, res) => {
  try {
    const result = db
      .prepare(`
        UPDATE notifications
        SET read = 1
        WHERE user_id = ? AND read = 0
      `)
      .run(req.user.id);

    return res.status(200).json({
      message: "All notifications marked as read.",
      updatedCount: result.changes,
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);

    return res.status(500).json({
      message: "Failed to update notifications.",
    });
  }
});

// DELETE: Delete one of the user's notifications.
router.delete("/:id", (req, res) => {
  try {
    const notificationId = Number(req.params.id);

    if (
      !Number.isSafeInteger(notificationId) ||
      notificationId <= 0
    ) {
      return res.status(400).json({
        message: "Invalid notification ID.",
      });
    }

    const result = db
      .prepare(`
        DELETE FROM notifications
        WHERE id = ? AND user_id = ?
      `)
      .run(notificationId, req.user.id);

    if (result.changes === 0) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    return res.status(500).json({
      message: "Failed to delete notification.",
    });
  }
});

// DELETE: Delete all notifications belonging to the logged-in user.
router.delete("/", (req, res) => {
  try {
    const result = db
      .prepare(`
        DELETE FROM notifications
        WHERE user_id = ?
      `)
      .run(req.user.id);

    return res.status(200).json({
      message: "Your notifications have been deleted.",
      deletedCount: result.changes,
    });
  } catch (error) {
    console.error("Delete all notifications error:", error);

    return res.status(500).json({
      message: "Failed to delete notifications.",
    });
  }
});

module.exports = router;
