import { z } from 'zod';

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
});

// Subscription schemas
export const subscriptionTierSchema = z.enum(['FREE', 'STANDARD', 'PREMIUM', 'LIFETIME']);

// Form schemas
export const formFieldSchema = z.object({
  type: z.string(),
  label: z.string(),
  name: z.string(),
  required: z.boolean().optional(),
  validation: z.any().optional(),
});

