import dbConnect from '@/lib/dbConnect';
import Book from '@/models/Book';
import Member from '@/models/Member';
import Transaction from '@/models/Transaction';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

type IssueBookPageProps = {
  searchParams: {
    bookId?: string;
  };
};

async function issueBookAction(formData: FormData) {
  'use server';

  // 1. Get data from the form
  const bookId = formData.get('bookId') as string;
  const memberId = formData.get('member_id') as string;
  const issueDate = formData.get('issue_date') as string;
  const returnDate = formData.get('return_date') as string;

  try {
    await dbConnect();

    // 2. VALIDATION: Check if the member exists
    const member = await Member.findOne({ member_id: memberId });
    if (!member) {
      // In a real app, you would redirect back with an error message
      throw new Error(`Member with ID "${memberId}" not found.`);
    }

    // 3. VALIDATION: Check if the book is still available (to prevent race conditions)
    const book = await Book.findById(bookId);
    if (!book || !book.is_available) {
      throw new Error('This book is no longer available.');
    }

    // 4. DATABASE OPERATIONS: Create transaction and update book status
    // A) Create the new transaction record
    const newTransaction = new Transaction({
      book: book._id,
      member: member._id,
      issue_date: new Date(issueDate),
      due_date: new Date(returnDate),
      status: 'Issued',
    });
    await newTransaction.save();

    // B) Update the book's status to not available
    book.is_available = false;
    await book.save();

  } catch (error) {
    console.error('Failed to issue book:', error);
    // Redirect to a failure page or back to the form with an error
    redirect('/?error=issue_failed');
  }

  // 5. Revalidate the homepage cache and redirect to a success page
  revalidatePath('/');
  redirect('/success'); // We will create this simple page next
}


async function IssueBookForm({ bookId }: { bookId: string }) {
  await dbConnect();
  type BookDoc = {
    _id: string;
    title: string;
    author: string;
    is_available?: boolean;
    // add other fields as needed
  };
  const book = await Book.findById(bookId).lean<BookDoc>() as BookDoc | null;

  if (!book) {
    return <p className="text-red-500">Book not found or invalid ID.</p>;
  }

  if (!book.is_available) {
    return <p className="text-red-500">This book has already been issued.</p>;
  }
  
  // Date calculations based on current date: October 13, 2025
  const today = new Date('2025-10-13T00:00:00.000Z');
  const maxReturnDate = new Date(today);
  maxReturnDate.setDate(today.getDate() + 15);

  // Format dates for input fields (YYYY-MM-DD)
  const todayString = today.toISOString().split('T')[0];
  const maxReturnDateString = maxReturnDate.toISOString().split('T')[0];

  return (
    <div className="max-w-lg mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-2 text-gray-800">Issue Book</h1>
      <div className="mb-6 p-4 bg-gray-100 rounded-md">
        <p className="text-lg font-semibold">{book.title}</p>
        <p className="text-sm text-gray-600">by {book.author}</p>
      </div>

      <form action={issueBookAction} className="space-y-6">
        <input type="hidden" name="bookId" value={book._id.toString()} />
        <div>
          <label htmlFor="member_id" className="block text-sm font-medium text-gray-700">
            Member ID
          </label>
          <input
            type="text"
            id="member_id"
            name="member_id"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <label htmlFor="issue_date" className="block text-sm font-medium text-gray-700">
            Issue Date
          </label>
          <input
            type="date"
            id="issue_date"
            name="issue_date"
            required
            defaultValue={todayString}
            min={todayString} // Cannot select a date before today
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <label htmlFor="return_date" className="block text-sm font-medium text-gray-700">
            Return Date
          </label>
          <input
            type="date"
            id="return_date"
            name="return_date"
            required
            defaultValue={maxReturnDateString} // Defaults to 15 days from now
            max={maxReturnDateString} // Cannot select a date more than 15 days away
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
          >
            Confirm Issue
          </button>
        </div>
      </form>
    </div>
  );
}


export default function IssueBookPage({ searchParams }: IssueBookPageProps) {
  const bookId = searchParams.bookId;

  if (!bookId) {
    return <p className="text-center text-red-500">No book selected. Please go back and select a book.</p>;
  }

  return (
    <Suspense fallback={<div className="text-center p-8">Loading form...</div>}>
      <IssueBookForm bookId={bookId} />
    </Suspense>
  );
}