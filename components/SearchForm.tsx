'use client'; // This must be a client component for interactivity

import { useState } from 'react';

export default function SearchForm() {
  const [error, setError] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const formData = new FormData(event.currentTarget);
    const query = formData.get('query') as string;

    // Validation: Check if the search box is filled
    if (!query.trim()) {
      event.preventDefault(); // Prevent form submission
      setError('Please enter a search term.');
    } else {
      setError(''); // Clear any previous errors
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md mb-8">
      <form
        method="GET" // Use GET to put search terms in the URL
        action="/"
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-4"
      >
        <input
          type="text"
          name="query"
          placeholder="Search by Title or Author"
          className="flex-grow px-3 py-2 border border-gray-300 rounded-md shadow-sm"
        />
        <button
          type="submit"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
        >
          Search
        </button>
      </form>
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
}