import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { apiFetch, setAccessToken } from '../lib/api';

export function useAuth() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: user, isLoading, error } = useQuery({
    queryKey: ['profile'],
    queryFn: () => apiFetch('/users/me'),
    staleTime: Infinity,
    retry: false,
  });

  const login = async (email: string, password: string) => {
    try {
      // Clear any previous profile errors before attempting login
      queryClient.removeQueries({ queryKey: ['profile'] });
      
      const data: { accessToken?: string } = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      
      if (data.accessToken) {
        setAccessToken(data.accessToken);
        // Force refetch user profile after successful login
        await queryClient.invalidateQueries({ queryKey: ['profile'] });
        navigate('/');
      }
      return data;
    } catch (error) {
      // Clear any existing token on login failure
      setAccessToken(null);
      // Don't clear profile query on login error to avoid cascading issues
      throw error;
    }
  };

  const logout = async () => {
    await apiFetch('/auth/logout', { method: 'POST' });
    setAccessToken(null);
    queryClient.clear();
    navigate('/login');
  };

  return { user, login, logout, isLoading, error };
}
