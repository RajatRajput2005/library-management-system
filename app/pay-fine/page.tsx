import dbConnect from '@/lib/dbConnect';
import Transaction from '@/models/Transaction';
import Book from '@/models/Book';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';

type PayFinePageProps = {
  searchParams: {
    transactionId?: string;
    return_date?: string;
  };
};

const FINE_PER_DAY = 10; // Fine is ₹10 per day

// The final Server Action to complete the return
async function completeReturnAction(formData: FormData) {
  'use server';

  const transactionId = formData.get('transactionId') as string;
  const fineAmount = parseFloat(formData.get('fineAmount') as string);
  const isFinePaid = formData.get('isFinePaid') === 'on';
  const actualReturnDate = formData.get('actualReturnDate') as string;

  // VALIDATION: If there's a fine, the 'paid' box must be checked
  if (fineAmount > 0 && !isFinePaid) {
    // In a real app, show a proper error message on the page
    return redirect(`/pay-fine?transactionId=${transactionId}&return_date=${actualReturnDate}&error=fine_not_paid`);
  }

  try {
    await dbConnect();
    
    // DATABASE OPERATIONS
    // 1. Update the Transaction document
    const updatedTransaction = await Transaction.findByIdAndUpdate(
      transactionId,
      {
        status: 'Returned',
        return_date: new Date(actualReturnDate),
        fine_amount: fineAmount,
        fine_paid: isFinePaid,
      },
      { new: true }
    );

    if (!updatedTransaction) throw new Error('Transaction not found');

    // 2. Update the Book document to make it available again
    await Book.findByIdAndUpdate(updatedTransaction.book, {
      is_available: true,
    });

  } catch (error) {
    console.error('Error completing return:', error);
    // Handle error case
  }

  // Revalidate relevant pages and redirect to success
  revalidatePath('/');
  revalidatePath('/return-book');
  redirect('/success');
}


async function FineDetails({ transactionId, return_date }: { transactionId: string; return_date: string }) {
  await dbConnect();
  const transaction = await Transaction.findById(transactionId).populate('book').populate('member');

  if (!transaction) {
    return <p className="text-red-500">Transaction not found.</p>;
  }

  // FINE CALCULATION LOGIC
  const dueDate = new Date(transaction.due_date);
  const actualReturnDate = new Date(return_date);
  let fineAmount = 0;

  if (actualReturnDate > dueDate) {
    const timeDiff = actualReturnDate.getTime() - dueDate.getTime();
    const daysOverdue = Math.ceil(timeDiff / (1000 * 3600 * 24));
    fineAmount = daysOverdue * FINE_PER_DAY;
  }

  return (
    <div className="max-w-lg mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Complete Return & Pay Fine</h1>
      <div className="space-y-4 mb-6 p-4 bg-gray-50 rounded-md border">
        <p><strong>Book Title:</strong> {transaction.book.title}</p>
        <p><strong>Member:</strong> {transaction.member.name}</p>
        <p><strong>Due Date:</strong> {new Date(transaction.due_date).toLocaleDateString()}</p>
        <p><strong>Actual Return Date:</strong> {actualReturnDate.toLocaleDateString()}</p>
        <p className="text-lg font-bold">
          Calculated Fine: <span className={fineAmount > 0 ? 'text-red-600' : 'text-green-600'}>₹{fineAmount.toFixed(2)}</span>
        </p>
      </div>

      <form action={completeReturnAction}>
        <input type="hidden" name="transactionId" value={transactionId} />
        <input type="hidden" name="fineAmount" value={fineAmount} />
        <input type="hidden" name="actualReturnDate" value={return_date} />
        
        <div className="space-y-4">
          {/* Conditionally render the 'Fine Paid' checkbox */}
          {fineAmount > 0 && (
            <div className="flex items-center p-4 border border-yellow-300 bg-yellow-50 rounded-md">
              <input
                id="isFinePaid"
                name="isFinePaid"
                type="checkbox"
                required
                className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
              />
              <label htmlFor="isFinePaid" className="ml-3 block text-sm font-medium text-yellow-800">
                I confirm the fine of ₹{fineAmount.toFixed(2)} has been paid.
              </label>
            </div>
          )}
          
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
          >
            Complete Return
          </button>
        </div>
      </form>
    </div>
  );
}


export default function PayFinePage({ searchParams }: PayFinePageProps) {
  const { transactionId, return_date } = searchParams;

  if (!transactionId || !return_date) {
    return <p className="text-center text-red-500">Missing transaction details. Please start the return process again.</p>;
  }

  return (
    <Suspense fallback={<div className="text-center p-8">Calculating fine...</div>}>
      <FineDetails transactionId={transactionId} return_date={return_date} />
    </Suspense>
  );
}