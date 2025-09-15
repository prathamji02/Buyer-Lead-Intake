// src/app/buyers/actions.ts
'use server';

import { PrismaClient } from '@prisma/client';
import { createBuyerSchema } from '@/lib/schemas';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { ratelimit } from '@/lib/ratelimit';
import { headers } from 'next/headers';
import Papa from 'papaparse';

const prisma = new PrismaClient();

// This is a Server Action. It only runs on the server.
export async function createBuyerAction(prevState: any, formData: FormData) {
  // RATE LIMIT CHECK
  const ipHeaders = await headers(); // FIX: await the headers() function
  const ip = ipHeaders.get('x-forwarded-for') ?? '127.0.0.1';
  const { success } = await ratelimit.limit(ip);
  if (!success) {
    return { success: false, message: 'Too many requests. Please try again in a moment.' };
  }

  const rawData = Object.fromEntries(formData.entries());

  const validationResult = createBuyerSchema.safeParse(rawData);
  if (!validationResult.success) {
    console.error(validationResult.error.flatten().fieldErrors);
    return {
      success: false,
      message: 'Validation failed. Please check the form fields.',
    };
  }

  const { data: validatedData } = validationResult;
  
  const demoUserId = '52c6ca00-a604-4ec5-b2c9-09f44e76d914'; 

  try {
    const newBuyer = await prisma.$transaction(async (tx) => {
      const buyer = await tx.buyer.create({
        data: {
          ...validatedData,
          email: validatedData.email || null,
          bhk: validatedData.bhk || null,
          budgetMin: validatedData.budgetMin || null,
          budgetMax: validatedData.budgetMax || null,
          notes: validatedData.notes || null,
          tags: validatedData.tags?.split(',').map(tag => tag.trim()).filter(Boolean) ?? [],
          ownerId: demoUserId,
        },
      });

      await tx.buyerHistory.create({
        data: {
          buyerId: buyer.id,
          changedById: demoUserId,
          diff: { created: true, ...validatedData },
        },
      });

      return buyer;
    });

    console.log('Successfully created buyer:', newBuyer.id);
  } catch (error) {
    console.error('Failed to create buyer:', error);
    return {
      success: false,
      message: 'An error occurred while creating the lead.',
    };
  }
  
  revalidatePath('/buyers');
  redirect('/buyers');
}

// Helper function to find differences between two objects
function getDiff(original: any, updated: any) {
  const diff: any = {};
  for (const key in updated) {
    if (key === 'tags') continue; // Skip tags for simple comparison
    if (original[key] !== updated[key]) {
      diff[key] = {
        old: original[key],
        new: updated[key],
      };
    }
  }
  // Special handling for tags array
  if (JSON.stringify(original.tags) !== JSON.stringify(updated.tags)) {
      diff.tags = { old: original.tags, new: updated.tags };
  }
  return diff;
}

// Server Action for updating a buyer
export async function updateBuyerAction(prevState: any, formData: FormData) {
  // RATE LIMIT CHECK
  const ipHeaders = await headers(); // FIX: await the headers() function
  const ip = ipHeaders.get('x-forwarded-for') ?? '127.0.0.1';
  const { success: rateLimitSuccess } = await ratelimit.limit(ip);
  if (!rateLimitSuccess) {
    return { success: false, message: 'Too many requests. Please try again in a moment.' };
  }
  
  const rawData = Object.fromEntries(formData.entries());
  const buyerId = rawData.id as string;
  const originalUpdatedAt = new Date(rawData.updatedAt as string);

  const validationResult = createBuyerSchema.safeParse(rawData);
  if (!validationResult.success) {
    return { success: false, message: 'Validation failed.' };
  }
  const { data: validatedData } = validationResult;

  const demoUserId = '52c6ca00-a604-4ec5-b2c9-09f44e76d914';

  try {
    const originalBuyer = await prisma.buyer.findUnique({
      where: { id: buyerId },
    });
    if (!originalBuyer) {
      return { success: false, message: 'Buyer not found.' };
    }

    if (originalBuyer.ownerId !== demoUserId) {
      return { success: false, message: 'You are not authorized to edit this lead.' };
    }

    if (originalBuyer.updatedAt.getTime() !== originalUpdatedAt.getTime()) {
      return { success: false, message: 'This record was changed by someone else. Please refresh and try again.' };
    }
    
    const updatePayload = {
        ...validatedData,
        tags: validatedData.tags?.split(',').map(tag => tag.trim()).filter(Boolean) ?? [],
    };
    
    const diff = getDiff(originalBuyer, updatePayload);
    
    if (Object.keys(diff).length > 0) {
        await prisma.$transaction(async (tx) => {
          await tx.buyer.update({
            where: { id: buyerId },
            data: updatePayload,
          });

          await tx.buyerHistory.create({
            data: {
              buyerId: buyerId,
              changedById: demoUserId,
              diff: diff,
            },
          });
        });
    }

  } catch (error) {
    console.error('Failed to update buyer:', error);
    return { success: false, message: 'An error occurred while updating the lead.' };
  }

  revalidatePath('/buyers');
  revalidatePath(`/buyers/${buyerId}`);
  return { success: true, message: 'Lead updated successfully.' };
}


// Server Action for importing buyers from a CSV
export async function importBuyersAction(prevState: any, formData: FormData) {
  const demoUserId = '52c6ca00-a604-4ec5-b2c9-09f44e76d914';
  const file = formData.get('csvFile') as File;

  if (!file || file.size === 0) {
    return { success: false, message: 'No file selected for upload.', errors: [], successCount: 0 };
  }

  const fileText = await file.text();
  
  const parseResult = Papa.parse(fileText, {
    header: true,
    skipEmptyLines: true,
  });
  
  const rows = parseResult.data as any[];

  if (rows.length > 200) {
    return { success: false, message: 'CSV file cannot contain more than 200 rows.', errors: [], successCount: 0 };
  }

  const validRows: any[] = [];
  const errorRows: any[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const result = createBuyerSchema.safeParse(row);

    if (result.success) {
      validRows.push(result.data);
    } else {
      errorRows.push({ 
        rowNumber: i + 2,
        data: row, 
        errors: result.error.flatten().fieldErrors 
      });
    }
  }

  if (validRows.length > 0) {
    try {
      await prisma.$transaction(async (tx) => {
        for (const row of validRows) {
          const buyer = await tx.buyer.create({
            data: {
              ...row,
              email: row.email || null,
              bhk: row.bhk || null,
              budgetMin: row.budgetMin || null,
              budgetMax: row.budgetMax || null,
              notes: row.notes || null,
              tags: row.tags?.split(',').map((tag: string) => tag.trim()).filter(Boolean) ?? [],
              ownerId: demoUserId,
            },
          });
          await tx.buyerHistory.create({
            data: {
              buyerId: buyer.id,
              changedById: demoUserId,
              diff: { imported: true, ...row },
            },
          });
        }
      });
    } catch (error) {
       console.error('Failed to import buyers:', error);
       return { success: false, message: 'A database error occurred during import.', errors: errorRows, successCount: 0 };
    }
  }
  
  revalidatePath('/buyers');
  return { success: true, message: 'Import complete.', errors: errorRows, successCount: validRows.length };
}