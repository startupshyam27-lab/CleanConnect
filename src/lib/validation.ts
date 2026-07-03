import { z } from 'zod';

export const signupSchema = z.object({
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid phone number (should be 10 digits starting with 6-9)'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    role: z.enum(['WORKER', 'HOMEOWNER', 'ADMIN']),
    email: z.string().email('Invalid email address').optional().or(z.literal('')),
});

export const loginSchema = z.object({
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid phone number'),
    password: z.string().min(1, 'Password is required'),
});

export const workerProfileSchema = z.object({
    fullName: z.string().min(2, 'Name must be at least 2 characters'),
    phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid phone number'),
    gender: z.enum(['MALE', 'FEMALE']),
    age: z.number().min(18, 'Must be at least 18 years old').max(100),
    cityId: z.string().min(1, 'City is required'),
    areaId: z.string().min(1, 'Area is required'),
    services: z.array(z.string()).min(1, 'Select at least one service'),
    profilePhoto: z.string().optional().nullable(),
    govIdUrl: z.string().optional().nullable(),
    selfieUrl: z.string().optional().nullable(),
    experience: z.number().min(0, 'Experience cannot be negative'),
    languages: z.array(z.string()).min(1, 'Select at least one language'),
    about: z.string().min(10, 'About must be at least 10 characters'),
    pricingType: z.enum(['HOUR', 'VISIT', 'ROOM', 'FIXED']),
    priceValue: z.number().min(0, 'Price must be positive'),
    workingHours: z.string().min(1, 'Working hours are required'),
    workingDays: z.array(z.string()).min(1, 'Select at least one working day'),
    emergencyContact: z.string().regex(/^[6-9]\d{9}$/, 'Invalid emergency phone number').optional().or(z.literal('')),
});

export const subscriptionPlanSchema = z.object({
    name: z.string().min(1, 'Plan name is required'),
    durationDays: z.number().min(1, 'Duration must be at least 1 day'),
    price: z.number().min(0, 'Price must be positive'),
    isActive: z.boolean().default(true),
});

export const citySchema = z.object({
    name: z.string().min(2, 'City name must be at least 2 characters'),
});

export const areaSchema = z.object({
    name: z.string().min(2, 'Area name must be at least 2 characters'),
    cityId: z.string().min(1, 'City is required'),
});

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type WorkerProfileInput = z.infer<typeof workerProfileSchema>;
export type SubscriptionPlanInput = z.infer<typeof subscriptionPlanSchema>;
export type CityInput = z.infer<typeof citySchema>;
export type AreaInput = z.infer<typeof areaSchema>;
