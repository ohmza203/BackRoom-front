import { Fragment, useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch, logout } from '../lib/api';
import { Dialog, Menu, Transition } from '@headlessui/react';
import {
  Bars3Icon,
  FolderIcon,
  HomeIcon,
  UsersIcon,
  XMarkIcon,
  Cog6ToothIcon,
  FlagIcon,
  LanguageIcon,
  ArrowLeftOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import { FiHome, FiFile, FiBarChart2, FiUsers, FiFlag, FiClipboard, FiGlobe, FiMenu, FiX, FiSun, FiMoon, FiChevronDown, FiUser, FiShield, FiLogOut } from 'react-icons/fi';
import { useTranslation } from 'react-i18next';
import { setLocale } from '../features/i18n/i18n.provider';

type ProfileData = {
  username: string;
  display_name: string;
  email: string;
  role: 'user' | 'admin';
  avatar_url: string;
};

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(' ');
}

export default function AppLayout() {
  const { t, i18n } = useTranslation(['navigation', 'common', 'admin']);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
    return 'light';
  });

  const location = useLocation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: profile, isLoading, error } = useQuery<ProfileData>({ queryKey: ['profile'], queryFn: () => apiFetch('/users/me') });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const handleLogout = async () => {
    await logout();
    queryClient.clear();
    navigate('/login');
  };

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    setLocale(lng);
  };

  const navLinks = [
    { to: '/', label: t('navigation:applayout.home'), icon: FiHome },
    { to: '/files', label: t('navigation:applayout.files'), icon: FiFile },
    { to: '/insights', label: t('navigation:applayout.insights'), icon: FiBarChart2 },
  ];

  const adminLinks = [
    { to: '/admin/users', label: t('admin:admin.users.title'), icon: FiUsers },
    { to: '/admin/flags', label: t('admin:admin.flags.title', 'Flags'), icon: FiFlag },
    { to: '/admin/translations', label: t('admin:admin.translations.title', 'Translations'), icon: FiClipboard },
    { to: '/admin/audit', label: t('admin:admin.audit.title'), icon: FiShield },
  ];

  const navigation = [
    { name: t('navigation:applayout.home'), href: '/', icon: HomeIcon },
    { name: t('navigation:applayout.files'), href: '/files', icon: FolderIcon },
    { name: t('navigation:applayout.insights'), href: '/insights', icon: Cog6ToothIcon },
  ];

  const adminNavigation = [
    { name: t('nav.admin_users', 'Users'), href: '/admin/users', icon: UsersIcon },
    { name: t('nav.admin_flags', 'Flags'), href: '/admin/flags', icon: FlagIcon },
    { name: t('nav.admin_translations', 'Translations'), href: '/admin/translations', icon: LanguageIcon },
  ];

  const allNavigation = profile?.role === 'admin' ? [...navigation, ...adminNavigation] : navigation;

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen"><div>{t('common:loading', 'Loading...')}</div></div>;
  }

  if (error) {
    // Before rendering the error, try to log out, as the error might be an auth issue
    handleLogout();
    return null; // Or a redirect component
  }

  const ThemeMenu = () => (
    <Menu as="div" className="relative">
      <Menu.Button className="flex items-center p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 focus:ring-indigo-500">
        <span className="sr-only">Open theme menu</span>
        <FiSun className="h-6 w-6 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <FiMoon className="absolute h-6 w-6 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Menu.Button>
      <Transition
        as={Fragment}
        enter="transition ease-out duration-200"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-150"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items className="absolute right-0 mt-2 w-36 origin-top-right bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
          <div className="p-1">
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={() => setTheme('light')}
                  className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                >
                  {t('light', 'Light')}
                </button>
              )}
            </Menu.Item>
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={() => setTheme('dark')}
                  className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                >
                  {t('dark', 'Dark')}
                </button>
              )}
            </Menu.Item>
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={() => setTheme('system')}
                  className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                >
                  {t('system', 'System')}
                </button>
              )}
            </Menu.Item>
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );

  const LanguageMenu = () => (
    <Menu as="div" className="relative">
      <Menu.Button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
        <FiGlobe />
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
        <Menu.Items className="absolute right-0 mt-2 w-36 origin-top-right bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
          <div className="p-1">
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={() => changeLanguage('en')}
                  className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                >
                  {t('english', 'English')}
                </button>
              )}
            </Menu.Item>
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={() => changeLanguage('th')}
                  className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm`}
                >
                  {t('thai', 'Thai')}
                </button>
              )}
            </Menu.Item>
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );

  const ProfileMenu = () => (
    <Menu as="div" className="relative">
      <Menu.Button className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 dark:focus:ring-offset-gray-800 focus:ring-indigo-500">
        <img
          className="w-8 h-8 rounded-full object-cover"
          src={profile?.avatar_url || `https://ui-avatars.com/api/?name=${profile?.display_name || profile?.username}&background=random`}
          alt="User avatar"
        />
        <span className="hidden sm:inline font-medium text-gray-700 dark:text-gray-300">{profile?.display_name || profile?.username}</span>
        <FiChevronDown className="hidden sm:inline text-gray-500 dark:text-gray-400" />
      </Menu.Button>
      <Transition
        as={Fragment}
        enter="transition ease-out duration-200"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-150"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items className="absolute right-0 mt-2 w-48 origin-top-right bg-white dark:bg-gray-800 divide-y divide-gray-100 dark:divide-gray-700 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50">
          <div className="px-1 py-1">
            <div className="px-3 py-2">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{profile?.display_name || profile?.username}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{profile?.email}</p>
            </div>
          </div>
          <div className="p-1">
            {profile?.role === 'admin' && (
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={() => navigate('/admin/users')}
                    className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm text-gray-900 dark:text-white`}
                  >
                    <FiShield className="mr-2" /> {t('admin:admin.title', 'Admin')}
                  </button>
                )}
              </Menu.Item>
            )}
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={() => navigate('/profile')}
                  className={`${active ? 'bg-gray-100 dark:bg-gray-700' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm text-gray-900 dark:text-white`}
                >
                  <FiUser className="mr-2" /> {t('navigation:applayout.profile')}
                </button>
              )}
            </Menu.Item>
          </div>
          <div className="p-1">
            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={handleLogout}
                  className={`${active ? 'bg-red-50 dark:bg-red-900/50' : ''} group flex rounded-md items-center w-full px-2 py-2 text-sm text-red-700 dark:text-red-400`}
                >
                  <FiLogOut className="mr-2" /> {t('navigation:applayout.sign_out')}
                </button>
              )}
            </Menu.Item>
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
            BackRoom
          </h1>
          {(window as any).__APP_CONFIG__?.siteName && (window as any).__APP_CONFIG__.siteName !== 'BackRoom' && (
            <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Site: {(window as any).__APP_CONFIG__.siteName}
            </span>
          )}
        </div>
        <button onClick={() => setSidebarOpen(false)} className="md:hidden p-2" aria-label={t('common:close_sidebar', 'Close sidebar')}>
          <FiX />
        </button>
      </div>
      <nav className="flex-1 p-4 space-y-4">
        <div>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end
              className={({ isActive }) =>
                `flex items-center px-4 py-2 rounded-lg transition-colors ${
                  isActive ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                }`
              }
            >
              <link.icon className="mr-3" />
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
        {profile?.role === 'admin' && (
          <div>
            <h2 className="text-xl font-semibold">{t('admin', 'Admin')}</h2>
            <div className="mt-4 space-y-2">
              {adminLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center px-4 py-2 rounded-lg transition-colors ${
                      isActive ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`
                  }
                >
                  <link.icon className="mr-3" />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>
    </div>
  );

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      {/* Mobile Sidebar */}
      <Transition show={sidebarOpen} as={Fragment}>
        <div className="fixed inset-0 flex z-40 md:hidden">
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black bg-opacity-60" onClick={() => setSidebarOpen(false)} />
          </Transition.Child>
          <Transition.Child
            as={Fragment}
            enter="transition ease-in-out duration-300 transform"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transition ease-in-out duration-300 transform"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white dark:bg-gray-800">
              <SidebarContent />
            </div>
          </Transition.Child>
        </div>
      </Transition>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64">
          <div className="bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 h-full">
            <SidebarContent />
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="flex justify-between items-center p-4 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
          <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2" aria-label={t('common:open_sidebar', 'Open sidebar')}>
            <FiMenu />
          </button>
          <div className="flex-1" />
          <div className="flex items-center space-x-2">
            <LanguageMenu />
            <ThemeMenu />
            <ProfileMenu />
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}