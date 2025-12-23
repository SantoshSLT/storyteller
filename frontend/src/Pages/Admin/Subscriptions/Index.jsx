import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, Crown, Calendar, User } from 'lucide-react';
import AdminLayout from '../../../Layouts/AdminLayout';
import Button from '../../../Components/Button';

export default function AdminSubscriptionsIndex({ subscriptions = { data: [] }, filters = {} }) {
  const [search, setSearch] = useState(filters.search || '');
  const [status, setStatus] = useState(filters.status || '');
  const [plan, setPlan] = useState(filters.plan || '');

  const handleSearch = (e) => {
    e.preventDefault();
    router.get('/admin/subscriptions', { search, status, plan }, { preserveState: true });
  };

  const clearFilters = () => {
    setSearch('');
    setStatus('');
    setPlan('');
    router.get('/admin/subscriptions');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-mint-100 text-mint-700';
      case 'trialing':
        return 'bg-blue-100 text-blue-700';
      case 'canceled':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-red-100 text-red-700';
    }
  };

  return (
    <AdminLayout>
      <Head title="Subscriptions - Admin" />
      
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Subscriptions</h1>
          <p className="text-gray-500">Manage user subscriptions</p>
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
                  placeholder="Search by user name or email..."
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
              <option value="active">Active</option>
              <option value="trialing">Trialing</option>
              <option value="canceled">Canceled</option>
            </select>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-xl focus:border-lavender-400 focus:ring-2 focus:ring-lavender-100"
            >
              <option value="">All Plans</option>
              <option value="premium">Premium</option>
            </select>
            <Button type="submit" variant="secondary">Search</Button>
            {(search || status || plan) && (
              <Button type="button" onClick={clearFilters} variant="secondary">
                Clear
              </Button>
            )}
          </form>
        </div>

        {/* Subscriptions Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Plan
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Period
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Days Remaining
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {subscriptions.data.length > 0 ? (
                  subscriptions.data.map(sub => (
                    <tr key={sub.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        {sub.user ? (
                          <div>
                            <p className="font-medium text-gray-900">{sub.user.name}</p>
                            <p className="text-sm text-gray-500">{sub.user.email}</p>
                          </div>
                        ) : (
                          <span className="text-gray-500">Unknown User</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="flex items-center gap-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                          <Crown className="w-3 h-3" />
                          {sub.plan}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(sub.status)}`}>
                          {sub.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {sub.current_period_start && sub.current_period_end ? (
                          <div className="text-sm text-gray-600">
                            <p>{new Date(sub.current_period_start).toLocaleDateString()}</p>
                            <p className="text-gray-400">to</p>
                            <p>{new Date(sub.current_period_end).toLocaleDateString()}</p>
                          </div>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {sub.days_remaining !== null ? (
                          <span className={`text-sm font-medium ${
                            sub.days_remaining < 7 ? 'text-red-600' : 'text-gray-600'
                          }`}>
                            {sub.days_remaining} days
                          </span>
                        ) : (
                          <span className="text-gray-400">N/A</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                      No subscriptions found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {subscriptions.last_page > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-600">
              Showing {subscriptions.from} to {subscriptions.to} of {subscriptions.total} subscriptions
            </p>
            <div className="flex gap-2">
              {subscriptions.links.map((link, index) => (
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
