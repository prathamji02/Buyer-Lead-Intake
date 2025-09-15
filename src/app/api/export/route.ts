// src/app/api/export/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, Prisma } from '@prisma/client';

const prisma = new PrismaClient();

// This function handles GET requests to /api/export
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // 1. Rebuild the same 'where' clause from the search parameters
    const searchQuery = searchParams.get('search') || '';
    const where: Prisma.BuyerWhereInput = {
      city: (searchParams.get('city') as any) || undefined,
      propertyType: (searchParams.get('propertyType') as any) || undefined,
      status: (searchParams.get('status') as any) || undefined,
      timeline: (searchParams.get('timeline') as any) || undefined,
      OR: searchQuery ? [
        { fullName: { contains: searchQuery, mode: 'insensitive' } },
        { email: { contains: searchQuery, mode: 'insensitive' } },
        { phone: { contains: searchQuery } },
      ] : undefined,
    };

    // 2. Fetch ALL matching buyers from the database (no pagination)
    const buyers = await prisma.buyer.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    // 3. Convert the data to a CSV string
    const headers = [
      'id', 'fullName', 'email', 'phone', 'city', 'propertyType', 
      'bhk', 'purpose', 'budgetMin', 'budgetMax', 'timeline', 
      'source', 'status', 'notes', 'tags', 'createdAt', 'updatedAt'
    ];
    
    let csv = headers.join(',') + '\n';

    buyers.forEach(buyer => {
      const row = [
        buyer.id,
        `"${buyer.fullName.replace(/"/g, '""')}"`, // Handle commas/quotes in names
        `"${buyer.email || ''}"`,
        buyer.phone,
        buyer.city,
        buyer.propertyType,
        buyer.bhk || '',
        buyer.purpose,
        buyer.budgetMin || '',
        buyer.budgetMax || '',
        buyer.timeline,
        buyer.source,
        buyer.status,
        `"${(buyer.notes || '').replace(/"/g, '""')}"`, // Handle commas/quotes in notes
        `"${buyer.tags.join(', ')}"`,
        buyer.createdAt.toISOString(),
        buyer.updatedAt.toISOString(),
      ];
      csv += row.join(',') + '\n';
    });

    // 4. Return the CSV data with correct headers to trigger a download
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="buyer_leads.csv"`,
      },
    });

  } catch (error) {
    console.error('Failed to export CSV:', error);
    return new NextResponse('Error exporting data', { status: 500 });
  }
}