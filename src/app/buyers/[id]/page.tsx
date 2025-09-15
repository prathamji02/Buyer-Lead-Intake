// src/app/buyers/[id]/page.tsx
import { PrismaClient } from '@prisma/client';
import { notFound } from 'next/navigation';
import EditForm from './EditForm'; // Import our new Client Component

const prisma = new PrismaClient();

export default async function BuyerDetailPage({ params }: { params: { id: string } }) {
  const buyer = await prisma.buyer.findUnique({
    where: { id: params.id },
  });

  if (!buyer) {
    notFound();
  }
  
  const history = await prisma.buyerHistory.findMany({
    where: { buyerId: params.id },
    orderBy: { changedAt: 'desc' },
    take: 5,
    include: {
      changedBy: true,
    }
  });

  return (
    <main className="max-w-4xl mx-auto p-8">
      {/* The Server Component passes the initial data to the Client Component */}
      <EditForm buyer={buyer} />

      {/* History Section remains here */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Lead History</h2>
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <ul role="list" className="divide-y divide-gray-200">
            {history.map(entry => (
              <li key={entry.id} className="px-4 py-4 sm:px-6">
                 <p className="text-sm text-gray-500">
                   Change made by <span className="font-medium text-gray-900">{entry.changedBy.email}</span> on{' '}
                   <time dateTime={entry.changedAt.toISOString()}>
                     {new Date(entry.changedAt).toLocaleString()}
                   </time>
                 </p>
                 {/* You can optionally render the 'diff' JSON here for more detail */}
              </li>
            ))}
             {history.length === 0 && (
                <li className="px-4 py-4 sm:px-6 text-sm text-gray-500">No history found.</li>
            )}
          </ul>
        </div>
      </div>
    </main>
  );
}