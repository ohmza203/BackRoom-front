import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

type Flag = {
  id: number;
  name: string;
  description: string | null;
  is_enabled: boolean;
};

export default function Flags() {
  const { t } = useTranslation('admin');
  const queryClient = useQueryClient();
  const { data: flags, isLoading } = useQuery<Flag[]>({ queryKey: ['flags'], queryFn: () => apiFetch('/admin/flags') });

  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const toggleMutation = useApiMutation({
    mutationFn: (flag: Flag) => apiFetch(`/admin/flags/${flag.name}`, { method: 'PATCH', body: JSON.stringify({ is_enabled: !flag.is_enabled }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['flags'] }),
  });

  const addMutation = useApiMutation({
    mutationFn: () => apiFetch('/admin/flags', { method: 'POST', body: JSON.stringify({ name: newName, description: newDescription }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flags'] });
      setNewName('');
      setNewDescription('');
    },
    successMessage: "Flag added",
  });

  const handleAdd = () => {
    if (newName) {
      addMutation.mutate();
    }
  };

  const filteredFlags = useMemo(() => {
    return flags?.filter(flag => flag.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [flags, searchTerm]);

  if (isLoading) return <div>{t('common:loading', 'Loading...')}</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">{t('flags.title', 'Feature Flags')}</h1>
      <div className="mb-4">
        <input
          type="text"
          placeholder={t('flags.search_flags', 'Search flags...')}
          className="w-full p-2 border rounded"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-4 gap-2 mb-4 p-2 bg-gray-100 rounded">
        <input value={newName} onChange={e => setNewName(e.target.value)} placeholder={t('flags.new_name', 'New flag name')} className="p-2 border rounded col-span-2" />
        <input value={newDescription} onChange={e => setNewDescription(e.target.value)} placeholder={t('flags.new_description', 'Description (optional)')} className="p-2 border rounded" />
        <button onClick={handleAdd} className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600">{t('flags.add_flag', 'Add Flag')}</button>
      </div>
      <div className="grid grid-cols-4 gap-2 font-bold p-2 bg-gray-200 rounded">
        <div>{t('flags.name', 'Name')}</div>
        <div className="col-span-2">{t('flags.description', 'Description')}</div>
        <div>{t('flags.enabled', 'Enabled')}</div>
      </div>
      {filteredFlags?.map(flag => (
        <div key={flag.id} className="grid grid-cols-4 gap-2 p-2 border-b items-center">
          <div className="font-mono">{flag.name}</div>
          <div className="col-span-2 text-sm text-gray-600">{flag.description}</div>
          <div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={flag.is_enabled}
                onChange={() => toggleMutation.mutate(flag)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}
