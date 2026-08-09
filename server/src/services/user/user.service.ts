import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import prisma from '../../lib/prisma';
import { Role, UserStatus } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_123!@#';

export class UserService {
  /**
   * Registers a new user with password hashing and default role/status.
   */
  static async registerUser(data: any) {
    if (!data.email || !data.password || !data.name) {
      throw new Error('Email, password, and name are required fields');
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existingUser) {
      throw new Error('Email already registered');
    }

    // Hash the password securely using bcrypt
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create the user record
    const user = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role || Role.USER,
        status: data.status || UserStatus.ACTIVE,
      },
    });

    // Strip password from response object
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  /**
   * Authenticates a user and generates a JWT.
   * Ensures blocked or soft-deleted users cannot log in.
   */
  static async loginUser(data: any) {
    if (!data.email || !data.password) {
      throw new Error('Email and password are required fields');
    }

    // Find user record that is active and not soft-deleted
    const user = await prisma.user.findFirst({
      where: { email: data.email, isDeleted: false },
    });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check if the user account is blocked by an admin
    if (user.status === UserStatus.BLOCKED) {
      throw new Error('Your account has been blocked. Please contact support.');
    }

    // Verify the password hash
    const isPasswordValid = await bcrypt.compare(data.password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Sign a standard JWT token valid for 7 days
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Exclude password and return token payload
    const { password, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
  }

  /**
   * Retrieves all active, non-deleted users.
   */
  static async getAllUsers() {
    return prisma.user.findMany({
      where: { isDeleted: false },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Retrieves a single active user by ID.
   */
  static async getUserById(id: string) {
    const user = await prisma.user.findFirst({
      where: { id, isDeleted: false },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Updates an existing user's details, including role, name, status, or password.
   */
  static async updateUser(id: string, data: any) {
    const user = await prisma.user.findFirst({
      where: { id, isDeleted: false },
    });
    if (!user) {
      throw new Error('User not found');
    }

    const updateData: any = {};
    if (data.name) updateData.name = data.name;
    if (data.role) updateData.role = data.role;
    if (data.status) updateData.status = data.status;
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  /**
   * Performs a soft delete by marking the user as isDeleted: true.
   */
  static async deleteUser(id: string) {
    const user = await prisma.user.findFirst({
      where: { id, isDeleted: false },
    });
    if (!user) {
      throw new Error('User not found');
    }

    await prisma.user.update({
      where: { id },
      data: { isDeleted: true },
    });
    return { id };
  }
}
