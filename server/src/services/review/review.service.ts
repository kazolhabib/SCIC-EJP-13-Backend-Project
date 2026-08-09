import prisma from '../../lib/prisma';
import { ReviewStatus, ProductStatus, CategoryStatus, UserStatus } from '@prisma/client';

export class ReviewService {
  /**
   * Creates a product review. Validates that the product is active and user is active.
   */
  static async createReview(data: any, userId: string) {
    if (data.rating === undefined || !data.comment || !data.productId) {
      throw new Error('Rating, comment, and productId are required fields');
    }

    const ratingVal = parseInt(data.rating);
    if (ratingVal < 1 || ratingVal > 5) {
      throw new Error('Rating must be between 1 and 5');
    }

    // Validate active product existence
    const product = await prisma.product.findFirst({
      where: { 
        id: data.productId, 
        isDeleted: false,
        status: ProductStatus.ACTIVE,
        category: {
          isDeleted: false,
          status: CategoryStatus.ACTIVE
        }
      },
    });
    if (!product) {
      throw new Error('Product not found, is inactive, or its category is disabled');
    }

    // Validate active user
    const user = await prisma.user.findFirst({
      where: { id: userId, isDeleted: false, status: UserStatus.ACTIVE }
    });
    if (!user) {
      throw new Error('User account is invalid or blocked');
    }

    return prisma.review.create({
      data: {
        rating: ratingVal,
        comment: data.comment,
        userId,
        productId: data.productId,
        status: data.status || ReviewStatus.APPROVED,
      },
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
      },
    });
  }

  /**
   * Retrieves all active/approved reviews.
   */
  static async getAllReviews() {
    return prisma.review.findMany({
      where: { 
        isDeleted: false,
        status: ReviewStatus.APPROVED,
        product: {
          isDeleted: false,
          status: ProductStatus.ACTIVE,
          category: {
            isDeleted: false,
            status: CategoryStatus.ACTIVE
          }
        },
        user: {
          isDeleted: false,
          status: UserStatus.ACTIVE
        }
      },
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Retrieves a single review by ID.
   */
  static async getReviewById(id: string) {
    const review = await prisma.review.findFirst({
      where: { 
        id, 
        isDeleted: false,
        product: {
          isDeleted: false,
          status: ProductStatus.ACTIVE,
          category: {
            isDeleted: false,
            status: CategoryStatus.ACTIVE
          }
        },
        user: {
          isDeleted: false,
          status: UserStatus.ACTIVE
        }
      },
      include: {
        user: { select: { id: true, name: true } },
        product: { select: { id: true, title: true } },
      },
    });
    if (!review) {
      throw new Error('Review not found or belongs to an inactive product/user');
    }
    return review;
  }

  /**
   * Updates an existing review. Only the author or an admin can update.
   */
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
      const ratingVal = parseInt(data.rating);
      if (ratingVal < 1 || ratingVal > 5) {
        throw new Error('Rating must be between 1 and 5');
      }
      updateData.rating = ratingVal;
    }
    if (data.comment !== undefined) {
      updateData.comment = data.comment;
    }
    if (data.status && userRole === 'ADMIN') {
      // Only admins can change moderation status
      updateData.status = data.status;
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

  /**
   * Soft-deletes a review. Only the owner or an admin can delete.
   */
  static async deleteReview(id: string, userId: string, userRole: string) {
    const review = await prisma.review.findFirst({
      where: { id, isDeleted: false },
    });
    if (!review) {
      throw new Error('Review not found');
    }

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
