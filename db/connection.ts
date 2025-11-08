import { Pool } from 'pg';
import { config } from '../config';

const pool = new Pool({
  connectionString: config.database.url,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export { pool };

export const initDB = async (): Promise<void> => {
  try {
    // Create URLs table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS urls (
        id SERIAL PRIMARY KEY,
        short_id VARCHAR(10) UNIQUE NOT NULL,
        original_url TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        owner_id VARCHAR(100),
        enable_pay_per_use BOOLEAN DEFAULT FALSE,
        fee DECIMAL(10,6) DEFAULT 0
      );
    `);

    // Create metrics table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS metrics (
        id SERIAL PRIMARY KEY,
        short_id VARCHAR(10) REFERENCES urls(short_id) ON DELETE CASCADE,
        click_timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        ip_address VARCHAR(45),
        paid_amount DECIMAL(10,6) DEFAULT 0,
        user_agent TEXT,
        referrer TEXT
      );
    `);

    // Create indexes for better performance
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_urls_short_id ON urls(short_id);
      CREATE INDEX IF NOT EXISTS idx_metrics_short_id ON metrics(short_id);
      CREATE INDEX IF NOT EXISTS idx_metrics_click_timestamp ON metrics(click_timestamp);
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const closeDB = async (): Promise<void> => {
  await pool.end();
  console.log('Database connection closed');
};
