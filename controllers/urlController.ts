import { Request, Response, NextFunction } from 'express';
import { UrlService } from '../services/urlService';
import { ShortenRequest } from '../types';
import { config } from '../config';

export class UrlController {
  private urlService: UrlService;

  constructor() {
    this.urlService = new UrlService();
  }

  // Middleware for conditional payment on URL redirects
  async   redirectPaymentMiddleware(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { shortId } = req.params;

      if (!shortId) {
        next();
        return;
      }

      // Check if this URL requires payment
      const urlData = await this.urlService.getOriginalUrl(shortId);

      if (!urlData) {
        // URL not found, let the controller handle it
        next();
        return;
      }

      if (!urlData.enablePayPerUse) {
        // No payment required, proceed normally
        next();
        return;
      }

      // For MVP, we'll implement a simple payment check
      // In production, this would integrate with x402-express middleware

      const paymentAmount = urlData.fee || 0.001; // Default fee

      // Check if payment was made (this is a simplified version)
      const hasPaid = req.headers['x-payment-verified'] === 'true' ||
                     req.query.paid === 'true' ||
                     req.headers['x-x402-paid'] === 'true'; // Header that would be set by x402 middleware

      if (hasPaid) {
        next();
      } else {
        // Payment required - return 402 Payment Required
        res.status(402).json({
          error: 'Payment Required',
          message: `This URL requires a payment of ${paymentAmount} USDC to access`,
          payment: {
            amount: paymentAmount,
            currency: 'USDC',
            network: config.x402.privateNetwork,
            sellerAddress: config.x402.paymentAddress
          },
          shortId,
          originalUrl: urlData.originalUrl
        });
      }

    } catch (error) {
      console.error('Error in redirect payment middleware:', error);
      next(); // Continue on error to avoid blocking
    }
  }

  async shortenUrl(req: Request, res: Response): Promise<void> { 
    try {
      const { url, enablePayPerUse, fee }: ShortenRequest = req.body;

      // Basic validation
      if (!url) {
        res.status(400).json({
          error: 'URL is required',
          message: 'Please provide a valid URL to shorten'
        });
        return;
      }

      // Get owner ID from JWT token or session (for future auth)
      const ownerId = req.user?.id || req.headers['x-owner-id'] as string;

      const result = await this.urlService.shortenUrl(
        { url, enablePayPerUse, fee },
        ownerId
      );

      res.status(201).json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error shortening URL:', error);

      if (error instanceof Error) {
        if (error.message === 'Invalid URL provided') {
          res.status(400).json({
            error: 'Invalid URL',
            message: 'Please provide a valid HTTP or HTTPS URL'
          });
          return;
        }
      }

      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to shorten URL. Please try again.'
      });
    }
  }

  async redirectToUrl(req: Request, res: Response): Promise<void> {
    try {
      const { shortId } = req.params;

      if (!shortId) {
        res.status(400).json({
          error: 'Short ID is required'
        });
        return;
      }

      const urlData = await this.urlService.getOriginalUrl(shortId);

      if (!urlData) {
        res.status(404).json({
          error: 'URL not found',
          message: 'The short URL you are looking for does not exist'
        });
        return;
      }

      // For now, redirect directly. X402 integration will be handled by middleware
      res.redirect(urlData.originalUrl);

    } catch (error) {
      console.error('Error redirecting URL:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to redirect to URL'
      });
    }
  }

  async getUserUrls(req: Request, res: Response): Promise<void> {
    try {
      const ownerId = req.user?.id || req.headers['x-owner-id'] as string;

      if (!ownerId) {
        res.status(401).json({
          error: 'Unauthorized',
          message: 'Owner ID is required'
        });
        return;
      }

      const urls = await this.urlService.getUrlsByOwner(ownerId);

      res.json({
        success: true,
        data: urls
      });

    } catch (error) {
      console.error('Error getting user URLs:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to retrieve URLs'
      });
    }
  }

  async getUrlInfo(req: Request, res: Response): Promise<void> {
    try {
      const { url } = req.params;

      // Payment verification is handled by middleware
      // If we reach here, payment has been verified

      res.json({
        success: true,
        data: {
          url: url,
          message: 'URL information accessed successfully',
          paymentProcessed: true,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Error getting URL info:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to get URL information'
      });
    }
  }
}
