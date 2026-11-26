import { z } from 'zod';

const email = z.string().trim().email().max(254);
const name = z.string().trim().min(20).max(60);
const address = z.string().trim().min(1).max(400);
const password = z.string().min(8).max(16).regex(/[A-Z]/).regex(/[^A-Za-z0-9]/);

export const loginSchema = z.object({ email, password: z.string().min(1) });
export const registerSchema = z.object({ name, email, address, password });
export const createUserSchema = z.object({ name, email, address, password, role: z.enum(['ADMIN', 'USER', 'OWNER']) });
export const createStoreSchema = z.object({ name, email, address, ownerId: z.string().uuid() });
export const passwordSchema = z.object({ currentPassword: z.string().min(1), newPassword: password });
export const ratingSchema = z.object({ value: z.coerce.number().int().min(1).max(5) });

export const parse = (schema, value) => schema.safeParse(value);
