// src/app/buyers/new/page.tsx
'use client';

import { createBuyerAction } from '../actions';
import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400"
    >
      {pending ? 'Creating...' : 'Create Lead'}
    </button>
  );
}

export default function NewBuyerPage() {
  const initialState = { success: false, message: '' };
  const [state, formAction] = useActionState(createBuyerAction, initialState);

  return (
    <main className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Create New Buyer Lead</h1>
      {/* The formAction will be called on submission */}
      <form action={formAction} className="space-y-6 bg-white p-6 rounded-lg shadow-md">
        
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Full Name</label>
            <input type="text" name="fullName" id="fullName" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900" />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone</label>
            <input type="tel" name="phone" id="phone" required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900" />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email (Optional)</label>
            <input type="email" name="email" id="email" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900" />
          </div>
          <div>
            <label htmlFor="city" className="block text-sm font-medium text-gray-700">City</label>
            <select name="city" id="city" defaultValue="Chandigarh" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900">
              <option>Chandigarh</option>
              <option>Mohali</option>
              <option>Zirakpur</option>
              <option>Panchkula</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        {/* Property Details (The rest of the form fields go here, no changes needed) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="propertyType" className="block text-sm font-medium text-gray-700">Property Type</label>
            <select name="propertyType" id="propertyType" defaultValue="Apartment" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900">
              <option>Apartment</option>
              <option>Villa</option>
              <option>Plot</option>
              <option>Office</option>
              <option>Retail</option>
            </select>
          </div>
           <div>
              <label htmlFor="bhk" className="block text-sm font-medium text-gray-700">BHK</label>
              <select name="bhk" id="bhk" defaultValue="Two" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900">
                <option value="One">1 BHK</option>
                <option value="Two">2 BHK</option>
                <option value="Three">3 BHK</option>
                <option value="Four">4 BHK</option>
                <option value="Studio">Studio</option>
              </select>
            </div>
        </div>

        {/* Budget & Timeline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="budgetMin" className="block text-sm font-medium text-gray-700">Min Budget (INR)</label>
            <input type="number" name="budgetMin" id="budgetMin" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900" />
          </div>
          <div>
            <label htmlFor="budgetMax" className="block text-sm font-medium text-gray-700">Max Budget (INR)</label>
            <input type="number" name="budgetMax" id="budgetMax" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900" />
          </div>
           <div>
            <label htmlFor="purpose" className="block text-sm font-medium text-gray-700">Purpose</label>
            <select name="purpose" id="purpose" defaultValue="Buy" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900">
              <option>Buy</option>
              <option>Rent</option>
            </select>
          </div>
          <div>
            <label htmlFor="timeline" className="block text-sm font-medium text-gray-700">Timeline</label>
            <select name="timeline" id="timeline" defaultValue="Immediate" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900">
              <option value="Immediate">0-3 Months</option>
              <option value="ThreeToSixMonths">3-6 Months</option>
              <option value="MoreThanSixMonths">&gt;6 Months</option>
              <option value="Exploring">Just Exploring</option>
            </select>
          </div>
        </div>
        
        {/* Additional Info */}
        <div>
            <label htmlFor="source" className="block text-sm font-medium text-gray-700">Source</label>
            <select name="source" id="source" defaultValue="Website" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900">
              <option>Website</option>
              <option>Referral</option>
              <option>WalkIn</option>
              <option>Call</option>
              <option>Other</option>
            </select>
        </div>
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes</label>
          <textarea name="notes" id="notes" rows={4} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900"></textarea>
        </div>
         <div>
            <label htmlFor="tags" className="block text-sm font-medium text-gray-700">Tags (comma-separated)</label>
            <input type="text" name="tags" id="tags" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm text-gray-900" />
          </div>
        
        <div className="flex justify-end">
          <SubmitButton />
        </div>
        
        {state?.message && <p className="text-sm text-red-600 text-center">{state.message}</p>}
      </form>
    </main>
  );
}