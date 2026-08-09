import prisma from '../../lib/prisma';

export class ReviewService {
  static async createReview(data: any, userId: string) {
    if (data.rating === undefined || !data.comment || !data.productId) {
      throw new Error('Rating, comment, and productId are required fields');
    }

    const product = await prisma.product.findFirst({
      where: { id: data.productId, isDeleted: false },
    });
    if (!product) {
      throw new Error('Product not found or has been deleted');
    }

    return prisma.review.create({
      data: {
        rating: parseInt(data.rating),
        comment: data.comment,
        userId,
        productId: data.productId,
      },
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
      },
    });
  }

  static async getAllReviews() {
    return prisma.review.findMany({
      where: { isDeleted: false },
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async getReviewById(id: string) {
    const review = await prisma.review.findFirst({
      where: { id, isDeleted: false },
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
      },
    });
    if (!review) {
      throw new Error('Review not found');
    }
    return review;
  }

  static async updateReview(id: string, data: any, userId: string, userRole: string) {
    const review = await prisma.review.findFirst({
      where: { id, isDeleted: false },
    });
    if (!review) {
      throw new Error('Review not found');
    }

    // Only owner of the review or ADMIN can edit
    if (review.userId !== userId && userRole !== 'ADMIN') {
      throw new Error('You do not have permission to update this review');
    }

    const updateData: any = {};
    if (data.rating !== undefined) {
      updateData.rating = parseInt(data.rating);
    }
    if (data.comment !== undefined) {
      updateData.comment = data.comment;
    }

    return prisma.review.update({
      where: { id },
      data: updateData,
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
      },
    });
  }

  static async deleteReview(id: string, userId: string, userRole: string) {
    const review = await prisma.review.findFirst({
      where: { id, isDeleted: false },
    });
    if (!review) {
      throw new Error('Review not found');
    }

    // Only owner of the review or ADMIN can delete
    if (review.userId !== userId && userRole !== 'ADMIN') {
      throw new Error('You do not have permission to delete this review');
    }

    await prisma.review.update({
      where: { id },
      data: { isDeleted: true },
    });
    return { id };
  }
}
