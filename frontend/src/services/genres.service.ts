import { axiosInstance } from './api.service';
import { Genre, CreateGenreDTO, UpdateGenreDTO, Movie } from '../types/movie.types';

export const genresService = {
  getAll: async (): Promise<Genre[]> => {
    const response = await axiosInstance.get('/genre/all');
    return response.data;
  },

  getById: async (id: string): Promise<Genre> => {
    const response = await axiosInstance.get(`/genre/${id}`);
    return response.data;
  },

  create: async (data: CreateGenreDTO): Promise<Genre> => {
    const response = await axiosInstance.post('/genre', data);
    return response.data;
  },

  update: async (id: string, data: UpdateGenreDTO): Promise<Genre> => {
    const response = await axiosInstance.put(`/genre`, {
      ...data,
      id: parseInt(id),
    });
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await axiosInstance.delete(`/genre?id=${id}`);
  },

  getMoviesByGenreId: async (genreId: string): Promise<Movie[]> => {
    const response = await axiosInstance.get(`/genre/GetMoviesByGenre?id=${genreId}`);
    return response.data;
  },
};