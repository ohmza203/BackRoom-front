import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import { useApiMutation } from '../../hooks/useApiMutation';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AvatarUploader from '../../components/AvatarUploader';
import { useTranslation } from 'react-i18next';

type ProfileData = {
  username: string;
  display_name: string;
  email: string;
  avatar_url: string;
  banner_url: string;
};

export default function Profile() {
  const { t } = useTranslation(['profile', 'common']);
  const queryClient = useQueryClient();
  const { data: profile, isLoading, error } = useQuery<ProfileData>({ queryKey: ['user'], queryFn: () => apiFetch('/users/me') });

  const updateProfileMutation = useApiMutation<ProfileData, Error, any>({
    mutationFn: (data) => apiFetch('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
    successMessage: t('update_success', 'Profile updated successfully'),
    errorMessage: t('update_error', 'Failed to update profile'),
  });

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name || '');
      setUsername(profile.username || '');
      setEmail(profile.email || '');
    }
  }, [profile]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate({ displayName: displayName, username });
  };

  if (isLoading) return <div className="flex justify-center items-center h-full"><div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-indigo-500"></div></div>;
  if (error) return <div className="text-red-500 text-center p-4">{t('common:error_message', 'Error')}: {(error as Error).message}</div>;
  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto my-8">
      <div className="relative h-48 md:h-64 w-full rounded-2xl overflow-hidden mb-[-4rem] md:mb-[-6rem] shadow-lg">
        <img src={profile.banner_url || 'https://placehold.co/1200x400/6366f1/white?text=BackRoom'} alt="Banner" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
            <AvatarUploader
              endpoint="/users/me/banner"
              isBanner={true}
              onSuccess={() => queryClient.invalidateQueries({ queryKey: ['user'] })}
              label={t('upload_banner', 'Upload Banner')}
              uploadingLabel={t('uploading', 'Uploading...')}
              successMessage={t('banner_update_success', 'Banner updated successfully')}
              errorMessage={t('banner_update_error', 'Failed to update banner')}
            />
        </div>
      </div>
      
      <div className="relative p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl flex flex-col md:flex-row items-center md:items-start gap-8">
        <div className="mt-[-6rem] md:mt-[-4rem] flex-shrink-0">
          <AvatarUploader
            endpoint="/users/me/avatar"
            currentAvatarUrl={profile.avatar_url}
            onSuccess={() => queryClient.invalidateQueries({ queryKey: ['user'] })}
            label={t('upload_avatar', 'Upload Avatar')}
            uploadingLabel={t('uploading', 'Uploading...')}
            successMessage={t('avatar_update_success', 'Avatar updated successfully')}
            errorMessage={t('avatar_update_error', 'Failed to update avatar')}
            className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white dark:border-gray-800 shadow-lg"
          />
        </div>

        <div className="flex-grow w-full mt-4 md:mt-0">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="display_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {t('profile:display_name', 'Display Name')}
                </label>
                <input
                  type="text"
                  id="display_name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="mt-1 block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent sm:text-sm"
                />
              </div>
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {t('profile:username', 'Username')}
                </label>
                <input
                  type="text"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="mt-1 block w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent sm:text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('profile:email', 'Email')}
              </label>
              <input
                type="email"
                id="email"
                value={email}
                readOnly
                className="mt-1 block w-full px-4 py-2 bg-gray-200 dark:bg-gray-600 border border-gray-300 dark:border-gray-500 rounded-lg shadow-sm focus:outline-none sm:text-sm cursor-not-allowed"
              />
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="w-full sm:w-auto inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 dark:focus:ring-offset-gray-800 focus:ring-indigo-500 disabled:opacity-50 transition-all duration-150"
              >
                {updateProfileMutation.isPending ? t('profile:updating', 'Updating...') : t('profile:update_profile', 'Update Profile')}
              </button>
              <div className="text-sm">
                <p className="text-gray-600 dark:text-gray-400">
                  {t('profile:change_password_prompt', 'Want to change your password?')}
                  <Link to="/change-password" className="font-medium text-indigo-600 hover:text-indigo-500 ml-1">
                    {t('profile:change_password_link', 'Change Password')}
                  </Link>
                </p>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
