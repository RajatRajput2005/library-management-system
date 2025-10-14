import dbConnect from '@/lib/dbConnect';
import Book from '@/models/Book';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export default function AddBookPage() {
  // This is the Server Action that will handle form submission
  async function addBook(formData: FormData) {
    'use server';

    // 1. Get the data from the form
    const title = formData.get('title') as string;
    const author = formData.get('author') as string;
    const serial_no = formData.get('serial_no') as string;
    const type = formData.get('type') as 'Book' | 'Movie';

    // Basic validation
    if (!title || !author || !serial_no || !type) {
      // In a real app, you'd show an error message to the user
      console.error('All fields are required.');
      return;
    }

    try {
      // 2. Connect to the database
      await dbConnect();

      // 3. Create a new book document
      const newBook = new Book({
        title,
        author,
        serial_no,
        type,
      });

      // 4. Save the document to the database
      await newBook.save();
      
      console.log('Book added successfully:', newBook);

    } catch (error) {
      // In a real app, handle errors more gracefully
      console.error('Error adding book:', error);
      // You could check for a duplicate serial_no error here
      return;
    }

    // 5. Revalidate the path and redirect
    // This tells Next.js to refresh the data on the admin dashboard (once we build it)
    revalidatePath('/admin'); 
    // Redirect the user to another page after success
    redirect('/admin'); 
  }

  // This is the JSX for the form (the UI)
  return (
    <div className="max-w-md mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Add New Item
      </h1>
      <form action={addBook} className="space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700">
            Title
          </label>
          <input
            type="text"
            id="title"
            name="title"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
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
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label htmlFor="serial_no" className="block text-sm font-medium text-gray-700">
            Serial Number (Unique ID)
          </label>
          <input
            type="text"
            id="serial_no"
            name="serial_no"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700">
            Type
          </label>
          <select
            id="type"
            name="type"
            required
            defaultValue="Book"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option>Book</option>
            <option>Movie</option>
          </select>
        </div>
        <div>
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Add Item
          </button>
        </div>
      </form>
    </div>
  );
}