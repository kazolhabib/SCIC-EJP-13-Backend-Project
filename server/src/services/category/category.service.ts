import prisma from '../../lib/prisma';

export class CategoryService {
  static async createCategory(data: any) {
    if (!data.name) {
      throw new Error('Category name is required');
    }

    const existing = await prisma.category.findUnique({
      where: { name: data.name },
    });
    if (existing) {
      if (existing.isDeleted) {
        // If it was soft-deleted, restore it
        return prisma.category.update({
          where: { id: existing.id },
          data: { isDeleted: false },
        });
      }
      throw new Error('Category already exists');
    }

    return prisma.category.create({
      data: {
        name: data.name,
      },
    });
  }

  static async getAllCategories() {
    return prisma.category.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getCategoryById(id: string) {
    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
    });
    if (!category) {
      throw new Error('Category not found');
    }
    return category;
  }

  static async updateCategory(id: string, data: any) {
    if (!data.name) {
      throw new Error('Category name is required');
    }

    const category = await prisma.category.findFirst({
      where: { id, isDeleted: false },
    });
    if (!category) {
      throw new Error('Category not found');
    }

    const existingWithName = await prisma.category.findUnique({
      where: { name: data.name },
    });
    if (existingWithName && existingWithName.id !== id) {
      throw new Error('Another category already has this name');
    }

    return prisma.category.update({
      where: { id },
      data: {
        name: data.name,
      },
    });
  }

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
