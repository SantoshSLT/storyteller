import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

export default function AdminUsersEdit({ user }) {
  const { data, setData, put, processing, errors } = useForm({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    password_confirmation: '',
    role: user?.role || 'parent',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    put(`/admin/users/${user.id}`, {
      onSuccess: () => {
        // Success handled by redirect
      },
    });
  };

  return (
    <AdminLayout>
      <Head title="Edit User - Admin" />

      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Users
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Edit User</h1>
          <p className="text-gray-500">Update user account information</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={data.name}
              onChange={(e) => setData('name', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
              required
            />
            {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={data.email}
              onChange={(e) => setData('email', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
              required
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              New Password (leave blank to keep current)
            </label>
            <input
              type="password"
              value={data.password}
              onChange={(e) => setData('password', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
            />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password}</p>}
          </div>

          {data.password && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm New Password
              </label>
              <input
                type="password"
                value={data.password_confirmation}
                onChange={(e) => setData('password_confirmation', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role <span className="text-red-500">*</span>
            </label>
            <select
              value={data.role}
              onChange={(e) => setData('role', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
              required
            >
              <option value="parent">Parent</option>
              <option value="superadmin">Superadmin</option>
            </select>
            {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role}</p>}
          </div>

          <div className="flex items-center justify-end gap-4 pt-4">
            <Link href="/admin/users">
              <Button type="button" variant="secondary">
                Cancel
              </Button>
            </Link>
            <Button type="submit" icon={Save} loading={processing}>
              Update User
            </Button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

