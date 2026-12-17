
const express = require("express");
const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

const DEFAULT_SETTINGS = {
  default_platform: "LinkedIn",
  default_tone: "Professional",
  email_notifications: 1,
  schedule_notifications: 1,
  content_notifications: 1,
  theme: "dark",
};

const ALLOWED_PLATFORMS = [
  "LinkedIn",
  "Threads",
  "Instagram",
  "Medium",
];

const ALLOWED_TONES = [
  "Professional",
  "Friendly",
  "Casual",
  "Bold",
  "Educational",
];

const ALLOWED_THEMES = ["dark", "light"];

function getSettings(userId) {
  db.prepare(`
    INSERT OR IGNORE INTO user_settings (user_id)
    VALUES (?)
  `).run(userId);

  return db.prepare(`
    SELECT
      default_platform,
      default_tone,
      email_notifications,
      schedule_notifications,
      content_notifications,
      theme,
      updated_at
    FROM user_settings
    WHERE user_id = ?
  `).get(userId);
}

// GET SETTINGS
router.get("/", authMiddleware, (req, res) => {
  try {
    const settings = getSettings(req.user.id);

    return res.status(200).json({
      message: "Settings loaded successfully.",
      settings,
    });
  } catch (error) {
    console.error("Load settings error:", error);

    return res.status(500).json({
      message: "Failed to load settings.",
    });
  }
});

// UPDATE SETTINGS
router.put("/", authMiddleware, (req, res) => {
  try {
    const userId = req.user.id;
    const {
      default_platform,
      default_tone,
      email_notifications,
      schedule_notifications,
      content_notifications,
      theme,
    } = req.body;

    if (
      default_platform !== undefined &&
      !ALLOWED_PLATFORMS.includes(default_platform)
    ) {
      return res.status(400).json({
        message: "Invalid default platform.",
      });
    }

    if (
      default_tone !== undefined &&
      !ALLOWED_TONES.includes(default_tone)
    ) {
      return res.status(400).json({
        message: "Invalid default tone.",
      });
    }

    if (
      theme !== undefined &&
      !ALLOWED_THEMES.includes(theme)
    ) {
      return res.status(400).json({
        message: "Theme must be dark or light.",
      });
    }

    const notificationFields = {
      email_notifications,
      schedule_notifications,
      content_notifications,
    };

    for (const [field, value] of Object.entries(notificationFields)) {
      if (
        value !== undefined &&
        value !== true &&
        value !== false &&
        value !== 1 &&
        value !== 0
      ) {
        return res.status(400).json({
          message: `${field} must be true or false.`,
        });
      }
    }

    // Ensure the user's settings row exists.
    getSettings(userId);

    const current = getSettings(userId);

    const updated = {
      default_platform:
        default_platform ?? current.default_platform,
      default_tone:
        default_tone ?? current.default_tone,
      email_notifications:
        email_notifications === undefined
          ? current.email_notifications
          : Number(Boolean(email_notifications)),
      schedule_notifications:
        schedule_notifications === undefined
          ? current.schedule_notifications
          : Number(Boolean(schedule_notifications)),
      content_notifications:
        content_notifications === undefined
          ? current.content_notifications
          : Number(Boolean(content_notifications)),
      theme: theme ?? current.theme,
    };

    db.prepare(`
      UPDATE user_settings
      SET
        default_platform = ?,
        default_tone = ?,
        email_notifications = ?,
        schedule_notifications = ?,
        content_notifications = ?,
        theme = ?,
        updated_at = CURRENT_TIMESTAMP
      WHERE user_id = ?
    `).run(
      updated.default_platform,
      updated.default_tone,
      updated.email_notifications,
      updated.schedule_notifications,
      updated.content_notifications,
      updated.theme,
      userId
    );

    return res.status(200).json({
      message: "Settings saved successfully.",
      settings: getSettings(userId),
    });
  } catch (error) {
    console.error("Update settings error:", error);

    return res.status(500).json({
      message: "Failed to save settings.",
    });
  }
});

module.exports = router;
