'use client';

// FIX: Removed unused imports (Purpose, Timeline, Source)
import { Buyer, City, PropertyType, BHK, Status } from '@prisma/client';
import { useState, useEffect } from 'react';
import { useActionState } from 'react';
import { updateBuyerAction } from '../actions';
import Link from 'next/link'; // FIX: Import Link

export default function EditForm({ buyer }: { buyer: Buyer }) {
  const [isEditing, setIsEditing] = useState(false);
  const initialState = { success: false, message: '' };
  const [state, formAction] = useActionState(updateBuyerAction, initialState);

  const [propertyType, setPropertyType] = useState(buyer.propertyType);
  const showBhk = propertyType === 'Apartment' || propertyType === 'Villa';

  useEffect(() => {
    if (state.success) {
      setIsEditing(false);
    }
  }, [state]);

  return (
    <form action={formAction}>
      <input type="hidden" name="id" value={buyer.id} />
      <input type="hidden" name="updatedAt" value={buyer.updatedAt.toISOString()} />

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Lead Details</h1>
        <div className="flex gap-4">
          {/* FIX: Use the Link component for internal navigation */}
          <Link href="/buyers" className="text-indigo-600 hover:text-indigo-800 self-center">
            &larr; Back to List
          </Link>
          {isEditing ? (
            <>
              <button type="button" onClick={() => setIsEditing(false)} className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50">
                Cancel
              </button>
              <button type="submit" className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
                Save Changes
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setIsEditing(true)} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700">
              Edit
            </button>
          )}
        </div>
      </div>
      
      {state && state.message && (
        <div className={`mb-4 p-3 rounded-md ${state.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          <p>{state.message}</p>
        </div>
      )}

      {/* ... The rest of your form JSX from the previous step ... */}
       <div className="bg-white shadow overflow-hidden sm:rounded-lg">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {isEditing ? (
              <input type="text" name="fullName" defaultValue={buyer.fullName} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-lg text-gray-900" />
            ) : (
              buyer.fullName
            )}
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
             {isEditing ? (
              <input type="email" name="email" defaultValue={buyer.email || ''} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900" />
            ) : (
              buyer.email || 'No email provided'
            )}
          </p>
        </div>
        <div className="border-t border-gray-200">
          <dl>
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Phone</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isEditing ? <input type="tel" name="phone" defaultValue={buyer.phone} className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900" /> : buyer.phone}
              </dd>
            </div>
            <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">City</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isEditing ? (
                  <select name="city" defaultValue={buyer.city} className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900">
                    {Object.values(City).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                ) : buyer.city}
              </dd>
            </div>
             <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Property Type</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isEditing ? (
                  <select name="propertyType" defaultValue={buyer.propertyType} onChange={(e) => setPropertyType(e.target.value as PropertyType)} className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900">
                    {Object.values(PropertyType).map(pt => <option key={pt} value={pt}>{pt}</option>)}
                  </select>
                ) : buyer.propertyType}
              </dd>
            </div>
            {showBhk && (
              <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">BHK</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                  {isEditing ? (
                    <select name="bhk" defaultValue={buyer.bhk || ''} className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900">
                      {Object.values(BHK).map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  ) : buyer.bhk}
                </dd>
              </div>
            )}
            <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Budget (INR)</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isEditing ? (
                  <div className="flex gap-2">
                    <input type="number" name="budgetMin" defaultValue={buyer.budgetMin || ''} placeholder="Min" className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900" />
                    <input type="number" name="budgetMax" defaultValue={buyer.budgetMax || ''} placeholder="Max" className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900" />
                  </div>
                ) : (
                  buyer.budgetMin && buyer.budgetMax ? `${new Intl.NumberFormat('en-IN').format(buyer.budgetMin)} - ${new Intl.NumberFormat('en-IN').format(buyer.budgetMax)}` : 'Not specified'
                )}
              </dd>
            </div>
             <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Status</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isEditing ? (
                  <select name="status" defaultValue={buyer.status} className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900">
                    {Object.values(Status).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                ) : buyer.status}
              </dd>
            </div>
             <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Notes</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isEditing ? <textarea name="notes" defaultValue={buyer.notes || ''} rows={4} className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900" /> : buyer.notes || 'No notes'}
              </dd>
            </div>
             <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
              <dt className="text-sm font-medium text-gray-500">Tags (comma-separated)</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                {isEditing ? <input type="text" name="tags" defaultValue={buyer.tags.join(', ')} className="block w-full rounded-md border-gray-300 shadow-sm sm:text-sm text-gray-900" /> : (buyer.tags.join(', ') || 'No tags')}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </form>
  );
}