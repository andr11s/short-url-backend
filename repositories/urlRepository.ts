import { pool } from '../db/connection';
import { Url, Metric } from '../types';

export class UrlRepository {
  async create(urlData: {
    shortId: string;
    originalUrl: string;
    ownerId?: string;
    enablePayPerUse?: boolean;
    fee?: number;
  }): Promise<Url> {
    const { shortId, originalUrl, ownerId, enablePayPerUse = false, fee = 0 } = urlData;

    const result = await pool.query(
      `INSERT INTO urls (short_id, original_url, owner_id, enable_pay_per_use, fee)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, short_id, original_url, created_at, owner_id, enable_pay_per_use, fee`,
      [shortId, originalUrl, ownerId, enablePayPerUse, fee]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      shortId: row.short_id,
      originalUrl: row.original_url,
      createdAt: row.created_at,
      ownerId: row.owner_id,
      enablePayPerUse: row.enable_pay_per_use,
      fee: parseFloat(row.fee) || 0,
    };
  }

  async findByShortId(shortId: string): Promise<Url | null> {
    const result = await pool.query(
      `SELECT id, short_id, original_url, created_at, owner_id, enable_pay_per_use, fee
       FROM urls
       WHERE short_id = $1`,
      [shortId]
    );

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      shortId: row.short_id,
      originalUrl: row.original_url,
      createdAt: row.created_at,
      ownerId: row.owner_id,
      enablePayPerUse: row.enable_pay_per_use,
      fee: parseFloat(row.fee) || 0,
    };
  }

  async findByOwnerId(ownerId: string): Promise<Url[]> {
    const result = await pool.query(
      `SELECT id, short_id, original_url, created_at, owner_id, enable_pay_per_use, fee
       FROM urls
       WHERE owner_id = $1
       ORDER BY created_at DESC`,
      [ownerId]
    );

    return result.rows.map(row => ({
      id: row.id,
      shortId: row.short_id,
      originalUrl: row.original_url,
      createdAt: row.created_at,
      ownerId: row.owner_id,
      enablePayPerUse: row.enable_pay_per_use,
      fee: parseFloat(row.fee) || 0,
    }));
  }

  async exists(shortId: string): Promise<boolean> {
    const result = await pool.query(
      'SELECT 1 FROM urls WHERE short_id = $1',
      [shortId]
    );
    return result.rows.length > 0;
  }
}
