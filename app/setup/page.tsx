'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { addFarm } from '@/lib/farmStorage';

export default function SetupPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    farmerName: '',
    fieldName: '',
    lat: '',
    lon: '',
    fieldSize: '',
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    addFarm({
      farmerName: form.farmerName,
      fieldName: form.fieldName,
      lat: Number(form.lat),
      lon: Number(form.lon),
      fieldSize: Number(form.fieldSize),
    });
    router.push('/dashboard');
  }

  return (
    <main className="min-h-screen bg-gray-100">
      <div className="bg-green-800 px-5 pb-6 pt-8 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest opacity-70">Coffee Guard</p>
        <h1 className="mt-1 text-2xl font-bold">Add a Field</h1>
        <p className="mt-1 text-sm opacity-80">Enter your field details to get started.</p>
      </div>

      <div className="mx-auto max-w-md px-4 py-5">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <p className="mb-4 text-xs text-gray-400">You can add more than one field.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">Farmer Name</label>
              <input
                name="farmerName"
                type="text"
                value={form.farmerName}
                onChange={handleChange}
                placeholder="e.g. Abebe Kebede"
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">Field Name</label>
              <input
                name="fieldName"
                type="text"
                value={form.fieldName}
                onChange={handleChange}
                placeholder="e.g. North Hill Field"
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>

            <div className="flex gap-3">
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-gray-500">Latitude</label>
                <input
                  name="lat"
                  type="number"
                  step="any"
                  value={form.lat}
                  onChange={handleChange}
                  placeholder="e.g. 6.8"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium text-gray-500">Longitude</label>
                <input
                  name="lon"
                  type="number"
                  step="any"
                  value={form.lon}
                  onChange={handleChange}
                  placeholder="e.g. 36.8"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-gray-500">
                Field Size (hectares)
              </label>
              <input
                name="fieldSize"
                type="number"
                step="any"
                min="0"
                value={form.fieldSize}
                onChange={handleChange}
                placeholder="e.g. 2.5"
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm font-medium focus:border-green-500 focus:outline-none focus:ring-1 focus:ring-green-500"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-green-700 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-green-600 active:scale-95"
            >
              Save Field
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
