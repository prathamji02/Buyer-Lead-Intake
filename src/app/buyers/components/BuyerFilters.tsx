// src/app/buyers/components/BuyerFilters.tsx
'use client';

import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import { City, PropertyType, Status, Timeline } from '@prisma/client';
import { useState, useEffect } from 'react';

export default function BuyerFilters() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Local state for the search input
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');

  // Debounce effect
  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    
    // Set a timer to update the URL after 500ms of inactivity
    const debounceTimer = setTimeout(() => {
      if (searchTerm) {
        params.set('search', searchTerm);
      } else {
        params.delete('search');
      }
      // Reset to page 1 when search term changes
      params.set('page', '1');
      router.push(`${pathname}?${params.toString()}`);
    }, 500); // 500ms delay

    // Cleanup function to clear the timer if the user types again
    return () => clearTimeout(debounceTimer);
  }, [searchTerm, pathname, router, searchParams]);


  const handleFilterChange = (filterName: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(filterName, value);
    } else {
      params.delete(filterName);
    }
    params.set('page', '1'); 
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="mb-6 p-4 bg-gray-50 rounded-lg space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* Search Input */}
        <div className="md:col-span-1">
          <label htmlFor="search" className="block text-sm font-medium text-gray-700">Search</label>
          <input
            type="search"
            id="search"
            name="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Name, email, or phone..."
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-gray-900"
          />
        </div>
        {/* Filter Dropdowns */}
        <div className="md:col-span-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700">City</label>
            <select
              id="city"
              name="city"
              onChange={(e) => handleFilterChange('city', e.target.value)}
              defaultValue={searchParams.get('city') || ''}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-gray-900"
            >
              <option value="">All</option>
              {Object.values(City).map(city => <option key={city} value={city}>{city}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="propertyType" className="block text-sm font-medium text-gray-700">Property Type</label>
            <select
              id="propertyType"
              name="propertyType"
              onChange={(e) => handleFilterChange('propertyType', e.target.value)}
              defaultValue={searchParams.get('propertyType') || ''}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-gray-900"
            >
              <option value="">All</option>
              {Object.values(PropertyType).map(pt => <option key={pt} value={pt}>{pt}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</label>
            <select
              id="status"
              name="status"
              onChange={(e) => handleFilterChange('status', e.target.value)}
              defaultValue={searchParams.get('status') || ''}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-gray-900"
            >
              <option value="">All</option>
              {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="timeline" className="block text-sm font-medium text-gray-700">Timeline</label>
            <select
              id="timeline"
              name="timeline"
              onChange={(e) => handleFilterChange('timeline', e.target.value)}
              defaultValue={searchParams.get('timeline') || ''}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md text-gray-900"
            >
              <option value="">All</option>
              {Object.values(Timeline).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}