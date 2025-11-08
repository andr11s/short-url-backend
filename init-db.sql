-- Initialize database for URL Shortener
-- This file runs automatically when the PostgreSQL container starts

-- Create URLs table
CREATE TABLE IF NOT EXISTS urls (
  id SERIAL PRIMARY KEY,
  short_id VARCHAR(10) UNIQUE NOT NULL,
  original_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  owner_id VARCHAR(100),
  enable_pay_per_use BOOLEAN DEFAULT FALSE,
  fee DECIMAL(10,6) DEFAULT 0
);

-- Create metrics table
CREATE TABLE IF NOT EXISTS metrics (
  id SERIAL PRIMARY KEY,
  short_id VARCHAR(10) REFERENCES urls(short_id) ON DELETE CASCADE,
  click_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  ip_address VARCHAR(45),
  paid_amount DECIMAL(10,6) DEFAULT 0,
  user_agent TEXT,
  referrer TEXT
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_urls_short_id ON urls(short_id);
CREATE INDEX IF NOT EXISTS idx_metrics_short_id ON metrics(short_id);
CREATE INDEX IF NOT EXISTS idx_metrics_click_timestamp ON metrics(click_timestamp);

-- Grant permissions to the application user (already created in docker-compose)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO shortener_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO shortener_user;
