import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient, Prisma, City, PropertyType, Status, Timeline } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    const searchQuery = searchParams.get('search') || '';
    const where: Prisma.BuyerWhereInput = {
      city: searchParams.get('city') as City || undefined,
      propertyType: searchParams.get('propertyType') as PropertyType || undefined,
      status: searchParams.get('status') as Status || undefined,
      timeline: searchParams.get('timeline') as Timeline || undefined,
      OR: searchQuery ? [
        { fullName: { contains: searchQuery, mode: 'insensitive' } },
        { email: { contains: searchQuery, mode: 'insensitive' } },
        { phone: { contains: searchQuery } },
      ] : undefined,
    };

    const buyers = await prisma.buyer.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });

    const headers = [
      'id', 'fullName', 'email', 'phone', 'city', 'propertyType', 
      'bhk', 'purpose', 'budgetMin', 'budgetMax', 'timeline', 
      'source', 'status', 'notes', 'tags', 'createdAt', 'updatedAt'
    ];
    
    let csv = headers.join(',') + '\n';

    buyers.forEach(buyer => {
      const row = [
        buyer.id,
        `"${buyer.fullName.replace(/"/g, '""')}"`,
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
        `"${(buyer.notes || '').replace(/"/g, '""')}"`,
        `"${buyer.tags.join(', ')}"`,
        buyer.createdAt.toISOString(),
        buyer.updatedAt.toISOString(),
      ];
      csv += row.join(',') + '\n';
    });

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