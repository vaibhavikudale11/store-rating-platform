import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../../api/client';
import { SortableTable, type Column } from '../../components/SortableTable';
import { useDebounce } from '../../hooks/useDebounce';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { toast } from 'sonner';

const storeSchema = z.object({
  name: z.string().min(20, "Min 20 characters").max(60, "Max 60 characters"),
  email: z.string().email("Invalid email"),
  address: z.string().max(400, "Max 400 characters"),
  ownerId: z.string().uuid("Invalid Owner ID"),
});

type StoreFormData = z.infer<typeof storeSchema>;

export function Stores() {
  const [stores, setStores] = useState<any[]>([]);
  const [storeOwners, setStoreOwners] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const debouncedFilters = useDebounce(filters, 300);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<StoreFormData>({
    resolver: zodResolver(storeSchema),
  });

  const fetchStores = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (debouncedFilters.name) params.append('name', debouncedFilters.name);
      if (debouncedFilters.email) params.append('email', debouncedFilters.email);
      if (debouncedFilters.address) params.append('address', debouncedFilters.address);
      params.append('sortBy', sortBy);
      params.append('order', order);

      const { data } = await apiClient.get(`/admin/stores?${params.toString()}`);
      setStores(data);
    } catch (error) {
      console.error('Failed to fetch stores', error);
    }
  }, [debouncedFilters, sortBy, order]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  useEffect(() => {
    if (isModalOpen) {
      apiClient.get('/admin/users?role=STORE_OWNER').then(({ data }) => setStoreOwners(data)).catch(console.error);
    }
  }, [isModalOpen]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setOrder('asc');
    }
  };

  const onSubmit = async (data: StoreFormData) => {
    try {
      await apiClient.post('/admin/stores', data);
      setIsModalOpen(false);
      reset();
      fetchStores();
      toast.success("Store created successfully!");
    } catch (error: any) {
      console.error("Admin store creation failed:", error);
      if (error.response) {
        const errMsg = error.response.data?.error;
        if (Array.isArray(errMsg)) {
          toast.error(errMsg.map((e: any) => `${e.path.join('.')}: ${e.message}`).join(', '));
        } else {
          toast.error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg) || "Server error");
        }
      } else {
        toast.error(`Network or unexpected error: ${error.message}`);
      }
    }
  };

  const columns: Column<any>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'address', header: 'Address', sortable: true },
    { key: 'averageRating', header: 'Rating', sortable: true },
    { key: 'ownerName', header: 'Owner', sortable: false },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Stores Management</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors">
          Add Store
        </button>
      </div>

      <div className="bg-white dark:bg-gray-950 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm mb-6 flex flex-col md:flex-row gap-4">
        <input 
          type="text" placeholder="Filter by Name" 
          value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="border rounded px-3 py-2 text-sm w-full dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
        <input 
          type="text" placeholder="Filter by Email" 
          value={filters.email} onChange={(e) => setFilters({ ...filters, email: e.target.value })}
          className="border rounded px-3 py-2 text-sm w-full dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
        <input 
          type="text" placeholder="Filter by Address" 
          value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })}
          className="border rounded px-3 py-2 text-sm w-full dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        />
      </div>

      <SortableTable columns={columns} data={stores} sortBy={sortBy} order={order} onSort={handleSort} />

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold mb-4 dark:text-white">Add New Store</h3>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">Name</label>
                <input {...register('name')} className="mt-1 w-full border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white" />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">Email</label>
                <input type="email" {...register('email')} className="mt-1 w-full border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white" />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">Address</label>
                <input {...register('address')} className="mt-1 w-full border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white" />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">Owner</label>
                <select {...register('ownerId')} className="mt-1 w-full border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white">
                  <option value="">Select an owner...</option>
                  {storeOwners.map(owner => (
                    <option key={owner.id} value={owner.id}>{owner.name} ({owner.email})</option>
                  ))}
                </select>
                {errors.ownerId && <p className="text-red-500 text-xs mt-1">{errors.ownerId.message}</p>}
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition-colors mt-4">
                Create Store
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
