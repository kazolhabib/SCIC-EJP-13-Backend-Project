import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { sendResponse } from '../../lib/response';

export class UserController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserService.registerUser(req.body);
      return sendResponse(res, {
        statusCode: 201,
        success: true,
        message: 'User registered successfully',
        data: user,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await UserService.loginUser(req.body);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'User logged in successfully',
        data: result,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const users = await UserService.getAllUsers();
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'Users retrieved successfully',
        data: users,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserService.getUserById(req.params.id as string);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'User retrieved successfully',
        data: user,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await UserService.updateUser(req.params.id as string, req.body);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'User updated successfully',
        data: user,
      });
    } catch (error: any) {
      return next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await UserService.deleteUser(req.params.id as string);
      return sendResponse(res, {
        statusCode: 200,
        success: true,
        message: 'User deleted successfully',
        data: result,
      });
    } catch (error: any) {
      return next(error);
    }
  }
}
