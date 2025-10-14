import dbConnect from '@/lib/dbConnect';
import Book from '@/models/Book';
import SearchForm from '@/components/SearchForm';
import SearchResults from '@/components/SearchResults';

type HomePageProps = {
  searchParams: {
    query?: string;
  };
};

type BookType = {
  _id: string;
  title: string;
  author: string;
  serial_no: string;
  is_available: boolean;
  [key: string]: any;
};

async function getBooks(query: string): Promise<BookType[]> {
  await dbConnect();

  if (!query) {
    return [];
  }

  // Create a case-insensitive regular expression for searching
  const searchRegex = new RegExp(query, 'i');

  // Search in both title and author fields
  const books = await Book.find({
    $or: [{ title: searchRegex }, { author: searchRegex }],
  });

  // Map to BookType to ensure correct typing
  return books.map((book: any) => ({
    _id: book._id.toString(),
    title: book.title,
    author: book.author,
    serial_no: book.serial_no,
    is_available: book.is_available,
    ...book.toObject?.(),
  }));
}

// Main page component
export default async function HomePage({ searchParams }: HomePageProps) {
  const query = searchParams.query || '';
  let books: BookType[] = [];

  // Only search if a query is present
  if (query) {
    books = await getBooks(query);
  }

  return (
    <main className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-center text-gray-800 mb-4">
        Library Management System
      </h1>
      <p className="text-center text-gray-500 mb-8">
        Search for a book by its title or author to get started.
      </p>

      <SearchForm />
      
      {/* Conditionally render results only if a search has been made */}
      {query && <SearchResults books={books} />}
    </main>
  );
}