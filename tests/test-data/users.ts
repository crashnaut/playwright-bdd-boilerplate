/**
 * Test Data: Users
 * Centralized user data for tests
 */

export interface User {
  email: string
  password: string
  firstName?: string
  lastName?: string
  role?: 'admin' | 'user' | 'guest'
}

export const validUser: User = {
  email: 'test@example.com',
  password: 'SecurePassword123!',
  firstName: 'John',
  lastName: 'Doe',
  role: 'user',
}

export const adminUser: User = {
  email: 'admin@example.com',
  password: 'AdminPass123!',
  firstName: 'Admin',
  lastName: 'User',
  role: 'admin',
}

export const invalidUser: User = {
  email: 'invalid@example.com',
  password: 'WrongPassword',
}

export const testUsers: User[] = [validUser, adminUser]

