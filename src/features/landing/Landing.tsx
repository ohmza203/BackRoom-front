import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../../lib/api';
import { motion } from 'framer-motion';
import { FiFile, FiChevronRight, FiGrid } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';

type ProfileData = {
  username: string;
  email: string;
  display_name: string;
};

type FileData = {
  id: string;
  name: string;
  createdAt: string;
}[];

function AuthenticatedDashboard() {
  const { t } = useTranslation(['layout', 'common', 'files']);
  const { data: profile } = useQuery<ProfileData>({
    queryKey: ['profile'],
    queryFn: () => apiFetch('/users/me'),
    staleTime: Infinity,
  });
  const { data: files, isLoading } = useQuery<FileData>({
    queryKey: ['files-all-list'],
    queryFn: () => apiFetch('/files?limit=1000&sort_by=createdAt&sort_order=desc'),
  });

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  const listItemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 },
  };

  return (
    <motion.div
      className="p-4 sm:p-6 md:p-8"
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
    >
      <motion.h1 variants={cardVariants} className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white mb-2">
        {t('dashboard.welcome', { name: profile?.display_name || profile?.email, defaultValue: `Welcome, ${profile?.username || profile?.email}!` })}
      </motion.h1>
      <motion.p variants={cardVariants} className="text-gray-500 dark:text-gray-400 mb-8 sm:mb-12">{t('dashboard.all_files_subtitle', 'Here is a complete list of all your files.')}</motion.p>

      <motion.div
        variants={cardVariants}
        className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300">{t('dashboard.all_files_title', 'All Files')}</h2>
          <Link to="/files" className="text-sm font-medium text-indigo-600 hover:underline">
            {t('dashboard.manage_files', 'Manage Files')}
          </Link>
        </div>
        {isLoading ? (
           <div className="text-center py-8 text-gray-500">{t('common:loading')}</div>
        ) : files && files.length > 0 ? (
          <motion.ul 
            className="space-y-2"
            variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
          >
            {files.map((file) => (
              <motion.li 
                key={file.id} 
                variants={listItemVariants}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center truncate">
                  <FiFile className="mr-3 text-gray-400 shrink-0" />
                  <span className="font-medium text-gray-800 truncate">{file.name}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm text-gray-500 whitespace-nowrap ml-4">
                    {new Date(file.createdAt).toLocaleDateString()}
                  </span>
                  <FiChevronRight className="text-gray-400" />
                </div>
              </motion.li>
            ))}
          </motion.ul>
        ) : (
          <div className="text-center py-8">
            <FiFile size={40} className="mx-auto text-gray-300 mb-2" />
            <p className="text-gray-500 font-medium">{t('dashboard.no_files', 'No files uploaded yet.')}</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function GuestLandingPage() {
  const { t } = useTranslation('landing');
  return (
    <div className="text-center flex flex-col items-center justify-center min-h-[calc(100vh-200px)] bg-gray-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, type: 'spring', stiffness: 100 }}
      >
        <FiGrid size={56} className="mx-auto text-indigo-600 mb-4" />
        <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 text-gray-800">
          {t('title', 'Welcome to BackRoom')}
        </h1>
        <p className="text-base sm:text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
          {t('subtitle', 'Your all-in-one platform for secure file management and admin controls. Simple, powerful, and intuitive.')}
        </p>
      </motion.div>
      <motion.div
        className="flex flex-col sm:flex-row items-center gap-4"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.3, type: 'spring', stiffness: 100 }}
      >
        <Link to="/login" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-indigo-700 transition-transform hover:scale-105 shadow-lg">
          {t('landing.login', 'Sign In')}
        </Link>
        <Link to="/register" className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-gray-900 px-8 py-3 rounded-lg font-semibold text-lg hover:bg-gray-200 transition-transform hover:scale-105 shadow-lg border border-gray-200">
          {t('landing.register', 'Sign Up')}
        </Link>
      </motion.div>
    </div>
  );
}

export default function Landing() {
  const { data: profile, isLoading } = useQuery(['profile'], () => apiFetch('/users/me'), {
    retry: false, // Don't retry on error, just assume not logged in
    staleTime: Infinity,
  });

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen w-screen">Loading...</div>;
  }

  return profile ? <AuthenticatedDashboard /> : <GuestLandingPage />;
}
