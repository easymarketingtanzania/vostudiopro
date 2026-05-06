-- VO Studio Pro — Database Schema
-- Run this once in Netlify DB / Neon SQL editor to set up tables

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  plan VARCHAR(20) DEFAULT 'free',
  scripts_generated INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Clients table (businesses saved by a user)
CREATE TABLE IF NOT EXISTS clients (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(200) NOT NULL,
  industry VARCHAR(100),
  services TEXT,
  location VARCHAR(200),
  contact VARCHAR(200),
  offer TEXT,
  slogan VARCHAR(300),
  audience TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Scripts table (generated scripts history)
CREATE TABLE IF NOT EXISTS scripts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
  client_name VARCHAR(200) NOT NULL,
  script_text TEXT NOT NULL,
  language VARCHAR(50),
  tone VARCHAR(100),
  duration VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_scripts_user_id ON scripts(user_id);
CREATE INDEX IF NOT EXISTS idx_scripts_created ON scripts(created_at DESC);
