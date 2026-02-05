const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error('Error creating users table:', err.message);
    } else {
      console.log('Users table ready');
    }
  });

  db.run(`
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      symbol TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE(user_id, symbol)
    )
  `, (err) => {
    if (err) {
      console.error('Error creating favorites table:', err.message);
    } else {
      console.log('Favorites table ready');
    }
  });

  const usersToSeed = [
    { email: 'admin@teste.com', password: '123456' },
    { email: 'admin2@teste.com', password: '123456' }
  ];

  usersToSeed.forEach(user => {
    db.get('SELECT id FROM users WHERE email = ?', [user.email], (err, row) => {
      if (err) {
        console.error(`Error checking for user ${user.email}:`, err.message);
      } else if (!row) {
        bcrypt.hash(user.password, 10, (err, hash) => {
          if (err) {
            console.error(`Error hashing password for ${user.email}:`, err.message);
          } else {
            db.run(
              'INSERT INTO users (email, password_hash) VALUES (?, ?)',
              [user.email, hash],
              (err) => {
                if (err) {
                  console.error(`Error creating user ${user.email}:`, err.message);
                } else {
                  console.log(`User created: ${user.email} / ${user.password}`);
                }
              }
            );
          }
        });
      } else {
        console.log(`User already exists: ${user.email}`);
      }
    });
  });
});

module.exports = db;
