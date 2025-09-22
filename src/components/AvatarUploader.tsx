import { useRef } from 'react';
import { useApiMutation } from '../hooks/useApiMutation';
import { apiFetch } from '../lib/api';
import { FiUpload } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';

type Props = {
  endpoint: string;
  currentAvatarUrl?: string;
  onSuccess: () => void;
  isBanner?: boolean;
  label?: string;
  uploadingLabel?: string;
  successMessage?: string;
  errorMessage?: string;
  className?: string;
};

const AvatarUploader = ({
  endpoint,
  currentAvatarUrl,
  onSuccess,
  isBanner = false,
  label,
  uploadingLabel,
  successMessage,
  errorMessage,
  className,
}: Props) => {
  const { t } = useTranslation('common');
  const inputRef = useRef<HTMLInputElement>(null);

  const mutation = useApiMutation<unknown, Error, File>({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      return apiFetch(endpoint, { method: 'POST', body: formData });
    },
    onSuccess: () => {
      onSuccess();
    },
    successMessage: successMessage || t('upload_success', 'Upload successful'),
    errorMessage: errorMessage || t('upload_error', 'Upload failed'),
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      mutation.mutate(file);
    }
  };

  const handleUploadClick = () => {
    inputRef.current?.click();
  };

  if (isBanner) {
    return (
      <div>
        <input
          type="file"
          ref={inputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          aria-label={label || 'Upload banner'}
        />
        <button
          onClick={handleUploadClick}
          disabled={mutation.isPending}
          className="bg-black bg-opacity-50 text-white px-4 py-2 rounded-lg hover:bg-opacity-70 transition-all"
        >
          {mutation.isPending
            ? uploadingLabel || t('uploading', 'Uploading...')
            : label || t('change_banner', 'Change Banner')}
        </button>
      </div>
    );
  }

  return (
    <div className={`relative group w-32 h-32 ${className}`}>
      <img
        src={
          currentAvatarUrl ||
          `https://ui-avatars.com/api/?name=?&background=random`
        }
        alt="Avatar"
        className="w-full h-full rounded-full object-cover transition-opacity duration-300 group-hover:opacity-50"
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100">
        <input
          type="file"
          ref={inputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
          aria-label={label || 'Upload avatar'}
        />
        <button
          onClick={handleUploadClick}
          disabled={mutation.isPending}
          className="text-white text-center"
        >
          {mutation.isPending ? (
            <div className="w-8 h-8 border-4 border-t-white border-gray-200/50 rounded-full animate-spin"></div>
          ) : (
            <div className="flex flex-col items-center">
              <FiUpload size={24} />
              <span className="text-sm mt-1">
                {label || t('upload', 'Upload')}
              </span>
            </div>
          )}
        </button>
      </div>
    </div>
  );
};

export default AvatarUploader;
