import React, { useEffect, useState } from 'react';
import { apiClient } from '../../api/client';
import { SortableTable, type Column } from '../../components/SortableTable';
import { StarRating } from '../../components/StarRating';
import { toast } from 'sonner';

export function Dashboard() {
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('submittedAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await apiClient.get('/owner/dashboard');
        setDashboardData(data);
      } catch (error: any) {
        if (error.response?.status !== 404) {
          toast.error('Failed to load dashboard data');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setOrder('asc');
    }
  };

  if (loading) return <div className="text-gray-500">Loading dashboard...</div>;

  if (!dashboardData) return (
    <div className="bg-yellow-50 dark:bg-yellow-900/20 p-6 rounded-xl border border-yellow-200 dark:border-yellow-800 text-center">
      <h3 className="text-lg font-bold text-yellow-800 dark:text-yellow-500 mb-2">No Store Found</h3>
      <p className="text-yellow-700 dark:text-yellow-600">You haven't been assigned a store yet. Please contact the administrator.</p>
    </div>
  );

  const sortedRaters = [...(dashboardData.raters || [])].sort((a: any, b: any) => {
    if (a[sortBy] < b[sortBy]) return order === 'asc' ? -1 : 1;
    if (a[sortBy] > b[sortBy]) return order === 'asc' ? 1 : -1;
    return 0;
  });

  const columns: Column<any>[] = [
    { key: 'userName', header: 'Name', sortable: true },
    { key: 'userEmail', header: 'Email', sortable: true },
    { 
      key: 'rating', 
      header: 'Rating', 
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-semibold text-yellow-600">{row.rating}</span>
          <StarRating rating={row.rating} readOnly size={16} />
        </div>
      )
    },
    { 
      key: 'submittedAt', 
      header: 'Date', 
      sortable: true,
      render: (row) => new Date(row.submittedAt).toLocaleDateString()
    },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Store Dashboard</h2>
      
      <div className="bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm mb-8 flex flex-col md:flex-row items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">{dashboardData.storeName}</h3>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{dashboardData.storeAddress}</p>
        </div>
        <div className="mt-4 md:mt-0 text-right flex flex-col items-end">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-3xl font-bold text-gray-900 dark:text-white">{dashboardData.averageRating.toFixed(1)}</span>
            <StarRating rating={dashboardData.averageRating} readOnly size={28} />
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Average from {dashboardData.totalRatings} rating{dashboardData.totalRatings !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Recent Ratings</h3>
      <SortableTable columns={columns} data={sortedRaters} sortBy={sortBy} order={order} onSort={handleSort} />
    </div>
  );
}
