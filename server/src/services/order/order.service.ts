import prisma from '../../lib/prisma';
import { OrderStatus, ProductStatus, CategoryStatus } from '@prisma/client';

export class OrderService {
  /**
   * Creates a new order. Handles stock deduction and total price calculation.
   */
  static async createOrder(data: any, userId: string) {
    if (!data.productId || !data.quantity) {
      throw new Error('ProductId and quantity are required fields');
    }

    const qty = parseInt(data.quantity);
    if (qty <= 0) {
      throw new Error('Quantity must be greater than 0');
    }

    // Use Prisma transaction to ensure atomic execution
    return prisma.$transaction(async (tx) => {
      // 1. Retrieve and validate the product
      const product = await tx.product.findFirst({
        where: {
          id: data.productId,
          isDeleted: false,
          status: ProductStatus.ACTIVE,
          category: {
            isDeleted: false,
            status: CategoryStatus.ACTIVE,
          },
        },
      });

      if (!product) {
        throw new Error('Product not found, is inactive, or belongs to a disabled category');
      }

      // 2. Validate stock availability
      if (product.stock < qty) {
        throw new Error(`Insufficient stock. Only ${product.stock} items remaining.`);
      }

      // 3. Deduct product stock
      await tx.product.update({
        where: { id: product.id },
        data: {
          stock: {
            decrement: qty,
          },
        },
      });

      // 4. Calculate total price
      const totalPrice = product.price * qty;

      // 5. Create the order
      return tx.order.create({
        data: {
          userId,
          productId: product.id,
          quantity: qty,
          totalPrice,
          status: OrderStatus.PENDING,
        },
        include: {
          product: {
            select: {
              id: true,
              title: true,
              price: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });
  }

  /**
   * Retrieves orders based on role. Admins see all, users see only their own.
   */
  static async getAllOrders(userId: string, userRole: string) {
    const whereCondition: any = { isDeleted: false };

    // If it's a regular user, only show their own orders
    if (userRole !== 'ADMIN') {
      whereCondition.userId = userId;
    }

    return prisma.order.findMany({
      where: whereCondition,
      include: {
        product: {
          select: {
            id: true,
            title: true,
            price: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Retrieves a single order by ID. Validates ownership/admin access.
   */
  static async getOrderById(id: string, userId: string, userRole: string) {
    const order = await prisma.order.findFirst({
      where: { id, isDeleted: false },
      include: {
        product: {
          select: {
            id: true,
            title: true,
            price: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      throw new Error('Order not found');
    }

    // Verify authorization
    if (order.userId !== userId && userRole !== 'ADMIN') {
      throw new Error('You do not have permission to view this order');
    }

    return order;
  }

  /**
   * Updates an order. If status is set to CANCELLED, stock is restored.
   */
  static async updateOrder(id: string, data: any, userId: string, userRole: string) {
    return prisma.$transaction(async (tx) => {
      // 1. Fetch current order
      const order = await tx.order.findFirst({
        where: { id, isDeleted: false },
        include: { product: true },
      });

      if (!order) {
        throw new Error('Order not found');
      }

      // 2. Validate permissions
      // Regular users can only modify details (like quantity) of their own PENDING orders
      if (userRole !== 'ADMIN') {
        if (order.userId !== userId) {
          throw new Error('You do not have permission to modify this order');
        }
        if (order.status !== OrderStatus.PENDING) {
          throw new Error('Only pending orders can be updated by customers');
        }
      }

      const updateData: any = {};

      // 3. Handle Quantity update
      if (data.quantity !== undefined) {
        const newQty = parseInt(data.quantity);
        if (newQty <= 0) {
          throw new Error('Quantity must be greater than 0');
        }

        const qtyDifference = newQty - order.quantity;

        if (qtyDifference !== 0) {
          // Check stock limit
          if (order.product.stock < qtyDifference) {
            throw new Error(`Insufficient stock. Cannot adjust order quantity. Available: ${order.product.stock + order.quantity}`);
          }

          // Adjust product stock
          await tx.product.update({
            where: { id: order.productId },
            data: {
              stock: {
                decrement: qtyDifference,
              },
            },
          });

          updateData.quantity = newQty;
          updateData.totalPrice = order.product.price * newQty;
        }
      }

      // 4. Handle Status update
      if (data.status) {
        if (userRole !== 'ADMIN' && data.status !== OrderStatus.CANCELLED) {
          throw new Error('Only admins can change order status (except cancellation)');
        }

        // If transitioning to CANCELLED and it wasn't already cancelled, restore product stock
        if (data.status === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED) {
          await tx.product.update({
            where: { id: order.productId },
            data: {
              stock: {
                increment: updateData.quantity || order.quantity,
              },
            },
          });
        }

        updateData.status = data.status;
      }

      // 5. Save updates
      return tx.order.update({
        where: { id },
        data: updateData,
        include: {
          product: {
            select: {
              id: true,
              title: true,
              price: true,
            },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });
    });
  }

  /**
   * Soft deletes an order. If order is active and not cancelled, restores product stock.
   */
  static async deleteOrder(id: string, userId: string, userRole: string) {
    return prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id, isDeleted: false },
      });

      if (!order) {
        throw new Error('Order not found');
      }

      if (order.userId !== userId && userRole !== 'ADMIN') {
        throw new Error('You do not have permission to delete this order');
      }

      // If the order is deleted and wasn't CANCELLED, restore product stock
      if (order.status !== OrderStatus.CANCELLED) {
        await tx.product.update({
          where: { id: order.productId },
          data: {
            stock: {
              increment: order.quantity,
            },
          },
        });
      }

      await tx.order.update({
        where: { id },
        data: { isDeleted: true },
      });

      return { id };
    });
  }
}
