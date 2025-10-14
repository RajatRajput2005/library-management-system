import Link from 'next/link';
import dbConnect from '@/lib/dbConnect';
import Book, { IBook } from '@/models/Book';

// This function fetches the data from the database
async function getBooks() {
  await dbConnect();
  // Find all books and sort by creation date (newest first)
  const books = await Book.find({}).sort({ createdAt: -1 }).lean<Array<IBook & { _id: any }>>();
  // Convert MongoDB ObjectId to a plain string
  return books.map(book => ({
    ...book,
    _id: (book._id as any).toString(),
  }));
}

export default async function AdminDashboard() {
  const books = await getBooks();

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
  <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
  <div className="flex space-x-4"> {/* Add a div to wrap buttons */}
    <Link 
      href="/admin/add-user" 
      className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
    >
      + Add User
    </Link>
    <Link 
      href="/admin/add-member" 
      className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
    >
      + Add New Member
    </Link>
    <Link 
      href="/admin/add-book" 
      className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
    >
      + Add New Item
    </Link>
    <Link 
  href="/admin/reports" 
  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
>
  View Reports
</Link>
  </div>
</div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Title
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Author
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Serial No
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book._id}>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {book.title}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {book.author}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {book.serial_no}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <Link 
                    href={`/admin/update-book/${book._id}`}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}