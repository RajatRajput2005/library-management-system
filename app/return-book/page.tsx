import dbConnect from '@/lib/dbConnect';
import Book from '@/models/Book';
import Transaction from '@/models/Transaction';
import Member from '@/models/Member';
import Link from 'next/link';

type ReturnBookPageProps = {
  searchParams: {
    serial_no?: string;
  };
};

// This component shows the form to find a book by its serial number
function SearchForBook() {
  return (
    <div className="max-w-md mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">Return a Book</h1>
      <form method="GET" action="/return-book" className="space-y-4">
        <div>
          <label htmlFor="serial_no" className="block text-sm font-medium text-gray-700">
            Enter Book Serial Number
          </label>
          <input
            type="text"
            id="serial_no"
            name="serial_no"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Find Book
          </button>
        </div>
      </form>
    </div>
  );
}

// This component shows the details of the found transaction and asks for confirmation
async function ConfirmReturn({ serial_no }: { serial_no: string }) {
  await dbConnect();
  
  // Find the active transaction for this book
  const book = await Book.findOne({ serial_no });
  if (!book) {
    return <p className="text-center text-red-500">No book found with serial number: {serial_no}</p>;
  }

  const transaction = await Transaction.findOne({ book: book._id, status: 'Issued' })
    .populate('book')
    .populate('member');

  if (!transaction) {
    return <p className="text-center text-red-500">No active issue record found for this book.</p>;
  }

  const todayString = new Date('2025-10-13T00:00:00.000Z').toISOString().split('T')[0];
  const issueDate = new Date(transaction.issue_date).toLocaleDateString();
  const dueDate = new Date(transaction.due_date).toLocaleDateString();

  return (
    <div className="max-w-lg mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Confirm Return</h1>
      <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-md border">
        <p><strong>Book Title:</strong> {transaction.book.title}</p>
        <p><strong>Issued To:</strong> {transaction.member.name}</p>
        <p><strong>Issue Date:</strong> {issueDate}</p>
        <p><strong>Due Date:</strong> {dueDate}</p>
      </div>
      
      {/* This form sends the transaction ID and return date to the Pay Fine page */}
      <form method="GET" action="/pay-fine" className="space-y-4">
        <input type="hidden" name="transactionId" value={transaction._id.toString()} />
        <div>
          <label htmlFor="return_date" className="block text-sm font-medium text-gray-700">
            Actual Return Date
          </label>
          <input
            type="date"
            id="return_date"
            name="return_date"
            required
            defaultValue={todayString}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
        >
          Confirm and Proceed to Pay Fine
        </button>
      </form>
    </div>
  );
}


export default function ReturnBookPage({ searchParams }: ReturnBookPageProps) {
  const serial_no = searchParams.serial_no;

  return (
    <div>
      {serial_no ? <ConfirmReturn serial_no={serial_no} /> : <SearchForBook />}
    </div>
  );
}