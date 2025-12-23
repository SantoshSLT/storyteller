import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { 
  Plus, Search, Filter, MoreVertical, Edit, Trash2, 
  Eye, EyeOff, Globe, Clock, Users 
} from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

const StoryRow = ({ story, onTogglePublish, onDelete }) => (
  <tr className="hover:bg-gray-50">
    <td className="px-6 py-4">
      <div className="flex items-center gap-4">
        <div className="w-16 h-12 rounded-lg bg-gradient-to-br from-lavender-100 to-peach-100 flex items-center justify-center overflow-hidden">
          {story.thumbnail_path || story.thumbnail_url ? (
            <img src={story.thumbnail_path || story.thumbnail_url} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-2xl">📖</span>
          )}
        </div>
        <div>
          <p className="font-medium text-gray-900">{story.title}</p>
          <p className="text-sm text-gray-500 line-clamp-1">{story.description}</p>
        </div>
      </div>
    </td>
    <td className="px-6 py-4">
      <span className="px-2 py-1 bg-lavender-100 text-lavender-700 rounded-full text-xs font-medium">
        {story.category}
      </span>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center gap-1 text-sm text-gray-600">
        <Globe className="w-4 h-4" />
        {story.language_code?.toUpperCase()}
      </div>
    </td>
    <td className="px-6 py-4">
      <span className="text-sm text-gray-600">
        {story.age_min}-{story.age_max}
      </span>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center gap-1 text-sm text-gray-600">
        <Users className="w-4 h-4" />
        {story.view_count || 0}
      </div>
    </td>
    <td className="px-6 py-4">
      <button
        onClick={() => onTogglePublish(story)}
        className={`px-3 py-1 rounded-full text-xs font-medium ${
          story.is_published
            ? 'bg-mint-100 text-mint-700'
            : 'bg-gray-100 text-gray-600'
        }`}
      >
        {story.is_published ? 'Published' : 'Draft'}
      </button>
    </td>
    <td className="px-6 py-4">
      <div className="flex items-center gap-2">
        <Link
          href={`/admin/stories/${story.id}/edit`}
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <Edit className="w-4 h-4" />
        </Link>
        <Link
          href={`/stories/${story.slug}`}
          target="_blank"
          className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
        >
          <Eye className="w-4 h-4" />
        </Link>
        <button
          onClick={() => onDelete(story)}
          className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </td>
  </tr>
);

export default function AdminStoriesIndex({ stories = { data: [] }, filters = {} }) {
  const [search, setSearch] = useState(filters.search || '');
  const [category, setCategory] = useState(filters.category || '');
  const [status, setStatus] = useState(filters.status || '');

  // Sample stories for demo
  const sampleStories = stories.data.length > 0 ? stories.data : [
    { id: 1, title: 'The Kind Elephant', slug: 'the-kind-elephant', description: 'A heartwarming story...', category: 'moral', language_code: 'en', age_min: 3, age_max: 7, view_count: 1234, is_published: true },
    { id: 2, title: 'The Magical Garden', slug: 'magical-garden', description: 'Discover a secret garden...', category: 'fairy', language_code: 'en', age_min: 4, age_max: 8, view_count: 987, is_published: true },
    { id: 3, title: 'दयालु हाथी', slug: 'dayalu-haathi', description: 'एक दयालु हाथी की कहानी...', category: 'moral', language_code: 'hi', age_min: 3, age_max: 7, view_count: 567, is_published: true },
    { id: 4, title: 'New Story Draft', slug: 'new-story-draft', description: 'Work in progress...', category: 'bedtime', language_code: 'en', age_min: 2, age_max: 5, view_count: 0, is_published: false },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    router.get('/admin/stories', { search, category, status }, { preserveState: true });
  };

  const handleTogglePublish = async (story) => {
    if (confirm(`${story.is_published ? 'Unpublish' : 'Publish'} "${story.title}"?`)) {
      router.post(`/admin/stories/${story.id}/toggle-publish`);
    }
  };

  const handleDelete = (story) => {
    if (confirm(`Are you sure you want to delete "${story.title}"? This cannot be undone.`)) {
      router.delete(`/admin/stories/${story.id}`);
    }
  };

  return (
    <AdminLayout>
      <Head title="Stories - Admin" />

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Stories</h1>
            <p className="text-gray-500">Manage your story library</p>
          </div>
          <Link href="/admin/stories/create">
            <Button icon={Plus}>Add Story</Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
          <form onSubmit={handleSearch} className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px] relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search stories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
              />
            </div>
            
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:border-lavender-400"
            >
              <option value="">All Categories</option>
              <option value="bedtime">Bedtime</option>
              <option value="moral">Moral</option>
              <option value="fairy">Fairy Tale</option>
              <option value="myth">Myth</option>
              <option value="motivational">Motivational</option>
              <option value="fable">Fable</option>
              <option value="grandma">Grandma's Tales</option>
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:border-lavender-400"
            >
              <option value="">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <Button type="submit" variant="secondary" icon={Filter}>
              Filter
            </Button>
          </form>
        </div>

        {/* Stories Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Story
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Language
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Age Range
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {sampleStories.map(story => (
                  <StoryRow
                    key={story.id}
                    story={story}
                    onTogglePublish={handleTogglePublish}
                    onDelete={handleDelete}
                  />
                ))}
              </tbody>
            </table>
          </div>

          {sampleStories.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No stories found</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

