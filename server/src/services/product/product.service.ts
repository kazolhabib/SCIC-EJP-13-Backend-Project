import prisma from '../../lib/prisma';
import { ProductStatus, CategoryStatus } from '@prisma/client';

export class ProductService {
  /**
   * Creates a new product. Validates category existence and active status.
   */
  static async createProduct(data: any) {
    if (!data.title || !data.price || !data.categoryId) {
      throw new Error('Title, price, and categoryId are required fields');
    }

    // Validate category exists and is active/not deleted
    const category = await prisma.category.findFirst({
      where: { 
        id: data.categoryId, 
        isDeleted: false,
        status: CategoryStatus.ACTIVE
      },
    });
    if (!category) {
      throw new Error('Category not found, is inactive, or has been deleted');
    }

    return prisma.product.create({
      data: {
        title: data.title,
        description: data.description || '',
        price: parseFloat(data.price),
        stock: data.stock !== undefined ? parseInt(data.stock) : 0,
        status: data.status || ProductStatus.ACTIVE,
        categoryId: data.categoryId,
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
      },
    });
  }

  /**
   * Retrieves all products. Filters out products with deleted or inactive categories.
   */
  static async getAllProducts(filters?: any) {
    const whereCondition: any = { 
      isDeleted: false,
      category: {
        isDeleted: false,
        status: CategoryStatus.ACTIVE
      }
    };

    if (filters?.categoryId) {
      whereCondition.categoryId = filters.categoryId;
    }
    if (filters?.status) {
      whereCondition.status = filters.status;
    } else {
      // By default, list only ACTIVE products for general view
      whereCondition.status = ProductStatus.ACTIVE;
    }

    return prisma.product.findMany({
      where: whereCondition,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Retrieves a single product by ID.
   */
  static async getProductById(id: string) {
    const product = await prisma.product.findFirst({
      where: { 
        id, 
        isDeleted: false,
        category: {
          isDeleted: false,
          status: CategoryStatus.ACTIVE
        }
      },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
        reviews: {
          where: { isDeleted: false },
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });
    if (!product) {
      throw new Error('Product not found or belongs to an inactive category');
    }
    return product;
  }

  /**
   * Updates an existing product.
   */
  static async updateProduct(id: string, data: any) {
    const product = await prisma.product.findFirst({
      where: { id, isDeleted: false },
    });
    if (!product) {
      throw new Error('Product not found');
    }

    if (data.categoryId) {
      const category = await prisma.category.findFirst({
        where: { 
          id: data.categoryId, 
          isDeleted: false,
          status: CategoryStatus.ACTIVE
        },
      });
      if (!category) {
        throw new Error('Category not found, is inactive, or has been deleted');
      }
    }

    const updateData: any = {};
    if (data.title) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = parseFloat(data.price);
    if (data.stock !== undefined) updateData.stock = parseInt(data.stock);
    if (data.status) updateData.status = data.status;
    if (data.categoryId) updateData.categoryId = data.categoryId;

    return prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  /**
   * Soft-deletes a product by ID.
   */
  static async deleteProduct(id: string) {
    const product = await prisma.product.findFirst({
      where: { id, isDeleted: false },
    });
    if (!product) {
      throw new Error('Product not found');
    }

    await prisma.product.update({
      where: { id },
      data: { isDeleted: true },
    });
    return { id };
  }
}
