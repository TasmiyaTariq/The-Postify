
const express = require("express");
const db = require("../database");
const authMiddleware = require("../middleware/authMiddleware");
const { createNotification } = require("../utils/notificationHelper");

const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_PLATFORMS = [
  "LinkedIn",
  "Bluesky",
  "Telegram",
  "Threads",
  "Instagram",
  "Medium",
];

const ALLOWED_STATUSES = [
  "Draft",
  "Scheduled",
  "Published",
];

// Configure uploaded file storage.
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  if (
    file.mimetype.startsWith("image/") ||
    file.mimetype.startsWith("video/")
  ) {
    return cb(null, true);
  }

  cb(new Error("Only image and video files are allowed."));
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});

// Protect every post route.
router.use(authMiddleware);

const formatPost = (post) => ({
  ...post,
  platforms: JSON.parse(post.platforms || "[]"),
});

const parsePlatforms = (platforms) => {
  if (typeof platforms === "string") {
    try {
      return JSON.parse(platforms);
    } catch {
      return null;
    }
  }

  return platforms;
};

const validatePost = ({
  content,
  platforms,
  status,
  scheduledAt,
}) => {
  if (typeof content !== "string" || !content.trim()) {
    return "Post content is required.";
  }

  if (content.length > 5000) {
    return "Post content cannot exceed 5000 characters.";
  }

  if (
    !Array.isArray(platforms) ||
    platforms.some(
      (platform) => !ALLOWED_PLATFORMS.includes(platform)
    ) ||
    new Set(platforms).size !== platforms.length
  ) {
    return "Please select valid platforms.";
  }

  if (!platforms.length) {
    return "Please select at least one platform.";
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    return "Invalid post status.";
  }

  if (
    status === "Scheduled" &&
    !(typeof scheduledAt === "string" && scheduledAt.trim())
  ) {
    return "A schedule date and time are required.";
  }

  return null;
};

const deleteUploadedFile = (mediaPath) => {
  if (
    !mediaPath ||
    typeof mediaPath !== "string" ||
    !mediaPath.startsWith("/uploads/")
  ) {
    return;
  }

  const filename = path.basename(mediaPath);
  const filePath = path.join(UPLOAD_DIR, filename);

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

// CREATE POST
router.post("/", upload.single("media"), (req, res) => {
  try {
    const content = req.body.content;
    const platforms = parsePlatforms(req.body.platforms || "[]");
    const status = req.body.status || "Draft";
    const scheduledAt = req.body.scheduledAt || null;

    const mediaName = req.file
      ? `/uploads/${req.file.filename}`
      : req.body.mediaName || null;

    const validationError = validatePost({
      content,
      platforms,
      status,
      scheduledAt,
    });

    if (validationError) {
      if (req.file) deleteUploadedFile(mediaName);

      return res.status(400).json({
        message: validationError,
      });
    }

    const result = db.prepare(`
      INSERT INTO posts
        (content, platforms, status, media_name, scheduled_at, user_id)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      content.trim(),
      JSON.stringify(platforms),
      status,
      mediaName,
      scheduledAt,
      req.user.id
    );

    const newPost = db.prepare(`
      SELECT * FROM posts
      WHERE id = ? AND user_id = ?
    `).get(result.lastInsertRowid, req.user.id);

    createNotification({
      userId: req.user.id,
      type: status === "Scheduled" ? "schedule" : "content",
      title:
        status === "Scheduled"
          ? "Post scheduled successfully"
          : status === "Published"
          ? "Post published successfully"
          : "New post created",
      message:
        status === "Scheduled"
          ? "Your post has been successfully scheduled."
          : status === "Published"
          ? "Your post has been marked as published."
          : "Your new post has been saved to your content library.",
    });

    return res.status(201).json({
      message: "Post created successfully",
      post: formatPost(newPost),
    });
  } catch (error) {
    console.error("Create post error:", error);

    if (req.file) {
      deleteUploadedFile(`/uploads/${req.file.filename}`);
    }

    return res.status(500).json({
      message: "Failed to create post.",
    });
  }
});

// GET ALL POSTS FOR LOGGED-IN USER
router.get("/", (req, res) => {
  try {
    const posts = db.prepare(`
      SELECT * FROM posts
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id);

    return res.status(200).json({
      message: "Posts fetched successfully",
      posts: posts.map(formatPost),
    });
  } catch (error) {
    console.error("Get posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch posts.",
    });
  }
});

