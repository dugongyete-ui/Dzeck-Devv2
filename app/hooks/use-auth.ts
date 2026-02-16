import { useState, useEffect } from 'react';

interface AuthUser {
  id: number;
  username: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
}

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  useEffect(() => {
    fetch('/api/auth/user', { credentials: 'same-origin' })
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        const user = data as AuthUser | null;
        setState({
          user,
          isLoading: false,
          isAuthenticated: !!user,
        });
      })
      .catch(() => {
        setState({ user: null, isLoading: false, isAuthenticated: false });
      });
  }, []);

  return state;
}
