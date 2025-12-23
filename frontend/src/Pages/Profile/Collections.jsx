import React from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Palette, Trash2, Download, Clock, Crown } from 'lucide-react';
import AppLayout from '../../Layouts/AppLayout';
import Button from '../../Components/Button';

export default function Collections({ drawings }) {
  const { auth } = usePage().props;
  const isPremium = auth?.user?.subscription?.plan === 'premium';
  
  // Get drawings from localStorage for non-logged-in users
  const [localDrawings, setLocalDrawings] = React.useState([]);
  
  React.useEffect(() => {
    // Load local drawings for both logged-in and non-logged-in users
    // (in case logged-in users have some from before they logged in)
    try {
      const stored = JSON.parse(localStorage.getItem('storyteller_drawings') || '[]');
      // Filter out expired drawings
      const now = new Date();
      const validDrawings = stored.filter(d => {
        const expiresAt = new Date(d.expires_at);
        return expiresAt > now;
      });
      
      // Update localStorage with only valid drawings
      if (validDrawings.length !== stored.length) {
        localStorage.setItem('storyteller_drawings', JSON.stringify(validDrawings));
      }
      
      setLocalDrawings(validDrawings.map(d => ({
        id: d.id,
        title: d.title,
        thumbnail: d.image,
        url: d.image,
        template_title: null,
        created_at: new Date(d.created_at).toLocaleString(),
        expires_at: d.expires_at,
        days_remaining: Math.max(0, Math.ceil((new Date(d.expires_at) - now) / (1000 * 60 * 60))), // hours remaining
        is_local: true,
      })));
    } catch (error) {
      console.error('Error loading local drawings:', error);
    }
  }, [auth]);

  const handleDelete = async (drawingId) => {
    if (confirm('Are you sure you want to delete this drawing?')) {
      // Check if it's a local drawing
      if (drawingId.toString().startsWith('local_')) {
        try {
          const stored = JSON.parse(localStorage.getItem('storyteller_drawings') || '[]');
          const filtered = stored.filter(d => d.id !== drawingId);
          localStorage.setItem('storyteller_drawings', JSON.stringify(filtered));
          setLocalDrawings(filtered.map(d => ({
            id: d.id,
            title: d.title,
            thumbnail: d.image,
            url: d.image,
            template_title: null,
            created_at: new Date(d.created_at).toLocaleString(),
            expires_at: d.expires_at,
            days_remaining: Math.max(0, Math.ceil((new Date(d.expires_at) - new Date()) / (1000 * 60 * 60))),
            is_local: true,
          })));
        } catch (error) {
          console.error('Error deleting local drawing:', error);
          alert('Unable to delete drawing. Please try again.');
        }
      } else {
        // Server drawing - delete via API
        router.delete(`/drawings/${drawingId}`, {
          preserveScroll: true,
          onSuccess: () => {
            router.reload();
          },
        });
      }
    }
  };

  const handleDownload = (url, title) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title || 'drawing'}-${Date.now()}.png`;
    link.click();
  };

  return (
    <AppLayout>
      <Head title="My Collections - Story Teller" />

      <div className="px-4 py-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-display font-bold text-gray-800 mb-2">
                My Collections 🎨
              </h1>
              <p className="text-lg text-gray-600">
                {auth?.user 
                  ? `Your saved drawings ${isPremium ? '(saved for 365 days)' : '(saved for 15 days)'}`
                  : 'Your saved drawings (saved in browser for 1 hour)'}
              </p>
            </div>
            <Link
              href="/drawing"
              className="px-6 py-3 bg-gradient-to-r from-lavender-500 to-bubblegum-500 text-white rounded-2xl font-semibold hover:shadow-lg transition-all"
            >
              Create New
            </Link>
          </div>

          {!auth?.user && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 mb-6">
              <p className="text-yellow-800 mb-2">
                💡 <strong>Tip:</strong> Create an account to save your drawings permanently! 
                Premium users can save drawings for 365 days.
              </p>
              <p className="text-yellow-700 text-sm">
                📱 Your drawings are currently saved in your browser for 1 hour. 
                They will be lost if you clear your browser data.
              </p>
            </div>
          )}
        </div>

        {/* Drawings Grid */}
        {((drawings?.data && drawings.data.length > 0) || localDrawings.length > 0) ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {/* Server drawings */}
            {drawings?.data && drawings.data.map((drawing) => (
              <div
                key={drawing.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-float transition-all"
              >
                {/* Thumbnail */}
                <div className="aspect-square bg-gradient-to-br from-lavender-100 to-peach-100 relative overflow-hidden">
                  {drawing.thumbnail || drawing.url ? (
                    <img
                      src={drawing.thumbnail || drawing.url}
                      alt={drawing.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Palette className="w-16 h-16 text-lavender-300" />
                    </div>
                  )}
                  
                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleDownload(drawing.url, drawing.title)}
                      className="p-3 bg-white rounded-xl hover:bg-gray-100 transition-colors"
                      title="Download"
                    >
                      <Download className="w-5 h-5 text-gray-700" />
                    </button>
                    <button
                      onClick={() => handleDelete(drawing.id)}
                      className="p-3 bg-red-500 rounded-xl hover:bg-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5 text-white" />
                    </button>
                  </div>

                  {/* Expiration badge */}
                  {drawing.days_remaining !== null && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-black/70 text-white text-xs rounded-lg">
                      <Clock className="w-3 h-3" />
                      <span>
                        {drawing.days_remaining > 0 
                          ? `${drawing.days_remaining}d left`
                          : 'Expired'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 truncate mb-1">
                    {drawing.title}
                  </h3>
                  {drawing.template_title && (
                    <p className="text-xs text-gray-500 mb-2">
                      Template: {drawing.template_title}
                    </p>
                  )}
                  <p className="text-xs text-gray-400">
                    {drawing.created_at}
                  </p>
                </div>
              </div>
            ))}
            
            {/* Local drawings (from localStorage) */}
            {localDrawings.map((drawing) => (
              <div
                key={drawing.id}
                className="group bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-float transition-all"
              >
                {/* Thumbnail */}
                <div className="aspect-square bg-gradient-to-br from-lavender-100 to-peach-100 relative overflow-hidden">
                  {drawing.thumbnail || drawing.url ? (
                    <img
                      src={drawing.thumbnail || drawing.url}
                      alt={drawing.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Palette className="w-16 h-16 text-lavender-300" />
                    </div>
                  )}
                  
                  {/* Actions overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleDownload(drawing.url, drawing.title)}
                      className="p-3 bg-white rounded-xl hover:bg-gray-100 transition-colors"
                      title="Download"
                    >
                      <Download className="w-5 h-5 text-gray-700" />
                    </button>
                    <button
                      onClick={() => handleDelete(drawing.id)}
                      className="p-3 bg-red-500 rounded-xl hover:bg-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5 text-white" />
                    </button>
                  </div>

                  {/* Expiration badge - show hours for local drawings */}
                  {drawing.is_local && drawing.days_remaining !== null && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-yellow-600/90 text-white text-xs rounded-lg">
                      <Clock className="w-3 h-3" />
                      <span>
                        {drawing.days_remaining > 0 
                          ? `${drawing.days_remaining}h left`
                          : 'Expired'}
                      </span>
                    </div>
                  )}
                  {!drawing.is_local && drawing.days_remaining !== null && (
                    <div className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 bg-black/70 text-white text-xs rounded-lg">
                      <Clock className="w-3 h-3" />
                      <span>
                        {drawing.days_remaining > 0 
                          ? `${drawing.days_remaining}d left`
                          : 'Expired'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 truncate mb-1">
                    {drawing.title}
                    {drawing.is_local && (
                      <span className="ml-2 text-xs text-yellow-600 font-normal">(Local)</span>
                    )}
                  </h3>
                  {drawing.template_title && (
                    <p className="text-xs text-gray-500 mb-2">
                      Template: {drawing.template_title}
                    </p>
                  )}
                  <p className="text-xs text-gray-400">
                    {drawing.created_at}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-6 bg-lavender-100 rounded-full flex items-center justify-center">
              <Palette className="w-12 h-12 text-lavender-300" />
            </div>
            <h3 className="text-xl font-display font-bold text-gray-800 mb-2">
              No drawings yet
            </h3>
            <p className="text-gray-600 mb-6">
              Start creating beautiful drawings and they'll appear here!
            </p>
            <Link
              href="/drawing"
              className="inline-block px-6 py-3 bg-gradient-to-r from-lavender-500 to-bubblegum-500 text-white rounded-2xl font-semibold hover:shadow-lg transition-all"
            >
              Create Your First Drawing
            </Link>
          </div>
        )}

        {/* Pagination */}
        {drawings?.data && drawings.links && drawings.links.length > 3 && (
          <div className="mt-8 flex justify-center gap-2">
            {drawings.links.map((link, index) => (
              <Link
                key={index}
                href={link.url || '#'}
                className={`px-4 py-2 rounded-xl font-semibold transition-all ${
                  link.active
                    ? 'bg-lavender-500 text-white'
                    : link.url
                    ? 'bg-white text-gray-700 hover:bg-lavender-50'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
                dangerouslySetInnerHTML={{ __html: link.label }}
              />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