// GET ONE POST
router.get("/:id", (req, res) => {
  try {
    const post = db.prepare(`
      SELECT * FROM posts
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    return res.status(200).json({
      message: "Post fetched successfully",
      post: formatPost(post),
    });
  } catch (error) {
    console.error("Get single post error:", error);

    return res.status(500).json({
      message: "Failed to fetch post.",
    });
  }
});

// UPDATE POST
router.put("/:id", upload.single("media"), (req, res) => {
  try {
    const { id } = req.params;

    const existingPost = db.prepare(`
      SELECT * FROM posts
      WHERE id = ? AND user_id = ?
    `).get(id, req.user.id);

    if (!existingPost) {
      if (req.file) {
        deleteUploadedFile(`/uploads/${req.file.filename}`);
      }

      return res.status(404).json({
        message: "Post not found.",
      });
    }

    const content = req.body.content ?? existingPost.content;

    const platforms =
      req.body.platforms !== undefined
        ? parsePlatforms(req.body.platforms)
        : JSON.parse(existingPost.platforms || "[]");

    const status = req.body.status ?? existingPost.status;

    const scheduledAt =
      req.body.scheduledAt !== undefined
        ? req.body.scheduledAt || null
        : existingPost.scheduled_at;

    let mediaName = existingPost.media_name;

    if (req.file) {
      mediaName = `/uploads/${req.file.filename}`;
    } else if (req.body.mediaName !== undefined) {
      mediaName = req.body.mediaName || null;
    }

    const validationError = validatePost({
      content,
      platforms,
      status,
      scheduledAt,
    });

    if (validationError) {
      if (req.file) deleteUploadedFile(mediaName);

      return res.status(400).json({
        message: validationError,
      });
    }

    db.prepare(`
      UPDATE posts
      SET content = ?,
          platforms = ?,
          status = ?,
          media_name = ?,
          scheduled_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      content.trim(),
      JSON.stringify(platforms),
      status,
      mediaName,
      scheduledAt,
      id,
      req.user.id
    );

    if (
      existingPost.media_name &&
      existingPost.media_name !== mediaName
    ) {
      deleteUploadedFile(existingPost.media_name);
    }

    const updatedPost = db.prepare(`
      SELECT * FROM posts
      WHERE id = ? AND user_id = ?
    `).get(id, req.user.id);

    return res.status(200).json({
      message: "Post updated successfully",
      post: formatPost(updatedPost),
    });
  } catch (error) {
    console.error("Update post error:", error);

    if (req.file) {
      deleteUploadedFile(`/uploads/${req.file.filename}`);
    }

    return res.status(500).json({
      message: "Failed to update post.",
    });
  }
});

// DELETE POST
router.delete("/:id", (req, res) => {
  try {
    const post = db.prepare(`
      SELECT * FROM posts
      WHERE id = ? AND user_id = ?
    `).get(req.params.id, req.user.id);

    if (!post) {
      return res.status(404).json({
        message: "Post not found.",
      });
    }

    db.prepare(`
      DELETE FROM posts
      WHERE id = ? AND user_id = ?
    `).run(req.params.id, req.user.id);

    deleteUploadedFile(post.media_name);

    return res.status(200).json({
      message: "Post deleted successfully",
    });
  } catch (error) {
    console.error("Delete post error:", error);

    return res.status(500).json({
      message: "Failed to delete post.",
    });
  }
});

// Handle Multer upload errors.
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "File size cannot exceed 50 MB."
        : error.message;

    return res.status(400).json({ message });
  }

  if (error) {
    return res.status(400).json({
      message: error.message || "File upload failed.",
    });
  }

  next();
});

module.exports = router;
