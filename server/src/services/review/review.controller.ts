import { Request, Response, NextFunction } from 'express';
import { ReviewService } from './review.service';
import { sendResponse } from '../../lib/response';
import { AuthRequest } from '../../middlewares/auth';

export class ReviewController {
  static async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const review = await ReviewService.createReview(req.body, userId);
      return sendResponse(res, {
        statusCode: 201,
        success: true,
        message: 'Review created successfully',
        data: review,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const reviews = await ReviewService.getAllReviews();
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Reviews retrieved successfully',
        data: reviews,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const review = await ReviewService.getReviewById(req.params.id as string);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Review retrieved successfully',
        data: review,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const userRole = req.user!.role;
      const review = await ReviewService.updateReview(req.params.id as string, req.body, userId, userRole);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Review updated successfully',
        data: review,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const userRole = req.user!.role;
      const result = await ReviewService.deleteReview(req.params.id as string, userId, userRole);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Review deleted successfully',
        data: result,
      });
    } catch (error: any) {
      return next(error);
    }
  }
}
