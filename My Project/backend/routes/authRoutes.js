
const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const db = require("../database");

const router = express.Router();

// =========================
// SIGN UP
// =========================
router.post("/signup", async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "Full name, email and password are required.",
      });
    }

    const cleanFullName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const existingUser = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(cleanEmail);

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = db
      .prepare(`
        INSERT INTO users (full_name, email, password)
        VALUES (?, ?, ?)
      `)
      .run(cleanFullName, cleanEmail, hashedPassword);

    const newUser = db
      .prepare(`
        SELECT id, full_name, email, created_at
        FROM users
        WHERE id = ?
      `)
      .get(result.lastInsertRowid);

    return res.status(201).json({
      message: "Account created successfully.",
      user: newUser,
    });
  } catch (error) {
    console.error("Signup error:", error);

    return res.status(500).json({
      message: "Failed to create account.",
    });
  }
});

// =========================
// LOGIN
// =========================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing from backend/.env");

      return res.status(500).json({
        message: "Authentication configuration error.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(cleanEmail);

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const loggedInUser = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      created_at: user.created_at,
    };

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: loggedInUser,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Failed to login.",
    });
  }
});

// =========================
// FORGOT PASSWORD
// =========================
router.post("/forgot-password", (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = db
      .prepare("SELECT id, email FROM users WHERE email = ?")
      .get(cleanEmail);

    // Avoid revealing whether an account exists.
    if (user) {
      const resetToken = crypto.randomBytes(32).toString("hex");
      const expiresAt = Date.now() + 15 * 60 * 1000;

      db.prepare(`
        UPDATE users
        SET reset_token = ?, reset_token_expires = ?
        WHERE id = ?
      `).run(resetToken, expiresAt, user.id);

      console.log("Password reset token generated for:", user.email);
      console.log(
        `Reset URL: http://localhost:5173/reset-password?token=${resetToken}`
      );
    }

    return res.status(200).json({
      message:
        "If an account exists with this email, a password reset link will be sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    return res.status(500).json({
      message: "Failed to process password reset request.",
    });
  }
});

// =========================
// RESET PASSWORD
// =========================
router.post("/reset-password", async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({
        message: "Reset token and new password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long.",
      });
    }

    const user = db
      .prepare("SELECT * FROM users WHERE reset_token = ?")
      .get(token);

    if (!user) {
      return res.status(400).json({
        message: "Invalid or expired password reset link.",
      });
    }

    if (
      !user.reset_token_expires ||
      user.reset_token_expires < Date.now()
    ) {
      return res.status(400).json({
        message: "This password reset link has expired.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    db.prepare(`
      UPDATE users
      SET password = ?,
          reset_token = NULL,
          reset_token_expires = NULL
      WHERE id = ?
    `).run(hashedPassword, user.id);

    return res.status(200).json({
      message: "Password reset successfully.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Failed to reset password.",
    });
  }
});

module.exports = router;
