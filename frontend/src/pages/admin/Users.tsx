import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '../../api/client';
import { SortableTable, type Column } from '../../components/SortableTable';
import { useDebounce } from '../../hooks/useDebounce';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

const userSchema = z.object({
  name: z.string().min(20, "Min 20 characters").max(60, "Max 60 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(8).max(16).regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+={}\[\]:;"'<>,.?/\\|`~]).*$/, "Must contain 1 uppercase and 1 special char"),
  address: z.string().max(400, "Max 400 characters"),
  role: z.enum(['ADMIN', 'NORMAL', 'STORE_OWNER']),
});

type UserFormData = z.infer<typeof userSchema>;

export function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const debouncedFilters = useDebounce(filters, 300);

  const { register, handleSubmit, formState: { errors }, reset } = useForm<UserFormData>({
    resolver: zodResolver(userSchema),
    defaultValues: { role: 'NORMAL' }
  });

  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (debouncedFilters.name) params.append('name', debouncedFilters.name);
      if (debouncedFilters.email) params.append('email', debouncedFilters.email);
      if (debouncedFilters.address) params.append('address', debouncedFilters.address);
      if (debouncedFilters.role) params.append('role', debouncedFilters.role);
      params.append('sortBy', sortBy);
      params.append('order', order);

      const { data } = await apiClient.get(`/admin/users?${params.toString()}`);
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users', error);
    }
  }, [debouncedFilters, sortBy, order]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setOrder(order === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(key);
      setOrder('asc');
    }
  };

  const onSubmit = async (data: UserFormData) => {
    try {
      await apiClient.post('/admin/users', data);
      setIsModalOpen(false);
      reset();
      fetchUsers();
      toast.success("User created successfully!");
    } catch (error: any) {
      console.error("Admin user creation failed:", error);
      if (error.response) {
        const errMsg = error.response.data?.error;
        if (Array.isArray(errMsg)) {
          toast.error(errMsg.map(e => `${e.path.join('.')}: ${e.message}`).join(', '));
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
    { key: 'role', header: 'Role', sortable: true },
    { 
      key: 'actions', 
      header: 'Actions', 
      render: (row) => <Link to={`/admin/users/${row.id}`} className="text-blue-600 hover:underline">View</Link> 
    }
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Users Management</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors">
          Add User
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
        <select 
          value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="border rounded px-3 py-2 text-sm w-full dark:bg-gray-900 dark:border-gray-700 dark:text-white"
        >
          <option value="">All Roles</option>
          <option value="NORMAL">Normal</option>
          <option value="STORE_OWNER">Store Owner</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <SortableTable columns={columns} data={users} sortBy={sortBy} order={order} onSort={handleSort} />

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-900 rounded-xl max-w-md w-full p-6 relative">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:text-gray-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-bold mb-4 dark:text-white">Add New User</h3>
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
                <label className="block text-sm font-medium dark:text-gray-300">Password</label>
                <input type="password" {...register('password')} className="mt-1 w-full border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white" />
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">Address</label>
                <input {...register('address')} className="mt-1 w-full border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white" />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium dark:text-gray-300">Role</label>
                <select {...register('role')} className="mt-1 w-full border rounded px-3 py-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white">
                  <option value="NORMAL">NORMAL</option>
                  <option value="STORE_OWNER">STORE_OWNER</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
                {errors.role && <p className="text-red-500 text-xs mt-1">{errors.role.message}</p>}
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded transition-colors mt-4">
                Create User
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
