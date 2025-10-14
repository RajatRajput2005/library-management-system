import dbConnect from '@/lib/dbConnect';
import User from '@/models/User';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import bcrypt from 'bcryptjs';

export default function AddUserPage() {
  async function addUser(formData: FormData) {
    'use server';

    // 1. Get user data from form
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as 'Admin' | 'User';

    if (!username || !password || !role) {
      console.error('All fields are required');
      return;
    }

    try {
      await dbConnect();
      
      // 2. Hash the password
      const hashedPassword = await bcrypt.hash(password, 10); // 10 is the salt rounds

      // 3. Create and save the new user with the hashed password
      const newUser = new User({
        username,
        password: hashedPassword,
        role,
      });

      await newUser.save();
      console.log('User added successfully');

    } catch (error) {
      console.error('Error adding user:', error);
      // Handle duplicate username error
      return;
    }

    // 4. Revalidate and redirect
    revalidatePath('/admin/users');
    redirect('/admin/users'); // We will create this page next
  }

  return (
    <div className="max-w-md mx-auto p-8 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">
        Add New System User
      </h1>
      <form action={addUser} className="space-y-6">
        <div>
          <label
            htmlFor="username"
            className="block text-sm font-medium text-gray-700"
          >
            Username
          </label>
          <input
            type="text"
            id="username"
            name="username"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-gray-700"
          >
            Password
          </label>
          <input
            type="password"
            id="password"
            name="password"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm"
          />
        </div>
        <div>
          <label
            htmlFor="role"
            className="block text-sm font-medium text-gray-700"
          >
            Role
          </label>
          <select
            id="role"
            name="role"
            required
            defaultValue="User"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm"
          >
            <option>User</option>
            <option>Admin</option>
          </select>
        </div>
        <div>
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Add User
          </button>
        </div>
      </form>
    </div>
  );
}