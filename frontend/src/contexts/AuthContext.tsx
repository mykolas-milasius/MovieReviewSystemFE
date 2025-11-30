import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthContextType, LoginRequest, RegisterRequest } from '../types/auth.types';
import { authService } from '../services/auth.service';
import { notifications } from '@mantine/notifications';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Patikrinam ar yra token localStorage
    const savedToken = localStorage.getItem('accessToken');
    if (savedToken) {
      setToken(savedToken);
      // TODO: Fetch user info
      // fetchUserInfo(savedToken);
    }
    setIsLoading(false);
  }, []);

  const login = async (credentials: LoginRequest) => {
    try {
      const response = await authService.login(credentials);
      setToken(response.accessToken);
      localStorage.setItem('accessToken', response.accessToken);
      localStorage.setItem('refreshToken', response.refreshToken);
      
      // TODO: Fetch user info after login
      // const userInfo = await authService.getUserInfo();
      // setUser(userInfo);

      notifications.show({
        title: 'Sėkmingai prisijungta',
        message: `Sveiki sugrįžę, ${credentials.userName}!`,
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Klaida',
        message: error.response?.data?.message || 'Nepavyko prisijungti',
        color: 'red',
      });
      throw error;
    }
  };

  const register = async (data: RegisterRequest) => {
    try {
      await authService.register(data);
      notifications.show({
        title: 'Registracija sėkminga',
        message: 'Dabar galite prisijungti',
        color: 'green',
      });
    } catch (error: any) {
      notifications.show({
        title: 'Klaida',
        message: error.response?.data?.message || 'Nepavyko užsiregistruoti',
        color: 'red',
      });
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    notifications.show({
      title: 'Atsijungta',
      message: 'Sėkmingai atsijungėte',
      color: 'blue',
    });
  };

  const value: AuthContextType = {
    user,
    token,
    login,
    register,
    logout,
    isAuthenticated: !!token,
    isLoading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};