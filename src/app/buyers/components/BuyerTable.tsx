// src/app/buyers/components/BuyerTable.tsx
import { PrismaClient, Prisma, City, PropertyType, Status, Timeline } from '@prisma/client';
import Link from 'next/link';

const prisma = new PrismaClient();
const PAGE_SIZE = 10;

interface BuyerPageSearchParams {
  page?: string;
  search?: string;
  city?: City;
  propertyType?: PropertyType;
  status?: Status;
  timeline?: Timeline;
}

export default async function BuyerTable({ searchParams }: { searchParams: BuyerPageSearchParams }) {
  const currentPage = parseInt(searchParams.page || '1', 10);
  const skipAmount = (currentPage - 1) * PAGE_SIZE;
  const searchQuery = searchParams.search || '';

  const where: Prisma.BuyerWhereInput = {
    city: searchParams.city || undefined,
    propertyType: searchParams.propertyType || undefined,
    status: searchParams.status || undefined,
    timeline: searchParams.timeline || undefined,
    OR: searchQuery ? [
      { fullName: { contains: searchQuery, mode: 'insensitive' } },
      { email: { contains: searchQuery, mode: 'insensitive' } },
      { phone: { contains: searchQuery } },
    ] : undefined,
  };

  const buyers = await prisma.buyer.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    take: PAGE_SIZE,
    skip: skipAmount,
  });
  
  const totalBuyers = await prisma.buyer.count({ where });

  const currentFilters = {
    search: searchParams.search,
    city: searchParams.city,
    propertyType: searchParams.propertyType,
    status: searchParams.status,
    timeline: searchParams.timeline,
  };
  
  const exportParams = new URLSearchParams();
  Object.entries(currentFilters).forEach(([key, value]) => {
    if (value) {
      exportParams.set(key, value);
    }
  });

  return (
    <>
      {/* Header Section */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Buyer Leads</h1>
        <div className="flex gap-2">
          <Link 
            href="/buyers/import"
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
          >
            Import
          </Link>
          <Link 
            href={`/api/export?${exportParams.toString()}`}
            className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50"
          >
            Export to CSV
          </Link>
          <Link href="/buyers/new" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
            Create New Lead
          </Link>
        </div>
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto bg-white rounded-lg shadow">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Timeline</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Updated At</th>
              <th className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {buyers.map((buyer) => (
              <tr key={buyer.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{buyer.fullName}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{buyer.phone}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{buyer.city}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{buyer.propertyType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {buyer.budgetMin && buyer.budgetMax ? `${new Intl.NumberFormat('en-IN').format(buyer.budgetMin)} - ${new Intl.NumberFormat('en-IN').format(buyer.budgetMax)}` : 'N/A'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{buyer.timeline}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                    {buyer.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(buyer.updatedAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link href={`/buyers/${buyer.id}`} className="text-indigo-600 hover:text-indigo-900">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {buyers.length === 0 && (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900">No leads found</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating a new lead.</p>
          </div>
        )}
      </div>

      {/* Pagination Section */}
      <div className="mt-6 flex justify-between items-center">
        <div>
          <p className="text-sm text-gray-700">
            Showing <span className="font-medium">{skipAmount + 1}</span> to <span className="font-medium">{Math.min(skipAmount + PAGE_SIZE, totalBuyers)}</span> of{' '}
            <span className="font-medium">{totalBuyers}</span> results
          </p>
        </div>
        <div className="flex gap-2">
          {currentPage > 1 && (
            <Link
              href={{ query: { ...currentFilters, page: currentPage - 1 } }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Previous
            </Link>
          )}
          {skipAmount + PAGE_SIZE < totalBuyers && (
            <Link
              href={{ query: { ...currentFilters, page: currentPage + 1 } }}
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Next
            </Link>
          )}
        </div>
      </div>
    </>
  );
}