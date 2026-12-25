CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  password TEXT NOT NULL,
  avatar_img TEXT,
  currency_type TEXT NOT NULL DEFAULT 'MNT',
  balance REAL NOT NULL DEFAULT 0,
  bio TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Only a hash of each session token is stored.
CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE INDEX sessions_by_user ON sessions(user_id);

-- Rows without a user_id are the default categories every user sees.
CREATE TABLE category (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  category_img TEXT,
  category_color TEXT NOT NULL DEFAULT '#0166FF',
  iconname TEXT NOT NULL DEFAULT 'home',
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX category_by_user ON category(user_id, created_at);

CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category_id TEXT REFERENCES category(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  amount REAL NOT NULL CHECK (amount > 0),
  transaction_type TEXT NOT NULL DEFAULT 'EXP' CHECK (transaction_type IN ('INC', 'EXP')),
  description TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX transactions_by_user ON transactions(user_id, created_at DESC);
CREATE INDEX transactions_by_category ON transactions(category_id);
