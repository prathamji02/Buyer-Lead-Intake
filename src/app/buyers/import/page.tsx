// src/app/buyers/import/page.tsx
'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { importBuyersAction } from '../actions';
import Link from 'next/link';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400">
      {pending ? 'Importing...' : 'Import CSV'}
    </button>
  );
}

type ImportError = {
  rowNumber: number;
  data: unknown;
  errors: unknown;
}
type ActionState = {
  success: boolean;
  message: string;
  errors?: ImportError[];
  successCount?: number;
}

export default function ImportPage() {
  const initialState: ActionState = { success: false, message: '', errors: [], successCount: 0 };
  const [state, formAction] = useActionState(importBuyersAction, initialState);

  return (
    <main className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Import Buyer Leads</h1>
      <Link href="/buyers" className="text-indigo-600 hover:text-indigo-800 mb-4 block">
        &larr; Back to List
      </Link>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <form action={formAction}>
          <label htmlFor="csvFile" className="block text-sm font-medium text-gray-700">CSV File</label>
          <input 
            type="file" 
            id="csvFile" 
            name="csvFile" 
            accept=".csv"
            required
            className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
          />
          <p className="mt-1 text-sm text-gray-500">Must include headers: fullName, phone, email, city, etc. Max 200 rows.</p>
          <div className="mt-4">
            <SubmitButton />
          </div>
        </form>
      </div>

      {state && state.message && (
        <div className="mt-6">
          <div className={`p-4 rounded-md ${state.successCount && state.successCount > 0 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
            <h3 className="font-medium">{state.message}</h3>
            {/* FIX: Add safety checks for optional properties */}
            {state.successCount && state.successCount > 0 && <p>{state.successCount} rows imported successfully.</p>}
            {state.errors && state.errors.length > 0 && <p>{state.errors.length} rows had errors.</p>}
          </div>

          {/* FIX: Add safety checks for optional properties */}
          {state.errors && state.errors.length > 0 && (
            <div className="mt-4">
              <h4 className="text-lg font-bold">Import Errors</h4>
              <div className="overflow-x-auto bg-white rounded-lg shadow mt-2">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Row</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Data</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Error</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {state.errors.map((err) => (
                      <tr key={err.rowNumber}>
                        <td className="px-4 py-2 text-sm text-gray-900">{err.rowNumber}</td>
                        <td className="px-4 py-2 text-gray-500 font-mono text-xs">{JSON.stringify(err.data)}</td>
                        <td className="px-4 py-2 text-sm text-red-600">{Object.values(err.errors || {}).flat().join(', ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}