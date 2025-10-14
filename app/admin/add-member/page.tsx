import dbConnect from '@/lib/dbConnect';
import Member from '@/models/Member';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export default function AddMemberPage() {
  async function addMember(formData: FormData) {
    'use server';

    // 1. Get data from the form
    const name = formData.get('name') as string;
    const member_id = formData.get('member_id') as string;
    const duration = formData.get('duration') as string;

    if (!name || !member_id || !duration) {
      console.error('All fields are required.');
      return;
    }

    // 2. Calculate the membership end date
    const startDate = new Date();
    const endDate = new Date(startDate);

    switch (duration) {
      case '6 months':
        endDate.setMonth(startDate.getMonth() + 6);
        break;
      case '1 year':
        endDate.setFullYear(startDate.getFullYear() + 1);
        break;
      case '2 years':
        endDate.setFullYear(startDate.getFullYear() + 2);
        break;
    }

    try {
      // 3. Connect to DB and create the new member
      await dbConnect();

      const newMember = new Member({
        name,
        member_id,
        membership_end_date: endDate,
        // membership_start_date defaults to Date.now in the schema
      });

      await newMember.save();
      console.log('Member added successfully:', newMember);

    } catch (error) {
      console.error('Error adding member:', error);
      // Handle potential duplicate member_id error
      return;
    }

    // 4. Revalidate and redirect
    revalidatePath('/admin/members');
    redirect('/admin/members'); // We will create this page next
  }

  return (
    <div className="max-w-md mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Add New Member
      </h1>
      <form action={addMember} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700">
            Full Name
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <label htmlFor="member_id" className="block text-sm font-medium text-gray-700">
            Membership ID (Unique)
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
          <label htmlFor="duration" className="block text-sm font-medium text-gray-700">
            Membership Duration
          </label>
          <select
            id="duration"
            name="duration"
            required
            defaultValue="6 months"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm"
          >
            <option>6 months</option>
            <option>1 year</option>
            <option>2 years</option>
          </select>
        </div>
        <div>
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Add Member
          </button>
        </div>
      </form>
    </div>
  );
}