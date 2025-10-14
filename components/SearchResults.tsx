import Link from 'next/link';

// Define the shape of a book object for TypeScript
type Book = {
  _id: string;
  title: string;
  author: string;
  serial_no: string;
  is_available: boolean;
};

type SearchResultsProps = {
  books: Book[];
};

export default function SearchResults({ books }: SearchResultsProps) {
  if (books.length === 0) {
    return <p className="text-center text-gray-500">No books found.</p>;
  }

  return (
    <div className="bg-white shadow-md rounded-lg overflow-hidden">
      <form action="/issue-book"> {/* We will create this page next */}
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Select
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Title
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Author
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book._id}>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {book.is_available ? (
                    <input type="radio" name="bookId" value={book._id} required/>
                  ) : (
                    <input type="radio" disabled />
                  )}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {book.title}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {book.author}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                   <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    book.is_available 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {book.is_available ? 'Available' : 'Issued'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-4 bg-gray-50 border-t border-gray-200">
          <button type="submit" className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded">
            Issue Selected Book
          </button>
        </div>
      </form>
    </div>
  );
}