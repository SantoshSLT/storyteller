import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Shield, CheckCircle, XCircle, Image as ImageIcon, User } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

export default function AdminModerationIndex({ drawings = { data: [] }, stats = {} }) {
  const handleApprove = (id) => {
    router.post(`/admin/moderation/drawings/${id}/approve`, {}, {
      preserveScroll: true,
    });
  };

  const handleReject = (id) => {
    router.post(`/admin/moderation/drawings/${id}/reject`, {}, {
      preserveScroll: true,
    });
  };

  return (
    <AdminLayout>
      <Head title="Moderation - Admin" />
      
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Content Moderation</h1>
          <p className="text-gray-500">Moderate user content and reports</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-yellow-100 rounded-xl">
                <Shield className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.pending_approval || 0}</h3>
            <p className="text-sm text-gray-500">Pending Approval</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-100 rounded-xl">
                <XCircle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.flagged_content || 0}</h3>
            <p className="text-sm text-gray-500">Flagged Content</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stats.total_shared || 0}</h3>
            <p className="text-sm text-gray-500">Total Shared</p>
          </div>
        </div>

        {/* Drawings List */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900">Drawings Requiring Moderation</h2>
          </div>
          {drawings.data.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {drawings.data.map(drawing => (
                <div key={drawing.id} className="p-6 flex items-start gap-4">
                  <div className="w-32 h-32 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
                    {drawing.drawing_url ? (
                      <img src={drawing.drawing_url} alt={drawing.title || 'Drawing'} className="w-full h-full object-cover" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-gray-900">{drawing.title || 'Untitled Drawing'}</h3>
                        {drawing.user && (
                          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                            <User className="w-3 h-3" />
                            {drawing.user.name} ({drawing.user.email})
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(drawing.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {drawing.is_flagged && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                            Flagged
                          </span>
                        )}
                        {drawing.is_approved && (
                          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                            Approved
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!drawing.is_approved && (
                        <Button
                          onClick={() => handleApprove(drawing.id)}
                          icon={CheckCircle}
                          variant="secondary"
                          size="sm"
                        >
                          Approve
                        </Button>
                      )}
                      {!drawing.is_flagged && (
                        <Button
                          onClick={() => handleReject(drawing.id)}
                          icon={XCircle}
                          variant="secondary"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          Reject
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center">
              <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-800 mb-2">No Content to Moderate</h3>
              <p className="text-gray-500">All content has been reviewed</p>
            </div>
          )}
        </div>

        {/* Pagination */}
        {drawings.last_page > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {drawings.from} to {drawings.to} of {drawings.total} drawings
            </p>
            <div className="flex gap-2">
              {drawings.links.map((link, index) => (
                <a
                  key={index}
                  href={link.url || '#'}
                  className={`px-3 py-2 rounded-lg text-sm ${
                    link.active
                      ? 'bg-lavender-600 text-white'
                      : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                  } ${!link.url && 'opacity-50 cursor-not-allowed'}`}
                  dangerouslySetInnerHTML={{ __html: link.label }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
