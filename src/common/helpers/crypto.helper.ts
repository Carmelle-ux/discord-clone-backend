import * as argon2 from 'argon2';
import { randomInt } from 'crypto';

/**
 * Hash a password using Argon2
 */
export async function hashPassword(password: string): Promise<string> {
  return await argon2.hash(password);
}

/**
 * Verify a password against its hash using Argon2
 */
export async function hashCheck(hash: string, input: string): Promise<boolean> {
  return await argon2.verify(hash, input);
}

/**
 * Generate a random string of specified length
 * @param length - Length of the string (default: 8)
 * @param toUpperCase - Convert to uppercase (default: false)
 */
export function randomString(length = 8, toUpperCase = false): string {
  const chars =
    '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return toUpperCase ? result.toUpperCase() : result;
}

/**
 * Generate a random number string of specified length
 * @param length - Length of the number string (default: 6)
 */
export function randomNumberString(length = 6): string {
  return randomInt(10 ** (length - 1), 10 ** length).toString();
}
