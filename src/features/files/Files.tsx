import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiMutation } from '../../hooks/useApiMutation';
import { apiFetch } from '../../lib/api';
import { useTranslation } from 'react-i18next';
import { Fragment, useState, useCallback, useRef } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { 
  FiDownload, 
  FiImage, 
  FiMoreVertical, 
  FiTrash2, 
  FiFileText, 
  FiBookmark, 
  FiUpload,
  FiGrid,
  FiList,
  FiFilter,
  FiFile,
  FiVideo,
  FiMusic,
  FiUser,
  FiSearch,
  FiX,
  FiLayers
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';

type FileItem = {
  id: string;
  key: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  downloadUrl: string;
  coverUrl: string | null;
};

type ViewMode = 'grid' | 'list';
type FilterType = 'all' | 'images' | 'documents' | 'videos' | 'audio' | 'others';

function formatBytes(bytes: number, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return FiImage;
  if (mimeType.startsWith('video/')) return FiVideo;
  if (mimeType.startsWith('audio/')) return FiMusic;
  return FiFile;
}

function getFilterType(mimeType: string): FilterType {
  if (mimeType.startsWith('image/')) return 'images';
  if (mimeType.startsWith('video/')) return 'videos';
  if (mimeType.startsWith('audio/')) return 'audio';
  if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return 'documents';
  return 'others';
}

function FileCard({ file, onDelete, onSetCover, onSetBanner, viewMode, isSettingAvatar, isSettingBanner }: { 
  file: FileItem, 
  onDelete: (id: string) => void, 
  onSetCover: (id: string) => void, 
  onSetBanner: (id: string) => void,
  viewMode: ViewMode,
  isSettingAvatar?: boolean,
  isSettingBanner?: boolean
}) {
  const { t } = useTranslation(['files', 'common']);
  const [isDeleting, setIsDeleting] = useState(false);
  const IconComponent = getFileIcon(file.mimeType);

  const handleDelete = () => {
    setIsDeleting(true);
    onDelete(file.id);
  };

  if (viewMode === 'list') {
    return (
      <div className="flex items-center justify-between p-3 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
        <a 
          href={file.downloadUrl}
          target="_blank"
          rel="noreferrer"
          className="flex items-center space-x-3 flex-1 min-w-0"
          title={t('common:download', 'Click to download')}
        >
          <div className="flex-shrink-0">
            {file.coverUrl ? (
              <div className="relative w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden">
                <img 
                  src={file.coverUrl} 
                  alt={file.name}
                  className="w-10 h-10 object-cover transition-opacity duration-300 opacity-0"
                  loading="lazy"
                  onLoad={(e) => {
                    (e.target as HTMLImageElement).classList.remove('opacity-0');
                    (e.target as HTMLImageElement).classList.add('opacity-100');
                  }}
                />
              </div>
            ) : (
              <div className="w-10 h-10 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded">
                <IconComponent size={20} className="text-gray-500" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {file.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {formatBytes(file.sizeBytes)} • {file.mimeType.split('/')[1].toUpperCase()}
            </p>
          </div>
        </a>
        <div className="flex items-center space-x-2">
          <a
            href={file.downloadUrl}
            target="_blank"
            rel="noreferrer"
            title={t('common:download', 'Download')}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <FiDownload size={16} />
          </a>
          <Menu as="div" className="relative z-20">
            <Menu.Button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
              <FiMoreVertical size={16} />
            </Menu.Button>
            <FileMenuItems 
              file={file} 
              onDelete={handleDelete} 
              onSetCover={onSetCover} 
              onSetBanner={onSetBanner}
              isDeleting={isDeleting}
            />
          </Menu>
        </div>
      </div>
    );
  }

  return (
    <div className="relative group bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
      <a 
        href={file.downloadUrl}
        target="_blank"
        rel="noreferrer"
        className="block"
        title={t('common:download', 'Click to download')}
      >
        <div className="aspect-w-16 aspect-h-12 w-full overflow-hidden bg-gray-50 dark:bg-gray-700 rounded-t-lg">
          {file.coverUrl ? (
            <div className="relative w-full h-32 bg-gray-200 dark:bg-gray-700">
              <img 
                src={file.coverUrl} 
                alt={file.name}
                className="w-full h-32 object-cover transition-opacity duration-300 opacity-0"
                loading="lazy"
                onLoad={(e) => {
                  (e.target as HTMLImageElement).classList.remove('opacity-0');
                  (e.target as HTMLImageElement).classList.add('opacity-100');
                }}
                onError={(e) => {
                  (e.target as HTMLImageElement).classList.add('hidden');
                  const parent = (e.target as HTMLImageElement).parentElement;
                  if (parent) {
                    const fallback = document.createElement('div');
                    fallback.className = 'w-full h-32 flex items-center justify-center bg-gray-100 dark:bg-gray-700';
                    fallback.innerHTML = `<div class="text-gray-400"><svg class="w-8 h-8" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd"></path></svg></div>`;
                    parent.appendChild(fallback);
                  }
                }}
              />
            </div>
          ) : (
            <div className="w-full h-32 flex items-center justify-center">
              <IconComponent size={32} className="text-gray-400" />
            </div>
          )}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-opacity" />
        </div>
        <div className="p-3">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
            {file.name}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatBytes(file.sizeBytes)}
          </p>
        </div>
      </a>
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
        <Menu as="div" className="relative">
          <Menu.Button className="inline-flex w-full justify-center rounded-md bg-black/50 px-2 py-2 text-sm font-medium text-white hover:bg-black/70 focus:outline-none" 
            onClick={(e) => e.preventDefault()}
          >
            <FiMoreVertical className="h-4 w-4" />
          </Menu.Button>
          <FileMenuItems 
            file={file} 
            onDelete={handleDelete} 
            onSetCover={onSetCover} 
            onSetBanner={onSetBanner}
            isDeleting={isDeleting}
            isSettingAvatar={isSettingAvatar}
            isSettingBanner={isSettingBanner}
          />
        </Menu>
      </div>
    </div>
  );
}

function FileMenuItems({ file, onDelete, onSetCover, onSetBanner, isDeleting, isSettingAvatar, isSettingBanner }: {
  file: FileItem,
  onDelete: () => void,
  onSetCover: (id: string) => void,
  onSetBanner: (id: string) => void,
  isDeleting: boolean,
  isSettingAvatar?: boolean,
  isSettingBanner?: boolean
}) {
  const { t } = useTranslation(['files', 'common']);
  
  return (
    <Transition
      as={Fragment}
      enter="transition ease-out duration-100"
      enterFrom="transform opacity-0 scale-95"
      enterTo="transform opacity-100 scale-100"
      leave="transition ease-in duration-75"
      leaveFrom="transform opacity-100 scale-100"
      leaveTo="transform opacity-0 scale-95"
    >
      <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right divide-y divide-gray-100 dark:divide-gray-700 rounded-md bg-white dark:bg-gray-800 shadow-lg ring-1 ring-black/5 focus:outline-none z-50">
        <div className="px-1 py-1">
          <Menu.Item>
            {({ active }) => (
              <a
                href={file.downloadUrl}
                target="_blank"
                rel="noreferrer"
                className={`${
                  active ? 'bg-gray-100 dark:bg-gray-700' : ''
                } group flex w-full items-center rounded-md px-2 py-2 text-sm text-gray-900 dark:text-white`}
              >
                <FiDownload className="mr-2 h-4 w-4" />
                {t('common:download', 'Download')}
              </a>
            )}
          </Menu.Item>
          {file.mimeType.startsWith('image/') && (
            <>
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => onSetCover(file.id)}
                    disabled={isSettingAvatar}
                    className={`${
                      active ? 'bg-gray-100 dark:bg-gray-700' : ''
                    } group flex w-full items-center rounded-md px-2 py-2 text-sm text-gray-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <FiUser className="mr-2 h-4 w-4" />
                    {isSettingAvatar ? t('files:setting_avatar', 'Setting as profile picture...') : t('files:set_as_avatar', 'Set as Profile Picture')}
                  </button>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => onSetBanner(file.id)}
                    disabled={isSettingBanner}
                    className={`${
                      active ? 'bg-gray-100 dark:bg-gray-700' : ''
                    } group flex w-full items-center rounded-md px-2 py-2 text-sm text-gray-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <FiLayers className="mr-2 h-4 w-4" />
                    {isSettingBanner ? t('files:setting_banner', 'Setting as profile banner...') : t('files:set_as_banner', 'Set as Profile Banner')}
                  </button>
                )}
              </Menu.Item>
            </>
          )}
        </div>
        <div className="px-1 py-1">
          <Menu.Item>
            {({ active }) => (
              <button
                onClick={onDelete}
                disabled={isDeleting}
                className={`${
                  active ? 'bg-red-50 dark:bg-red-900/50' : ''
                } group flex w-full items-center rounded-md px-2 py-2 text-sm text-red-700 dark:text-red-400 disabled:opacity-50`}
              >
                <FiTrash2 className="mr-2 h-4 w-4" />
                {isDeleting ? t('common:deleting', 'Deleting...') : t('common:delete', 'Delete')}
              </button>
            )}
          </Menu.Item>
        </div>
      </Menu.Items>
    </Transition>
  );
}

function DropZone({ onFileUpload, isUploading }: { 
  onFileUpload: (files: File[]) => void, 
  isUploading: boolean 
}) {
  const { t } = useTranslation(['files', 'common']);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      onFileUpload(files);
    }
  }, [onFileUpload]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      onFileUpload(files);
    }
  }, [onFileUpload]);

  return (
    <div
      className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
        isDragOver
          ? 'border-blue-400 bg-blue-50 dark:bg-blue-900/20'
          : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
      } ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        className="hidden"
        aria-label={t('files:select_files', 'Select files to upload')}
      />
      
      <div className="text-center">
        <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
        <div className="mt-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {isUploading 
              ? t('files:uploading', 'Uploading files...')
              : t('files:drop_files', 'Drop files here or')
            }
          </p>
          {!isUploading && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-2 text-sm font-medium text-blue-600 hover:text-blue-500 dark:text-blue-400"
            >
              {t('files:browse', 'browse to upload')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Files() {
  const { t } = useTranslation(['files', 'common']);
  const { data: files, isLoading, error } = useQuery<FileItem[], Error>({ 
    queryKey: ['files'], 
    queryFn: () => apiFetch('/files') 
  });
  const queryClient = useQueryClient();

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const uploadMutation = useApiMutation<any, Error, FormData>({
    mutationFn: (formData) => apiFetch('/files/uploadDirect', { 
      method: 'POST', 
      body: formData,
      headers: {} // Let browser set Content-Type for FormData
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
      setIsUploading(false);
    },
    onError: () => {
      setIsUploading(false);
    },
    successMessage: t('files:upload_success', 'File uploaded successfully'),
    errorMessage: t('files:upload_error', 'Failed to upload file'),
  });

  const deleteMutation = useApiMutation<void, Error, { id: string }>({
    mutationFn: ({ id }) => apiFetch(`/files/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['files'] }),
    successMessage: t('files:delete_success', 'File deleted successfully'),
    errorMessage: t('files:delete_error', 'Failed to delete file'),
  });

  const setCoverMutation = useApiMutation<void, Error, { file: FileItem }>({
    mutationFn: async ({ file }) => {
      return apiFetch(`/files/${file.id}/set-avatar`, { 
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    successMessage: t('files:avatar_set_success', 'Profile picture set successfully'),
    errorMessage: t('files:avatar_set_error', 'Failed to set profile picture'),
  });

  const setBannerMutation = useApiMutation<void, Error, { file: FileItem }>({
    mutationFn: async ({ file }) => {
      return apiFetch(`/files/${file.id}/set-banner`, { 
        method: 'POST'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['files'] });
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    successMessage: t('files:banner_set_success', 'Profile banner set successfully'),
    errorMessage: t('files:banner_set_error', 'Failed to set profile banner'),
  });

  const handleFileUpload = useCallback((uploadFiles: File[]) => {
    setIsUploading(true);
    
    uploadFiles.forEach((file) => {
      const formData = new FormData();
      formData.append('file', file);
      uploadMutation.mutate(formData);
    });
  }, [uploadMutation]);

  const filteredFiles = files?.filter((file) => {
    // Filter by type
    if (filterType !== 'all' && getFilterType(file.mimeType) !== filterType) {
      return false;
    }
    
    // Filter by search query
    if (searchQuery && !file.name.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    
    return true;
  }) || [];

  const filterOptions: { value: FilterType; label: string; icon: any }[] = [
    { value: 'all', label: t('files:all_files', 'All Files'), icon: FiFile },
    { value: 'images', label: t('files:images', 'Images'), icon: FiImage },
    { value: 'documents', label: t('files:documents', 'Documents'), icon: FiFileText },
    { value: 'videos', label: t('files:videos', 'Videos'), icon: FiVideo },
    { value: 'audio', label: t('files:audio', 'Audio'), icon: FiMusic },
    { value: 'others', label: t('files:others', 'Others'), icon: FiFile },
  ];

  if (isLoading) return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/3"></div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse">
            <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-t-lg"></div>
            <div className="p-3">
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
  
  if (error) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-red-600 dark:text-red-400">
        {t('common:error_message', 'Error')}: {error.message}
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto overflow-visible">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {t('files:title', 'Files')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {t('files:subtitle', 'Manage your uploaded files')}
        </p>
      </div>

      {/* Upload Zone */}
      <div className="mb-6">
        <DropZone onFileUpload={handleFileUpload} isUploading={isUploading} />
      </div>

      {/* Controls */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          {/* Search */}
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder={t('files:search_placeholder', 'Search files...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                title={t('files:clear_search', 'Clear search')}
                aria-label={t('files:clear_search', 'Clear search')}
              >
                <FiX size={16} />
              </button>
            )}
          </div>

          {/* Filter */}
          <Menu as="div" className="relative">
            <Menu.Button className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
              <FiFilter className="mr-2" size={16} />
              {filterOptions.find(opt => opt.value === filterType)?.label}
            </Menu.Button>
            <Transition
              as={Fragment}
              enter="transition ease-out duration-100"
              enterFrom="transform opacity-0 scale-95"
              enterTo="transform opacity-100 scale-100"
              leave="transition ease-in duration-75"
              leaveFrom="transform opacity-100 scale-100"
              leaveTo="transform opacity-0 scale-95"
            >
              <Menu.Items className="absolute left-0 mt-2 w-48 origin-top-left rounded-md bg-white dark:bg-gray-800 shadow-lg ring-1 ring-black/5 focus:outline-none z-10">
                <div className="py-1">
                  {filterOptions.map((option) => (
                    <Menu.Item key={option.value}>
                      {({ active }) => (
                        <button
                          onClick={() => setFilterType(option.value)}
                          className={`${
                            active ? 'bg-gray-100 dark:bg-gray-700' : ''
                          } ${
                            filterType === option.value ? 'bg-blue-50 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400' : 'text-gray-900 dark:text-white'
                          } group flex w-full items-center px-4 py-2 text-sm`}
                        >
                          <option.icon className="mr-2" size={16} />
                          {option.label}
                        </button>
                      )}
                    </Menu.Item>
                  ))}
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 ${
              viewMode === 'grid'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
            title={t('files:grid_view', 'Grid view')}
            aria-label={t('files:grid_view', 'Grid view')}
          >
            <FiGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 ${
              viewMode === 'list'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
            title={t('files:list_view', 'List view')}
            aria-label={t('files:list_view', 'List view')}
          >
            <FiList size={16} />
          </button>
        </div>
      </div>

      {/* Files Count */}
      <div className="mb-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {filteredFiles.length} {filteredFiles.length === 1 ? t('files:file', 'file') : t('files:files', 'files')}
          {searchQuery && ` matching "${searchQuery}"`}
        </p>
      </div>

      {/* Files Grid/List */}
      {filteredFiles.length === 0 ? (
        <div className="text-center py-12">
          <FiFile className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-500 dark:text-gray-400">
            {searchQuery || filterType !== 'all' 
              ? t('files:no_files_found', 'No files found matching your criteria')
              : t('files:no_files', 'No files uploaded yet')
            }
          </p>
          {(searchQuery || filterType !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterType('all');
              }}
              className="mt-2 text-blue-600 hover:text-blue-500 dark:text-blue-400 text-sm"
            >
              {t('files:clear_filters', 'Clear filters')}
            </button>
          )}
        </div>
      ) : (
        <div className={
          viewMode === 'grid'
            ? 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 overflow-visible'
            : 'space-y-2 overflow-visible'
        }>
          {filteredFiles.map((file) => (
            <FileCard 
              key={file.id} 
              file={file} 
              viewMode={viewMode}
              onDelete={(id) => deleteMutation.mutate({ id })} 
              onSetCover={(id) => setCoverMutation.mutate({ file })} 
              onSetBanner={(id) => setBannerMutation.mutate({ file })} 
              isSettingAvatar={setCoverMutation.isPending}
              isSettingBanner={setBannerMutation.isPending}
            />
          ))}
        </div>
      )}
    </div>
  );
}
