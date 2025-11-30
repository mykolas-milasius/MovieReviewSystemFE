import { axiosInstance } from './api.service';
import { Review, CreateReviewDTO, UpdateReviewDTO } from '../types/movie.types';

export const reviewsService = {
  getAll: async (): Promise<Review[]> => {
    const response = await axiosInstance.get('/review/all');
    return response.data;
  },

  getById: async (id: string): Promise<Review> => {
    const response = await axiosInstance.get(`/review/${id}`);
    return response.data;
  },

  getByMovieId: async (movieId: string): Promise<Review[]> => {
    const response = await axiosInstance.get(`/movies/${movieId}/reviews`);
    return response.data;
  },

  create: async (data: CreateReviewDTO): Promise<Review> => {
    const response = await axiosInstance.post('/review', data);
    return response.data;
  },

  update: async (id: string, data: UpdateReviewDTO): Promise<Review> => {
    const response = await axiosInstance.put(`/review`, {
      ...data,
      id: parseInt(id),
    });
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/review?id=${id}`);
  },
};