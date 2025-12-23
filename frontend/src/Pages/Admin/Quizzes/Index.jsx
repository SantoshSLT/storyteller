import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { FileQuestion, Plus } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

export default function AdminQuizzesIndex() {
  return (
    <AdminLayout>
      <Head title="Quizzes - Admin" />
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quizzes</h1>
            <p className="text-gray-500">Manage quiz content</p>
          </div>
          <Link href="/admin/quizzes/create">
            <Button icon={Plus}>Add Quiz</Button>
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 text-center">
          <FileQuestion className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Quiz Management</h3>
          <p className="text-gray-500 mb-4">Quiz management features coming soon</p>
          <Link href="/admin/quizzes/create">
            <Button icon={Plus}>Create Your First Quiz</Button>
          </Link>
        </div>
      </div>
    </AdminLayout>
  );
}

