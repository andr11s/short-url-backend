import { MetricRepository } from '../repositories/metricRepository';
import { Metric, MetricsResponse } from '../types';

export class MetricService {
  private metricRepository: MetricRepository;

  constructor() {
    this.metricRepository = new MetricRepository();
  }

  async trackClick(shortId: string, ipAddress: string, userAgent?: string, referrer?: string): Promise<Metric> {
    return await this.metricRepository.create({
      shortId,
      ipAddress,
      paidAmount: 0, // Will be updated when payment is processed
      userAgent,
      referrer,
    });
  }

  async updatePaidAmount(shortId: string, amount: number): Promise<void> {
    await this.metricRepository.updatePaidAmount(shortId, amount);
  }

  async getMetrics(shortId: string): Promise<MetricsResponse> {
    const metrics = await this.metricRepository.getMetricsByShortId(shortId);

    return {
      shortId,
      totalClicks: metrics.totalClicks,
      totalRevenue: metrics.totalRevenue,
      clicksByDate: metrics.clicksByDate,
    };
  }

  async getAllMetrics(): Promise<Array<{
    shortId: string;
    totalClicks: number;
    totalRevenue: number;
    lastClick: Date | null;
  }>> {
    return await this.metricRepository.getAllMetrics();
  }
}
