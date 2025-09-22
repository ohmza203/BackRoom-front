import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useApiMutation } from '../../hooks/useApiMutation';
import { apiFetch } from '../../lib/api';
import { useTranslation } from 'react-i18next';

export default function ResetPassword() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const resetPasswordMutation = useApiMutation({
    mutationFn: () => apiFetch('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, password }),
    }),
    onSuccess: () => {
      navigate('/login');
    },
    successMessage: 'Password has been reset successfully. You can now log in.',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return;
    }
    resetPasswordMutation.mutate();
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">{t('reset.title', 'Set a new password')}</h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-gray-800 py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="password"  className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('reset.new_password', 'New Password')}
              </label>
              <div className="mt-1">
                <input id="password" name="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="appearance-none block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white" />
              </div>
            </div>

            <div>
              <label htmlFor="confirmPassword"  className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t('reset.confirm_password', 'Confirm New Password')}
              </label>
              <div className="mt-1">
                <input id="confirmPassword" name="confirmPassword" type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="appearance-none block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white" />
              </div>
              {password !== confirmPassword && <p className="mt-2 text-sm text-red-600">{t('reset.password_mismatch', 'Passwords do not match')}</p>}
            </div>

            <div>
              <button type="submit" disabled={resetPasswordMutation.isPending || password !== confirmPassword} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50">
                {resetPasswordMutation.isPending ? t('reset.setting_password', 'Setting password...') : t('reset.set_password', 'Set new password')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
