// src/lib/schemas.ts
import { z } from 'zod';
import {
  City,
  PropertyType,
  BHK,
  Purpose,
  Timeline,
  Source,
} from '@prisma/client';

export const createBuyerSchema = z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters.').max(80, 'Full name must be 80 characters or less.'),
    email: z.string().email('Invalid email address.').optional().or(z.literal('')),
    phone: z.string().min(10, 'Phone number must be at least 10 digits.').max(15, 'Phone number must be 15 digits or less.').regex(/^\d+$/, 'Phone number must be numeric.'),
    
    // Using enums directly from our Prisma schema
    city: z.nativeEnum(City),
    propertyType: z.nativeEnum(PropertyType),
    bhk: z.nativeEnum(BHK).optional(),
    purpose: z.nativeEnum(Purpose),
    
    // Coercing strings from form inputs into numbers
    budgetMin: z.coerce.number().int().positive('Budget must be a positive number.').optional(),
    budgetMax: z.coerce.number().int().positive('Budget must be a positive number.').optional(),

    timeline: z.nativeEnum(Timeline),
    source: z.nativeEnum(Source),
    notes: z.string().max(1000, 'Notes must be 1000 characters or less.').optional(),
    tags: z.string().optional(), // We'll handle tag splitting later
  })
  .refine((data) => {
    // Custom rule: budgetMax must be >= budgetMin if both are present
    if (data.budgetMin && data.budgetMax) {
      return data.budgetMax >= data.budgetMin;
    }
    return true; // If one or both are missing, this rule passes
  }, {
    message: 'Max budget cannot be less than min budget.',
    path: ['budgetMax'], // Where to show the error message
  })
  .refine((data) => {
    // Custom rule: BHK is required for Apartments and Villas
    if (data.propertyType === 'Apartment' || data.propertyType === 'Villa') {
      return !!data.bhk; // Checks if bhk is not null or undefined
    }
    return true;
  }, {
    message: 'BHK is required for this property type.',
    path: ['bhk'],
  });