import React from 'react';
import { Head } from '@inertiajs/react';
import { Image, Download, Trash2, Folder } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';

export default function AdminMediaIndex({ files = [], total = 0, current_page = 1, last_page = 1 }) {
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / 1024 / 1024).toFixed(2) + ' MB';
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString();
  };

  return (
    <AdminLayout>
      <Head title="Media Library - Admin" />
      
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Media Library</h1>
          <p className="text-gray-500">Manage media files</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-sm text-gray-500 mb-1">Total Files</p>
            <p className="text-2xl font-bold text-gray-900">{total}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-sm text-gray-500 mb-1">Thumbnails</p>
            <p className="text-2xl font-bold text-gray-900">
              {files.filter(f => f.directory === 'thumbnails').length}
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <p className="text-sm text-gray-500 mb-1">Story Images</p>
            <p className="text-2xl font-bold text-gray-900">
              {files.filter(f => f.directory === 'story-images').length}
            </p>
          </div>
        </div>

        {/* Files Grid */}
        {files.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {files.map((file, index) => (
              <div key={index} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="aspect-square bg-gradient-to-br from-lavender-100 to-peach-100 relative group">
                  <img 
                    src={file.url} 
                    alt={file.name} 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div className="hidden w-full h-full items-center justify-center">
                    <Image className="w-12 h-12 text-gray-400" />
                  </div>
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <a
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 bg-white rounded-lg hover:bg-gray-100"
                      title="View"
                    >
                      <Image className="w-4 h-4 text-gray-700" />
                    </a>
                    {file.download_url && (
                      <a
                        href={file.download_url}
                        download
                        className="p-2 bg-white rounded-lg hover:bg-gray-100"
                        title="Download"
                      >
                        <Download className="w-4 h-4 text-gray-700" />
                      </a>
                    )}
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className="px-2 py-1 bg-black/50 text-white rounded text-xs">
                      {file.directory}
                    </span>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-sm font-medium text-gray-900 truncate mb-1" title={file.name}>
                    {file.name}
                  </p>
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{formatFileSize(file.size)}</span>
                    <span>{formatDate(file.modified)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Image className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Media Files</h3>
            <p className="text-gray-500">No media files found in storage</p>
          </div>
        )}

        {/* Pagination */}
        {last_page > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Page {current_page} of {last_page}
            </p>
            <div className="flex gap-2">
              {current_page > 1 && (
                <a
                  href={`/admin/media?page=${current_page - 1}`}
                  className="px-3 py-2 rounded-lg text-sm bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                >
                  Previous
                </a>
              )}
              {current_page < last_page && (
                <a
                  href={`/admin/media?page=${current_page + 1}`}
                  className="px-3 py-2 rounded-lg text-sm bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                >
                  Next
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
