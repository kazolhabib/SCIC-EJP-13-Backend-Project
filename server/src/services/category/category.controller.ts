import { Request, Response, NextFunction } from 'express';
import { CategoryService } from './category.service';
import { sendResponse } from '../../lib/response';

export class CategoryController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await CategoryService.createCategory(req.body);
      return sendResponse(res, {
        statusCode: 201,
        success: true,
        message: 'Category created successfully',
        data: category,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await CategoryService.getAllCategories();
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Categories retrieved successfully',
        data: categories,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await CategoryService.getCategoryById(req.params.id as string);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Category retrieved successfully',
        data: category,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await CategoryService.updateCategory(req.params.id as string, req.body);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Category updated successfully',
        data: category,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await CategoryService.deleteCategory(req.params.id as string);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Category deleted successfully',
        data: result,
      });
    } catch (error: any) {
      return next(error);
    }
  }
}
