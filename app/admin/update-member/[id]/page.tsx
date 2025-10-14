import dbConnect from '@/lib/dbConnect';
import Member from '@/models/Member';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

type UpdateMemberPageProps = {
  params: {
    id: string;
  };
};

// Server Action to handle the form submission
async function updateMembership(id: string, formData: FormData) {
  'use server';

  const extension = formData.get('extension') as string;

  try {
    await dbConnect();
    
    // 1. Find the member to get their current end date
    const member = await Member.findById(id);
    if (!member) {
      throw new Error('Member not found');
    }

    // 2. Calculate the new end date based on the current one
    const currentEndDate = new Date(member.membership_end_date);
    const newEndDate = new Date(currentEndDate);

    switch (extension) {
      case '6 months':
        newEndDate.setMonth(currentEndDate.getMonth() + 6);
        break;
      case '1 year':
        newEndDate.setFullYear(currentEndDate.getFullYear() + 1);
        break;
      case '2 years':
        newEndDate.setFullYear(currentEndDate.getFullYear() + 2);
        break;
    }
    
    // 3. Update the member with the new end date
    await Member.findByIdAndUpdate(id, { membership_end_date: newEndDate });

  } catch (error) {
    console.error('Error updating membership:', error);
  }
  
  // 4. Revalidate and redirect
  revalidatePath('/admin/members');
  redirect('/admin/members');
}


export default async function UpdateMemberPage({ params }: UpdateMemberPageProps) {
  await dbConnect();
  type MemberType = {
    _id: string;
    name: string;
    membership_end_date: string | Date;
  };

  const member = await Member.findById(params.id).lean() as MemberType | null;

  if (!member) {
    return <div>Member not found.</div>;
  }
  
  // Bind the member's ID to the server action
  const updateMembershipWithId = updateMembership.bind(null, member._id.toString());
  const currentEndDate = new Date(member.membership_end_date).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric'
  });

  return (
    <div className="max-w-md mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Update Membership
      </h1>
      <form action={updateMembershipWithId} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700">Name</label>
          <p className="mt-1 p-2 bg-gray-100 rounded-md">{member.name}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Current End Date</label>
          <p className="mt-1 p-2 bg-gray-100 rounded-md">{currentEndDate}</p>
        </div>
        <div>
          <label htmlFor="extension" className="block text-sm font-medium text-gray-700">
            Extend Membership By
          </label>
          <select
            id="extension"
            name="extension"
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
            Update Membership
          </button>
        </div>
      </form>
    </div>
  );
}