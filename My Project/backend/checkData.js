
const db = require("./database");

console.log("\n========== USERS ==========");

const users = db.prepare(`
  SELECT id, full_name FROM users
`).all();

console.table(users);

console.log("\n========== POSTS BY USER ==========");

const posts = db.prepare(`
  SELECT
    user_id,
    COUNT(*) AS total_posts
  FROM posts
  GROUP BY user_id
`).all();

console.table(posts);

console.log("\n========== POSTS WITH NULL USER ID ==========");

const nullPosts = db.prepare(`
  SELECT COUNT(*) AS total
  FROM posts
  WHERE user_id IS NULL
`).get();

console.log(nullPosts);

console.log("\n========== NOTIFICATIONS BY USER ==========");

const notifications = db.prepare(`
  SELECT
    user_id,
    COUNT(*) AS total_notifications
  FROM notifications
  GROUP BY user_id
`).all();

console.table(notifications);

console.log("\n========== NOTIFICATIONS WITH NULL USER ID ==========");

const nullNotifications = db.prepare(`
  SELECT COUNT(*) AS total
  FROM notifications
  WHERE user_id IS NULL
`).get();

console.log(nullNotifications);

db.close();
