import { z } from 'zod';

// ============================================================
// Auth Validators
// ============================================================

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100, 'Name is too long').trim(),
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[^a-zA-Z0-9]/, 'Password must contain a special character'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-z]/, 'Password must contain a lowercase letter')
    .regex(/[A-Z]/, 'Password must contain an uppercase letter')
    .regex(/[0-9]/, 'Password must contain a number')
    .regex(/[^a-zA-Z0-9]/, 'Password must contain a special character'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100).trim().optional(),
  avatarUrl: z.string().url().nullable().optional(),
});

// ============================================================
// Emission Validators
// ============================================================

export const emissionCategories = ['transport', 'electricity', 'food', 'waste', 'lifestyle'] as const;

export const createEmissionSchema = z.object({
  category: z.enum(emissionCategories, { errorMap: () => ({ message: 'Invalid emission category' }) }),
  subcategory: z.string().min(1, 'Subcategory is required').max(100).trim(),
  quantity: z.number().positive('Quantity must be positive').max(1000000, 'Quantity is too large'),
  unit: z.string().min(1, 'Unit is required').max(50).trim(),
  co2Amount: z.number().min(0, 'CO2 amount must be non-negative'),
  factorId: z.string().uuid().optional().nullable(),
  notes: z.string().max(500, 'Notes are too long').trim().optional().nullable(),
  date: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date format'),
});

export const updateEmissionSchema = createEmissionSchema.partial();

export const emissionQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
  category: z.enum(emissionCategories).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  sortBy: z.enum(['date', 'co2Amount', 'category']).default('date'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const summaryQuerySchema = z.object({
  period: z.enum(['7d', '30d', '90d', '1y', 'all']).default('30d'),
});

// ============================================================
// Goal Validators
// ============================================================

export const createGoalSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(200).trim(),
  description: z.string().max(1000).trim().optional().nullable(),
  targetReduction: z.number().positive().max(100, 'Target reduction cannot exceed 100%'),
  baselineEmission: z.number().positive('Baseline emission must be positive'),
  period: z.enum(['weekly', 'monthly', 'yearly']),
  startDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date'),
  endDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Invalid date'),
}).refine((data) => new Date(data.endDate) > new Date(data.startDate), {
  message: 'End date must be after start date',
  path: ['endDate'],
});

export const updateGoalSchema = z.object({
  title: z.string().min(3).max(200).trim().optional(),
  description: z.string().max(1000).trim().optional().nullable(),
  status: z.enum(['active', 'completed', 'failed']).optional(),
});

// ============================================================
// Admin Validators
// ============================================================

export const updateEmissionFactorSchema = z.object({
  category: z.string().min(1).max(50).trim().optional(),
  subcategory: z.string().min(1).max(100).trim().optional(),
  label: z.string().min(1).max(200).trim().optional(),
  factor: z.number().positive().optional(),
  unit: z.string().min(1).max(50).trim().optional(),
  source: z.string().max(500).trim().optional().nullable(),
  isActive: z.boolean().optional(),
});

export const createEmissionFactorSchema = z.object({
  category: z.string().min(1).max(50).trim(),
  subcategory: z.string().min(1).max(100).trim(),
  label: z.string().min(1).max(200).trim(),
  factor: z.number().positive(),
  unit: z.string().min(1).max(50).trim(),
  source: z.string().max(500).trim().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const adminUpdateUserSchema = z.object({
  role: z.enum(['USER', 'ADMIN']).optional(),
  isActive: z.boolean().optional(),
});

// ============================================================
// Type Exports
// ============================================================

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type CreateEmissionInput = z.infer<typeof createEmissionSchema>;
export type UpdateEmissionInput = z.infer<typeof updateEmissionSchema>;
export type EmissionQueryInput = z.infer<typeof emissionQuerySchema>;
export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type CreateEmissionFactorInput = z.infer<typeof createEmissionFactorSchema>;
export type UpdateEmissionFactorInput = z.infer<typeof updateEmissionFactorSchema>;
