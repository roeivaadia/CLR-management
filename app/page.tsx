import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-green-50 to-white px-6">
      <div className="max-w-2xl text-center">
        <div className="mb-6 text-6xl">☕</div>
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Coffee Disease Prediction System
        </h1>
        <p className="mt-4 text-lg text-gray-600">
          Early detection and prevention of coffee leaf rust
        </p>

        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
          <Link
            href="/dashboard"
            className="rounded-lg bg-green-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-600"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/farmer"
            className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50"
          >
            Farmer Portal
          </Link>
        </div>
      </div>
    </main>
  );
}
