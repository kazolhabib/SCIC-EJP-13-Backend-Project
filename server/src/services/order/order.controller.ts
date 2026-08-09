import { Response, NextFunction } from 'express';
import { OrderService } from './order.service';
import { sendResponse } from '../../lib/response';
import { AuthRequest } from '../../middlewares/auth';

export class OrderController {
  /**
   * Handles order creation.
   */
  static async create(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const order = await OrderService.createOrder(req.body, userId);
      return sendResponse(res, {
        statusCode: 201,
        success: true,
        message: 'Order created successfully',
        data: order,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  /**
   * Handles retrieving all orders. Filtered by user context or admin role.
   */
  static async getAll(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const userRole = req.user!.role;
      const orders = await OrderService.getAllOrders(userId, userRole);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Orders retrieved successfully',
        data: orders,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  /**
   * Handles retrieving a single order by ID.
   */
  static async getById(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const userRole = req.user!.role;
      const order = await OrderService.getOrderById(req.params.id as string, userId, userRole);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Order retrieved successfully',
        data: order,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  /**
   * Handles updating order details or status.
   */
  static async update(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const userRole = req.user!.role;
      const order = await OrderService.updateOrder(req.params.id as string, req.body, userId, userRole);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Order updated successfully',
        data: order,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  /**
   * Handles soft-deleting an order.
   */
  static async delete(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const userRole = req.user!.role;
      const result = await OrderService.deleteOrder(req.params.id as string, userId, userRole);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Order deleted successfully',
        data: result,
      });
    } catch (error: any) {
      return next(error);
    }
  }
}
