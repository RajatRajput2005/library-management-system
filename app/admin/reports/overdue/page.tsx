// In app/admin/reports/overdue/page.tsx

import dbConnect from '@/lib/dbConnect';
import Transaction from '@/models/Transaction';
import Link from 'next/link';

async function getOverdueBooks() {
  await dbConnect();
  
  // Today's date at the beginning of the day. Current Date: October 13, 2025
  const today = new Date('2025-10-13T00:00:00.000Z');

  // Find transactions that are 'Issued' and have a due_date *less than* today
  const transactions = await Transaction.find({
    status: 'Issued',
    due_date: { $lt: today },
  })
  .populate('book')
  .populate('member')
  .sort({ due_date: 1 }); // Sort by the oldest due date first

  return transactions.map(t => {
    const dueDate = new Date(t.due_date);
    const timeDiff = today.getTime() - dueDate.getTime();
    const daysOverdue = Math.ceil(timeDiff / (1000 * 3600 * 24));
    
    return {
      _id: t._id.toString(),
      bookTitle: t.book.title,
      member: t.member.name,
      dueDate: dueDate.toLocaleDateString(),
      daysOverdue: daysOverdue,
    };
  });
}


export default async function OverdueBooksReport() {
  const overdueBooks = await getOverdueBooks();

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Overdue Books Report</h1>
        <Link href="/admin/reports" className="text-indigo-600 hover:underline">
          &larr; Back to Reports
        </Link>
      </div>

      {overdueBooks.length > 0 ? (
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <table className="min-w-full leading-normal">
            <thead>
              <tr>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Book Title</th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Issued To</th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Due Date</th>
                <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Days Overdue</th>
              </tr>
            </thead>
            <tbody>
              {overdueBooks.map((item) => (
                <tr key={item._id}>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{item.bookTitle}</td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{item.member}</td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">{item.dueDate}</td>
                  <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                    <span className="font-bold text-red-600">{item.daysOverdue}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-center text-gray-500 bg-white p-6 rounded-lg shadow-md">
          No overdue books found.
        </p>
      )}
    </div>
  );
}