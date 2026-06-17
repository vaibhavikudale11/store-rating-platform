import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../../api/client';
import { SortableTable, type Column } from '../../components/SortableTable';
import { useDebounce } from '../../hooks/useDebounce';
import { StarRating } from '../../components/StarRating';
import { X } from 'lucide-react';
import { toast } from 'sonner';

export function Stores() {
  const [stores, setStores] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [search, setSearch] = useState('');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState<any>(null);
  const [ratingInput, setRatingInput] = useState(0);

  const debouncedSearch = useDebounce(search, 300);

  const fetchStores = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.append('search', debouncedSearch);
      params.append('sortBy', sortBy);
      params.append('order', order);

      const { data } = await apiClient.get(`/stores?${params.toString()}`);
      setStores(data);
    } catch (error) {
      console.error('Failed to fetch stores', error);
      toast.error('Failed to load stores');
    }
  }, [debouncedSearch, sortBy, order]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setOrder('asc');
    }
  };

  const openRatingModal = (store: any) => {
    setSelectedStore(store);
    setRatingInput(store.myRating ? store.myRating.rating : 0);
    setIsModalOpen(true);
  };

  const submitRating = async () => {
    if (ratingInput < 1 || ratingInput > 5) {
      toast.error('Please select a valid rating between 1 and 5');
      return;
    }

    try {
      if (selectedStore.myRating) {
        await apiClient.patch(`/ratings/${selectedStore.myRating.id}`, { rating: ratingInput });
        toast.success('Rating updated successfully');
      } else {
        await apiClient.post('/ratings', { storeId: selectedStore.id, rating: ratingInput });
        toast.success('Rating submitted successfully');
      }
      setIsModalOpen(false);
      fetchStores();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to submit rating');
    }
  };

  const columns: Column<any>[] = [
    { key: 'name', header: 'Store Name', sortable: true },
    { key: 'address', header: 'Address', sortable: true },
    { 
      key: 'averageRating', 
      header: 'Overall Rating', 
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating rating={row.averageRating} readOnly size={16} />
          <span className="text-gray-500 text-xs">({row.averageRating.toFixed(1)} / 5)</span>
        </div>
      )
    },
    { 
      key: 'myRating', 
      header: 'My Rating', 
      render: (row) => row.myRating ? (
        <div className="flex items-center gap-1">
          <span className="font-semibold text-yellow-600">{row.myRating.rating}</span>
          <StarRating rating={row.myRating.rating} readOnly size={16} />
        </div>
      ) : <span className="text-gray-400 italic">Not Rated</span>
    },
    { 
      key: 'actions', 
      header: 'Action', 
      render: (row) => (
        <button 
          onClick={() => openRatingModal(row)}
          className="text-blue-600 hover:text-blue-800 hover:underline font-medium"
        >
          {row.myRating ? 'Edit Rating' : 'Rate'}
        </button>
      )
    }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Store Listings</h2>
      </div>

      <div className="bg-white dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm mb-6">
        <input 
          type="text" placeholder="Search by Name or Address..." 
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="border rounded px-3 py-2 text-sm w-full md:w-1/3 dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      <SortableTable columns={columns} data={stores} sortBy={sortBy} order={order} onSort={handleSort} />

      {isModalOpen && selectedStore && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-sm w-full p-6 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold mb-2 dark:text-white">Rate {selectedStore.name}</h3>
            <p className="text-sm text-gray-500 mb-6">Select a star rating from 1 to 5.</p>
            
            <div className="flex justify-center mb-6">
              <StarRating rating={ratingInput} onRate={setRatingInput} size={32} />
            </div>

            <button onClick={submitRating} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition-colors">
              Submit Rating
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
