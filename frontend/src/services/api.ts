import axios from 'axios';
import { format } from 'date-fns';

const apiClient = axios.create({
  baseURL: 'http://127.0.0.1:8000', // FastAPI backend URL
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface DiaryEntry {
  id: number;
  date: string;
  title: string | null;
  content: string;
  tags: string | null;
  mood_emoji: string | null;
  sentiment: string | null;
  positivity_score: number | null;
}

export interface DiaryFormData {
  date: string;
  title: string | null;
  content: string;
  tags: string | null;
  mood_emoji: string | null;
}

// To-Do Interface - matches backend TodoResponse schema
export interface Todo {
  id: number;
  date: string;
  content: string;
  completed: boolean;
  owner_id: number; // Add owner_id to Todo interface
}

// Diary API functions (existing)
// No changes here for now, but keeping them organized

// To-Do API functions
const todoApi = {
  getTodos: async (): Promise<Todo[]> => {
    const response = await apiClient.get<Todo[]>('/todos/');
    return response.data;
  },
  getTodosByDate: async (date: Date): Promise<Todo[]> => {
    const dateString = format(date, 'yyyy-MM-dd');
    const response = await apiClient.get<Todo[]>(`/todos/by_date/${dateString}`);
    return response.data;
  },
  createTodo: async (date: Date, content: string): Promise<Todo> => {
    const dateString = format(date, 'yyyy-MM-dd');
    const response = await apiClient.post<Todo>('/todos/', { date: dateString, content, completed: false });
    return response.data;
  },
  updateTodo: async (todo: Todo): Promise<Todo> => {
    const response = await apiClient.put<Todo>(`/todos/${todo.id}`, todo);
    return response.data;
  },
  deleteTodo: async (id: number): Promise<void> => {
    await apiClient.delete(`/todos/${id}`);
  },
};

// Merge into a single export object or export individually if preferred
export { apiClient, todoApi };

