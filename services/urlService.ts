import shortid from 'shortid';
import { UrlRepository } from '../repositories/urlRepository';
import { MetricRepository } from '../repositories/metricRepository';
import { Url, ShortenRequest, ShortenResponse } from '../types';
import { config } from '../config';

export class UrlService {
  private urlRepository: UrlRepository;
  private metricRepository: MetricRepository;

  constructor() {
    this.urlRepository = new UrlRepository();
    this.metricRepository = new MetricRepository();
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return url.startsWith('http://') || url.startsWith('https://');
    } catch {
      return false;
    }
  }

  private generateShortId(): string {
    return shortid.generate().slice(0, 8);
  }

  async shortenUrl(request: ShortenRequest, ownerId?: string): Promise<ShortenResponse> {
    const { url, enablePayPerUse = false, fee = 0 } = request;

    // Validate URL
    if (!url || !this.isValidUrl(url)) {
      throw new Error('Invalid URL provided');
    }

    // Generate unique short ID
    let shortId: string;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      shortId = this.generateShortId();
      attempts++;
      if (attempts >= maxAttempts) {
        throw new Error('Failed to generate unique short ID');
      }
    } while (await this.urlRepository.exists(shortId));

    // Create URL record
    const urlRecord = await this.urlRepository.create({
      shortId,
      originalUrl: url,
      ownerId,
      enablePayPerUse,
      fee,
    });

    const baseUrl = config.server.baseUrl;
    const shortUrl = `${baseUrl}/${shortId}`;

    return {
      shortUrl,
      shortId,
      originalUrl: urlRecord.originalUrl,
      enablePayPerUse: urlRecord.enablePayPerUse,
      fee: urlRecord.fee,
    };
  }

  async getOriginalUrl(shortId: string): Promise<Url | null> {
    return await this.urlRepository.findByShortId(shortId);
  }

  async getUrlsByOwner(ownerId: string): Promise<Url[]> {
    return await this.urlRepository.findByOwnerId(ownerId);
  }
}
