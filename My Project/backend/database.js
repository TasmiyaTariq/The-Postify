const Database = require("better-sqlite3");
const path = require("path");

const dbPath = path.join(__dirname, "thepostify.db");

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    platforms TEXT NOT NULL,
    status TEXT DEFAULT 'Draft',
    media_name TEXT,
    scheduled_at TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS user_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    default_platform TEXT NOT NULL DEFAULT 'LinkedIn',
    default_tone TEXT NOT NULL DEFAULT 'Professional',
    email_notifications INTEGER NOT NULL DEFAULT 1,
    schedule_notifications INTEGER NOT NULL DEFAULT 1,
    content_notifications INTEGER NOT NULL DEFAULT 1,
    theme TEXT NOT NULL DEFAULT 'dark',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

`);

// Add scheduled_at to existing posts table
try {
  db.exec(`
    ALTER TABLE posts
    ADD COLUMN scheduled_at TEXT
  `);
} catch (error) {
  // Column already exists
}

// Add reset_token to existing users table
try {
  db.exec(`
    ALTER TABLE users
    ADD COLUMN reset_token TEXT
  `);
} catch (error) {
  // Column already exists
}

// Add reset_token_expires to existing users table
try {
  db.exec(`
    ALTER TABLE users
    ADD COLUMN reset_token_expires INTEGER
  `);
} catch (error) {
  // Column already exists
}

// Safely add user_id columns to existing tables.
const addColumnIfMissing = (tableName, columnName, definition) => {
  const columns = db
    .prepare(`PRAGMA table_info(${tableName})`)
    .all();

  const columnExists = columns.some(
    (column) => column.name === columnName
  );

  if (!columnExists) {
    db.exec(
      `ALTER TABLE ${tableName} ADD COLUMN ${columnName} ${definition}`
    );

    console.log(
      `Added ${columnName} column to ${tableName}.`
    );
  }
};

addColumnIfMissing("posts", "user_id", "INTEGER REFERENCES users(id)");
addColumnIfMissing(
  "notifications",
  "user_id",
  "INTEGER REFERENCES users(id)"
);

db.exec(`
  CREATE TABLE IF NOT EXISTS linkedin_connections (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    access_token_encrypted TEXT NOT NULL,
    token_expires_at INTEGER NOT NULL,
    scopes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)
      REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS linkedin_oauth_states (
    state_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)
      REFERENCES users(id) ON DELETE CASCADE
  );
`);


console.log(
  "SQLite database connected successfully."
);

module.exports = db;