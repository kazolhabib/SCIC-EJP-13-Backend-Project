import { Request, Response, NextFunction } from 'express';
import { ProductService } from './product.service';
import { sendResponse } from '../../lib/response';

export class ProductController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.createProduct(req.body);
      return sendResponse(res, {
        statusCode: 201,
        success: true,
        message: 'Product created successfully',
        data: product,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryId, status } = req.query;
      const products = await ProductService.getAllProducts({ categoryId, status });
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Products retrieved successfully',
        data: products,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.getProductById(req.params.id as string);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Product retrieved successfully',
        data: product,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const product = await ProductService.updateProduct(req.params.id as string, req.body);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Product updated successfully',
        data: product,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await ProductService.deleteProduct(req.params.id as string);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Product deleted successfully',
        data: result,
      });
    } catch (error: any) {
      return next(error);
    }
  }
}
