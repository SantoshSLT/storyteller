import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, Palette, Eye, EyeOff, Plus } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

export default function AdminDrawingsIndex({ templates = { data: [] }, filters = {} }) {
  const [search, setSearch] = useState(filters.search || '');
  const [category, setCategory] = useState(filters.category || '');
  const [status, setStatus] = useState(filters.status || '');

  const handleSearch = (e) => {
    e.preventDefault();
    router.get('/admin/drawings', { search, category, status }, { preserveState: true });
  };

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setStatus('');
    router.get('/admin/drawings');
  };

  return (
    <AdminLayout>
      <Head title="Drawing Templates - Admin" />
      
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Drawing Templates</h1>
            <p className="text-gray-500">Manage drawing templates</p>
          </div>
          <Link href="/admin/drawings/create">
            <Button icon={Plus}>Add Template</Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <form onSubmit={handleSearch} className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search templates..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
                />
              </div>
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <Button type="submit" variant="secondary">Search</Button>
            {(search || category || status) && (
              <Button type="button" onClick={clearFilters} variant="secondary">
                Clear
              </Button>
            )}
          </form>
        </div>

        {/* Templates Grid */}
        {templates && templates.data && templates.data.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.data.map(template => (
              <div key={template.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-lavender-100 to-peach-100 relative">
                  {template.thumbnail_url ? (
                    <img src={template.thumbnail_url} alt={template.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Palette className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2">
                    {template.is_published ? (
                      <span className="px-2 py-1 bg-mint-100 text-mint-700 rounded-full text-xs font-medium flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        Published
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium flex items-center gap-1">
                        <EyeOff className="w-3 h-3" />
                        Draft
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 mb-1">{template.title}</h3>
                  <p className="text-sm text-gray-500 mb-2">Category: {template.category}</p>
                  <div className="flex items-center justify-between text-sm text-gray-600">
                    <span>Used {template.use_count} times</span>
                    {template.is_premium && (
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs">Premium</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Palette className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Templates Found</h3>
            <p className="text-gray-500 mb-4">No drawing templates match your filters</p>
            <Link href="/admin/drawings/create">
              <Button icon={Plus}>Create Your First Template</Button>
            </Link>
          </div>
        )}

        {/* Pagination */}
        {templates.last_page > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {templates.from} to {templates.to} of {templates.total} templates
            </p>
            <div className="flex gap-2">
              {templates.links.map((link, index) => (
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
