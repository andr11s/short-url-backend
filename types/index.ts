export interface Url {
  id: number;
  shortId: string;
  originalUrl: string;
  createdAt: Date;
  ownerId?: string;
  enablePayPerUse?: boolean;
  fee?: number;
}

export interface Metric {
  id: number;
  shortId: string;
  clickTimestamp: Date;
  ipAddress: string;
  paidAmount: number;
  userAgent?: string;
  referrer?: string;
}

export interface ShortenRequest {
  url: string;
  enablePayPerUse?: boolean;
  fee?: number;
}

export interface ShortenResponse {
  shortUrl: string;
  shortId: string;
  originalUrl: string;
  enablePayPerUse?: boolean;
  fee?: number;
}

export interface MetricsResponse {
  shortId: string;
  totalClicks: number;
  totalRevenue: number;
  clicksByDate: Array<{
    date: string;
    clicks: number;
    revenue: number;
  }>;
}
