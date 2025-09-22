import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

type User = {
  id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  lastLoginAt: string | null;
};

type UsersResponse = {
  users: User[];
  nextCursor?: number;
};

type UserSummary = {
  totalUsers: number;
  activeToday: number;
  inactive: number;
}

export default function Users() {
  const { t } = useTranslation(['admin', 'common']);
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery(
    ['admin/users'],
    ({ pageParam = 0 }) => apiFetch<UsersResponse>(`/admin/users?cursor=${pageParam}`),
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }
  );
  
  const { data: summary } = useQuery({ queryKey: ['admin/users/summary'], queryFn: () => apiFetch<UserSummary>('/admin/users/summary') });
  const [searchTerm, setSearchTerm] = useState('');

  const allUsers = useMemo(() => data?.pages.flatMap(page => page.users) || [], [data]);

  const filteredUsers = useMemo(() => {
    return allUsers.filter(user =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allUsers, searchTerm]);

  if (status === 'loading') return <p>{t('common:loading', 'Loading...')}</p>;
  if (status === 'error') return <p>{t('common:error_message', 'Error')}: {(error as Error).message}</p>;

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">{t('users.title', 'User Management')}</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('users.total', 'Total Users')}</h2>
          <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{summary?.totalUsers ?? '...'}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('users.active', 'Active Users')}</h2>
          <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{summary?.activeToday ?? '...'}</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow">
          <h2 className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('users.inactive', 'Inactive Users')}</h2>
          <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{summary?.inactive ?? '...'}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        <div className="p-4">
          <input
            type="text"
            placeholder={t('search_users', 'Search users...')}
            className="w-full px-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('username', 'Username')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('email', 'Email')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('role', 'Role')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('users.created_at', 'Created At')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('users.last_login', 'Last Login')}</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">{t('users.status', 'Status')}</th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{user.username}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.role}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{new Date(user.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'N/A'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.lastLoginAt && new Date(user.lastLoginAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.lastLoginAt && new Date(user.lastLoginAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) ? t('users.active_status', 'Active') : t('users.inactive_status', 'Inactive')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {hasNextPage && (
          <div className="p-4 flex justify-center">
            <button
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:bg-indigo-400"
            >
              {isFetchingNextPage ? t('common:loading', 'Loading...') : t('users.load_more', 'Load More')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
