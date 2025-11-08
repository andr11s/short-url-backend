import { pool } from '../db/connection';
import { Metric } from '../types';

export class MetricRepository {
  async create(metricData: {
    shortId: string;
    ipAddress: string;
    paidAmount?: number;
    userAgent?: string;
    referrer?: string;
  }): Promise<Metric> {
    const { shortId, ipAddress, paidAmount = 0, userAgent, referrer } = metricData;

    const result = await pool.query(
      `INSERT INTO metrics (short_id, ip_address, paid_amount, user_agent, referrer)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, short_id, click_timestamp, ip_address, paid_amount, user_agent, referrer`,
      [shortId, ipAddress, paidAmount, userAgent, referrer]
    );

    const row = result.rows[0];
    return {
      id: row.id,
      shortId: row.short_id,
      clickTimestamp: row.click_timestamp,
      ipAddress: row.ip_address,
      paidAmount: parseFloat(row.paid_amount) || 0,
      userAgent: row.user_agent,
      referrer: row.referrer,
    };
  }

  async getMetricsByShortId(shortId: string): Promise<{
    totalClicks: number;
    totalRevenue: number;
    clicksByDate: Array<{ date: string; clicks: number; revenue: number }>;
  }> {
    // Get total clicks and revenue
    const summaryResult = await pool.query(
      `SELECT
        COUNT(*) as total_clicks,
        COALESCE(SUM(paid_amount), 0) as total_revenue
       FROM metrics
       WHERE short_id = $1`,
      [shortId]
    );

    // Get clicks by date
    const clicksByDateResult = await pool.query(
      `SELECT
        DATE(click_timestamp) as date,
        COUNT(*) as clicks,
        COALESCE(SUM(paid_amount), 0) as revenue
       FROM metrics
       WHERE short_id = $1
       GROUP BY DATE(click_timestamp)
       ORDER BY DATE(click_timestamp) DESC`,
      [shortId]
    );

    const summary = summaryResult.rows[0];
    const clicksByDate = clicksByDateResult.rows.map(row => ({
      date: row.date.toISOString().split('T')[0],
      clicks: parseInt(row.clicks),
      revenue: parseFloat(row.revenue) || 0,
    }));

    return {
      totalClicks: parseInt(summary.total_clicks),
      totalRevenue: parseFloat(summary.total_revenue) || 0,
      clicksByDate,
    };
  }

  async getAllMetrics(): Promise<Array<{
    shortId: string;
    totalClicks: number;
    totalRevenue: number;
    lastClick: Date | null;
  }>> {
    const result = await pool.query(
      `SELECT
        m.short_id,
        COUNT(m.*) as total_clicks,
        COALESCE(SUM(m.paid_amount), 0) as total_revenue,
        MAX(m.click_timestamp) as last_click
       FROM metrics m
       GROUP BY m.short_id
       ORDER BY total_clicks DESC`
    );

    return result.rows.map(row => ({
      shortId: row.short_id,
      totalClicks: parseInt(row.total_clicks),
      totalRevenue: parseFloat(row.total_revenue) || 0,
      lastClick: row.last_click,
    }));
  }

  async updatePaidAmount(shortId: string, amount: number): Promise<void> {
    // Update the most recent metric entry for this shortId
    await pool.query(
      `UPDATE metrics
       SET paid_amount = $2
       WHERE short_id = $1
       AND click_timestamp = (
         SELECT MAX(click_timestamp)
         FROM metrics
         WHERE short_id = $1
       )`,
      [shortId, amount]
    );
  }
}
