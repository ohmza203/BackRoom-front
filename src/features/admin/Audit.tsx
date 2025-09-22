import { useInfiniteQuery } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

type AuditLog = {
  id: number;
  user: { username: string } | null;
  action: string;
  details: object | null;
  createdAt: string;
};

type AuditLogResponse = {
  logs: AuditLog[];
  nextCursor?: number;
};

export const Audit = () => {
  const { t } = useTranslation(['admin', 'common']);
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery(
    ['audit-logs'],
    ({ pageParam = 0 }) => apiFetch<AuditLogResponse>(`/admin/audit?cursor=${pageParam}`),
    {
      getNextPageParam: (lastPage) => lastPage.nextCursor,
    }
  );

  const [searchTerm, setSearchTerm] = useState('');

  const allLogs = useMemo(() => data?.pages.flatMap(page => page.logs) || [], [data]);

  const filteredLogs = useMemo(() => {
    return allLogs.filter(log =>
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user?.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allLogs, searchTerm]);

  if (status === 'loading') return <p>{t('common:loading', 'Loading...')}</p>;
  if (status === 'error') return <p>{t('common:error_message', 'Error')}: {(error as Error).message}</p>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">{t('audit.title', 'Audit Log')}</h1>
      <div className="mb-4">
        <input
          type="text"
          placeholder={t('audit.search', 'Search logs...')}
          className="w-full p-2 border rounded"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white rounded">
          <thead>
            <tr className="w-full bg-gray-200 text-gray-600 uppercase text-sm leading-normal">
              <th className="py-3 px-6 text-left">{t('audit.user', 'User')}</th>
              <th className="py-3 px-6 text-left">{t('audit.action', 'Action')}</th>
              <th className="py-3 px-6 text-center">{t('audit.timestamp', 'Timestamp')}</th>
              <th className="py-3 px-6 text-center">{t('audit.details', 'Details')}</th>
            </tr>
          </thead>
          <tbody className="text-gray-600 text-sm font-light">
            {filteredLogs?.map((log, i) => (
              <tr key={i} className="border-b border-gray-200 hover:bg-gray-100">
                <td className="py-3 px-6 text-left whitespace-nowrap">{log.user?.username || 'System'}</td>
                <td className="py-3 px-6 text-left">{log.action}</td>
                <td className="py-3 px-6 text-center">{new Date(log.createdAt).toLocaleString()}</td>
                <td className="py-3 px-6 text-center">
                  {log.details ? (
                    <pre className="text-xs bg-gray-100 p-2 rounded overflow-auto">{JSON.stringify(log.details, null, 2)}</pre>
                  ) : (
                    t('audit.no_details', 'No details')
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasNextPage && (
        <div className="pt-4 flex justify-center">
          <button
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-blue-300"
          >
            {isFetchingNextPage ? t('common:loading', 'Loading...') : t('audit.load_more', 'Load More')}
          </button>
        </div>
      )}
    </div>
  );
};
