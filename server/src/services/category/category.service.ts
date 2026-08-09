import prisma from '../../lib/prisma';
import { CategoryStatus } from '@prisma/client';

export class CategoryService {
  /**
   * Creates a new category. Restores it if it was previously soft-deleted.
   */
  static async createCategory(data: any) {
    if (!data.name) {
      throw new Error('Category name is required');
    }

    // Check if category with this name already exists
    const existing = await prisma.category.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      if (existing.isDeleted) {
        // If it was soft-deleted, restore it and reset status to ACTIVE
        return prisma.category.update({
          where: { id: existing.id },
          data: { isDeleted: false, status: CategoryStatus.ACTIVE },
        });
      }
      throw new Error('Category already exists');
    }

    return prisma.category.create({
      data: {
        name: data.name,
        status: data.status || CategoryStatus.ACTIVE,
      },
    });
  }

  /**
   * Retrieves all active and non-deleted categories.
   */
  static async getAllCategories() {
    return prisma.category.findMany({
      where: { 
        isDeleted: false,
        status: CategoryStatus.ACTIVE 
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Retrieves a single category by its ID.
   */
  static async getCategoryById(id: string) {
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
    });
    if (!category) {
      throw new Error('Category not found');
    }
    return category;
  }

  /**
   * Updates an existing category's name or status.
   */
  static async updateCategory(id: string, data: any) {
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
    });
    if (!category) {
      throw new Error('Category not found');
    }

    const updateData: any = {};
    if (data.name) {
      const existingWithName = await prisma.category.findUnique({
        where: { name: data.name },
      });
      if (existingWithName && existingWithName.id !== id) {
        throw new Error('Another category already has this name');
      }
      updateData.name = data.name;
    }
    
    if (data.status) {
      updateData.status = data.status;
    }

    return prisma.category.update({
      where: { id },
      data: updateData,
    });
  }

  /**
   * Marks a category as soft-deleted.
   */
  static async deleteCategory(id: string) {
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
    });
    if (!category) {
      throw new Error('Category not found');
    }

    await prisma.category.update({
      where: { id },
      data: { isDeleted: true },
    });
    return { id };
  }
}
