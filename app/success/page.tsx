import Link from 'next/link';

export default function SuccessPage() {
  return (
    <div className="max-w-md mx-auto text-center p-8 mt-10">
      <h1 className="text-3xl font-bold text-green-600 mb-4">Success!</h1>
      <p className="text-gray-700 mb-6">The operation was completed successfully.</p>
      <Link 
        href="/" 
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
      >
        Go to Homepage
      </Link>
    </div>
  );
}