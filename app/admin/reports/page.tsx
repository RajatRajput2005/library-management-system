// In app/admin/reports/page.tsx

import Link from 'next/link';

export default function ReportsDashboard() {
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Reports</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card for Overdue Books Report */}
        <Link href="/admin/reports/overdue">
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer">
            <h2 className="text-lg font-semibold text-gray-900">Overdue Books</h2>
            <p className="text-gray-600 mt-2">
              View all books that have not been returned by their due date.
            </p>
          </div>
        </Link>

        {/* We can add more report links here in the future */}
      </div>
    </div>
  );
}