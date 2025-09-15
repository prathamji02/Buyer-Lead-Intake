// src/app/buyers/page.tsx
import BuyerFilters from './components/BuyerFilters';
import BuyerTable from './components/BuyerTable';
import { Suspense } from 'react';
import { City, PropertyType, Status, Timeline } from '@prisma/client';

interface BuyerPageSearchParams {
  page?: string;
  search?: string;
  city?: City;
  propertyType?: PropertyType;
  status?: Status;
  timeline?: Timeline;
}

export default function BuyersPage({ searchParams }: { searchParams: BuyerPageSearchParams }) {
  const TableLoadingSkeleton = () => (
    <div className="w-full h-96 bg-gray-200 animate-pulse rounded-lg flex items-center justify-center">
      <p className="text-gray-500">Loading leads...</p>
    </div>
  );

  return (
    <main className="max-w-7xl mx-auto p-8">
      <BuyerFilters />
      
      <Suspense fallback={<TableLoadingSkeleton />} key={JSON.stringify(searchParams)}>
        <BuyerTable searchParams={searchParams} />
      </Suspense>
    </main>
  );
}