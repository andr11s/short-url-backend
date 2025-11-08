import { Request, Response } from 'express';
import { MetricService } from '../services/metricService';

export class MetricController {
  private metricService: MetricService;

  constructor() {
    this.metricService = new MetricService();
  }

  async getMetrics(req: Request, res: Response): Promise<void> {
    try {
      const { shortId } = req.params;

      if (!shortId) {
        res.status(400).json({
          error: 'Short ID is required'
        });
        return;
      }

      const metrics = await this.metricService.getMetrics(shortId);

      res.json({
        success: true,
        data: metrics
      });

    } catch (error) {
      console.error('Error getting metrics:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve metrics'
      });
    }
  }

  async getAllMetrics(req: Request, res: Response): Promise<void> {
    try {
      const metrics = await this.metricService.getAllMetrics();

      res.json({
        success: true,
        data: metrics
      });

    } catch (error) {
      console.error('Error getting all metrics:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve metrics'
      });
    }
  }

  // Middleware to track clicks
  async trackClick(req: Request, res: Response, next: Function): Promise<void> {
    try {
      const { shortId } = req.params;
      const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'];
      const referrer = req.headers.referer || req.headers.referrer;

      if (shortId) {
        await this.metricService.trackClick(
          shortId,
          ipAddress as string,
          userAgent as string,
          referrer as string
        );
      }

      next();
    } catch (error) {
      console.error('Error tracking click:', error);
      // Don't fail the request if tracking fails, just log it
      next();
    }
  }

  async updatePaidAmount(req: Request, res: Response): Promise<void> {
    try {
      const { shortId } = req.params;
      const { amount } = req.body;

      if (!shortId || typeof amount !== 'number') {
        res.status(400).json({
          error: 'Invalid request',
          message: 'Short ID and amount are required'
        });
        return;
      }

      await this.metricService.updatePaidAmount(shortId, amount);

      res.json({
        success: true,
        message: 'Payment amount updated successfully'
      });

    } catch (error) {
      console.error('Error updating paid amount:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to update payment amount'
      });
    }
  }
}
