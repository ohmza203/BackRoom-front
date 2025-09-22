import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import { useState } from 'react';
import { useApiMutation } from '../../hooks/useApiMutation';
import { useTranslation } from 'react-i18next';

type Translation = {
  id: number;
  key: string;
  en: string;
  th: string;
  namespace: string;
};

export default function Translations() {
  const { t } = useTranslation('admin');
  const queryClient = useQueryClient();
  const { data: translations, isLoading } = useQuery<Translation[]>({ queryKey: ['translations'], queryFn: () => apiFetch('/i18n/all') });

  const [editing, setEditing] = useState<Record<string, Translation>>({});
  const [newKey, setNewKey] = useState('');
  const [newEn, setNewEn] = useState('');
  const [newTh, setNewTh] = useState('');
  const [newNamespace, setNewNamespace] = useState('');

  const updateMutation = useApiMutation({
    mutationFn: (translation: Translation) => apiFetch(`/i18n/${translation.id}`, { method: 'PUT', body: JSON.stringify(translation) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['translations'] }),
    successMessage: "Translation updated",
  });

  const addMutation = useApiMutation({
    mutationFn: (translation: Omit<Translation, 'id'>) => apiFetch('/i18n', { method: 'POST', body: JSON.stringify(translation) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['translations'] });
      setNewKey('');
      setNewEn('');
      setNewTh('');
      setNewNamespace('');
    },
    successMessage: "Translation added",
  });

  const handleEdit = (t: Translation) => {
    setEditing(prev => ({ ...prev, [t.id]: t }));
  };

  const handleSave = (id: number) => {
    if (editing[id]) {
      updateMutation.mutate(editing[id]);
      setEditing(prev => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
  };

  const handleChange = (id: number, field: keyof Translation, value: string) => {
    setEditing(prev => ({
      ...prev,
      [id]: { ...prev[id], [field]: value }
    }));
  };

  const handleAdd = () => {
    addMutation.mutate({ key: newKey, en: newEn, th: newTh, namespace: newNamespace });
  };

  if (isLoading) return <div>{t('common:loading', 'Loading...')}</div>;

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4 text-gray-800 dark:text-white">{t('translations.title', 'Translations')}</h1>
      <div className="grid grid-cols-5 gap-2 mb-4 p-2 bg-gray-100 dark:bg-gray-700 rounded">
        <input value={newKey} onChange={e => setNewKey(e.target.value)} placeholder={t('translations.new_key', 'New Key')} className="p-2 border rounded" aria-label="New key" />
        <input value={newNamespace} onChange={e => setNewNamespace(e.target.value)} placeholder={t('translations.new_namespace', 'New Namespace')} className="p-2 border rounded" aria-label="New namespace" />
        <input value={newEn} onChange={e => setNewEn(e.target.value)} placeholder={t('translations.new_en', 'New English')} className="p-2 border rounded" aria-label="New English translation" />
        <input value={newTh} onChange={e => setNewTh(e.target.value)} placeholder={t('translations.new_th', 'New Thai')} className="p-2 border rounded" aria-label="New Thai translation" />
        <button onClick={handleAdd} className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600">{t('translations.add', 'Add')}</button>
      </div>
      <div className="grid grid-cols-5 gap-2 font-bold p-2 bg-gray-200 rounded">
        <div>{t('key', 'Key')}</div>
        <div>{t('namespace', 'Namespace')}</div>
        <div>{t('english', 'English')}</div>
        <div>{t('thai', 'Thai')}</div>
        <div>{t('actions', 'Actions')}</div>
      </div>
      {translations?.map(trans => (
        <div key={trans.id} className="grid grid-cols-5 gap-2 p-2 border-b items-center">
          {editing[trans.id] ? (
            <>
              <input value={editing[trans.id].key} onChange={e => handleChange(trans.id, 'key', e.target.value)} className="p-1 border rounded" aria-label={`Edit key for ${trans.key}`} />
              <input value={editing[trans.id].namespace} onChange={e => handleChange(trans.id, 'namespace', e.target.value)} className="p-1 border rounded" aria-label={`Edit namespace for ${trans.key}`} />
              <input value={editing[trans.id].en} onChange={e => handleChange(trans.id, 'en', e.target.value)} className="p-1 border rounded" aria-label={`Edit English translation for ${trans.key}`} />
              <input value={editing[trans.id].th} onChange={e => handleChange(trans.id, 'th', e.target.value)} className="p-1 border rounded" aria-label={`Edit Thai translation for ${trans.key}`} />
              <button onClick={() => handleSave(trans.id)} className="p-1 bg-green-500 text-white rounded">{t('save', 'Save')}</button>
            </>
          ) : (
            <>
              <div>{trans.key}</div>
              <div>{trans.namespace}</div>
              <div>{trans.en}</div>
              <div>{trans.th}</div>
              <button onClick={() => handleEdit(trans)} className="p-1 bg-gray-200 rounded">{t('edit', 'Edit')}</button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
