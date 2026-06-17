import React, { useEffect, useState } from 'react';
import { apiClient } from '../../api/client';
import { Users, Store, Star } from 'lucide-react';

export function Dashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await apiClient.get('/admin/stats');
        setStats(data);
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="text-gray-500">Loading stats...</div>;
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Dashboard Overview</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center">
          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
            <Users className="w-8 h-8" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Users</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalUsers}</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg">
            <Store className="w-8 h-8" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Stores</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalStores}</h3>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center">
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 rounded-lg">
            <Star className="w-8 h-8" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Ratings</p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalRatings}</h3>
          </div>
        </div>
      </div>
    </div>
  );
}
