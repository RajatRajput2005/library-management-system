import Link from 'next/link';
import dbConnect from '@/lib/dbConnect';
import Member from '@/models/Member';

async function getMembers() {
  await dbConnect();
  const members = await Member.find({}).sort({ createdAt: -1 }).lean();
  
  // Format dates and convert _id for each member
  return members.map((member: any) => ({
    ...member,
    _id: member._id.toString(),
    membership_start_date: new Date(member.membership_start_date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    }),
    membership_end_date: new Date(member.membership_end_date).toLocaleDateString('en-US', {
      year: 'numeric', month: 'short', day: 'numeric'
    }),
  }));
}

export default async function MembersListPage() {
  const members = await getMembers();

  return (
    <div className="max-w-4xl mx-auto p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Manage Members</h1>
      <Link 
        href="/admin/add-member" 
        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
      >
        + Add New Member
      </Link>
      <Link 
        href="/admin/add-book" 
        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
      >
        + Add New Item
      </Link>
    </div>

      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Name
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Membership ID
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                End Date
              </th>
              <th className="px-5 py-3 border-b-2 border-gray-200 bg-gray-100 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member._id}>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {member.name}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {member.member_id}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  {member.membership_end_date}
                </td>
                <td className="px-5 py-5 border-b border-gray-200 bg-white text-sm">
                  <Link 
                    href={`/admin/update-member/${member._id}`}
                    className="text-indigo-600 hover:text-indigo-900"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}