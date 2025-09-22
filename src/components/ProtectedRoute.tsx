import { Navigate } from 'react-router-dom';
import { getAccessToken, ensureAccessToken } from '../lib/api';
import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api';

type ProfileData = {
  username: string;
  email: string;
  role: 'admin' | 'user';
};

type Props = {
  children: JSX.Element;
  role?: 'admin' | 'user';
};

export default function ProtectedRoute({ children, role }: Props) {
  const [authReady, setAuthReady] = useState(!!getAccessToken());
  const [isAllowed, setIsAllowed] = useState(!!getAccessToken());

  const { data: profile, isLoading: profileLoading } = useQuery<ProfileData>(
    ['profile'], 
    () => apiFetch('/users/me'), 
    {
      enabled: isAllowed, // Only fetch profile if the user is authenticated
      staleTime: Infinity,
      retry: false,
    }
  );

  useEffect(() => {
    if (!getAccessToken()) {
      ensureAccessToken().then(ok => {
        setIsAllowed(ok);
        setAuthReady(true);
      });
    } else {
      setAuthReady(true);
    }
  }, []);

  if (!authReady || (isAllowed && profileLoading)) {
    return <div className="p-8 text-center text-gray-500">กำลังตรวจสอบสิทธิ์…</div>;
  }

  if (!isAllowed) {
    return <Navigate to="/login" replace />;
  }

  if (role && profile?.role !== role) {
    // User is logged in but doesn't have the required role
    return <Navigate to="/" replace />;
  }

  return children;
}
