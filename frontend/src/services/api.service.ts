import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { notifications } from '@mantine/notifications';

const API_BASE_URL = 'http://localhost:5189/api';

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - prideda token
    this.axiosInstance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('accessToken');
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - error handling
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // Jei 401 ir dar nebandėme refresh token
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            // Bandome gauti naują access token
            const response = await axios.post(
              `${API_BASE_URL}/accessToken`,
              {},
              { withCredentials: true }
            );

            const newAccessToken = response.data.accessToken;
            localStorage.setItem('accessToken', newAccessToken);

            // Pakartojame originalų request su nauju token
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
            }
            return this.axiosInstance(originalRequest);
          } catch (refreshError) {
            // Jei refresh nepavyko - logout
            localStorage.removeItem('accessToken');
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        // Error notification
        if (error.response) {
          const message = (error.response.data as any)?.message || 'Įvyko klaida';
          
          if (error.response.status !== 401) {
            notifications.show({
              title: 'Klaida',
              message: message,
              color: 'red',
            });
          }
        } else if (error.request) {
          notifications.show({
            title: 'Tinklo klaida',
            message: 'Nepavyko prisijungti prie serverio',
            color: 'red',
          });
        }

        return Promise.reject(error);
      }
    );
  }

  public getAxiosInstance(): AxiosInstance {
    return this.axiosInstance;
  }
}

export const apiService = new ApiService();
export const axiosInstance = apiService.getAxiosInstance();