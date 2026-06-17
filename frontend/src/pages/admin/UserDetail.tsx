import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { ArrowLeft, Store, Star, Users } from 'lucide-react';
import { StarRating } from '../../components/StarRating';

export function UserDetail() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserDetail = async () => {
      try {
        const { data } = await apiClient.get(`/admin/users/${id}`);
        setUser(data);
        setError(null);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to fetch user details');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchUserDetail();
    }
  }, [id]);

  if (loading) return <div className="p-8">Loading user details...</div>;
  if (error) return <div className="p-8 text-red-500">{error}</div>;
  if (!user) return <div className="p-8">User not found</div>;

  return (
    <div className="max-w-4xl mx-auto mt-4">
      <div className="mb-6">
        <Link to="/admin/users" className="text-gray-500 hover:text-gray-900 dark:hover:text-white flex items-center gap-2 mb-4">
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </Link>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">User Details</h2>
      </div>

      <div className="bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Name</h3>
            <p className="text-lg font-semibold dark:text-white">{user.name}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Email</h3>
            <p className="text-lg font-semibold dark:text-white">{user.email}</p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Role</h3>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-1 ${
              user.role === 'ADMIN' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300' :
              user.role === 'STORE_OWNER' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' :
              'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
            }`}>
              {user.role}
            </span>
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">Address</h3>
            <p className="text-sm dark:text-white mt-1">{user.address}</p>
          </div>
        </div>
      </div>

      {user.role === 'STORE_OWNER' && user.stores && (
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Managed Stores</h3>
          {user.stores.length === 0 ? (
            <div className="bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm text-center text-gray-500">
              This owner does not manage any stores yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {user.stores.map((store: any) => (
                <div key={store.id} className="bg-white dark:bg-gray-950 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h4 className="font-bold text-lg dark:text-white flex items-center gap-2">
                        <Store className="w-5 h-5 text-blue-500" />
                        {store.name}
                      </h4>
                      <p className="text-sm text-gray-500 mt-1">{store.address}</p>
                    </div>
                  </div>
                  
                  <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <StarRating rating={store.averageRating} size={18} readOnly />
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {store.averageRating.toFixed(1)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <Users className="w-4 h-4" />
                      {store.totalRatings} ratings
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
