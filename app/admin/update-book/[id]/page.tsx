import dbConnect from '@/lib/dbConnect';
import Book from '@/models/Book';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

type UpdateBookPageProps = {
  params: {
    id: string;
  };
};

// This function will handle the form submission
async function updateBook(id: string, formData: FormData) {
  'use server';

  // Get updated data from the form
  const title = formData.get('title') as string;
  const author = formData.get('author') as string;
  
  try {
    await dbConnect();
    // Find the book by its ID and update it
    await Book.findByIdAndUpdate(id, { title, author });
  } catch (error) {
    console.error('Error updating book:', error);
    // Handle errors appropriately
  }
  
  // Revalidate the admin dashboard to show the updated data
  revalidatePath('/admin');
  // Redirect back to the admin dashboard
  redirect('/admin');
}

interface BookType {
  _id: string;
  title: string;
  author: string;
  [key: string]: any;
}

export default async function UpdateBookPage({ params }: UpdateBookPageProps) {
  await dbConnect();
  // Find the specific book to edit using the ID from the URL
  const book = await Book.findById(params.id).lean() as BookType | null;

  if (!book) {
    return <div>Book not found.</div>;
  }
  
  // Bind the book's ID to the updateBook server action
  const updateBookWithId = updateBook.bind(null, book._id.toString());

  return (
    <div className="max-w-md mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Update Item
      </h1>
      <form action={updateBookWithId} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            required
            defaultValue={book.title} // Pre-fill the input
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <label htmlFor="author" className="block text-sm font-medium text-gray-700">
            Author / Director
          </label>
          <input
            type="text"
            id="author"
            name="author"
            required
            defaultValue={book.author} // Pre-fill the input
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        {/* Other fields like serial number and type are typically not editable */}
        <div>
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Update Item
          </button>
        </div>
      </form>
    </div>
  );
}