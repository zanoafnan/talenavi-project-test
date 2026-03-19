import axios from 'axios';

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    }
});

export interface Todo {
    id: number;
    title: string;
    assignee: string | null;
    due_date: string;
    time_tracked: number;
    status: string;
    priority: string;
    type: string | null;
    estimated_sp: number | null;
    actual_sp: number | null;
}

export const getTodos = async (params: any = {}) => {
    const res = await api.get('/todos', { params });
    return res.data;
};

export const createTodo = async (data: Partial<Todo>) => {
    const res = await api.post('/todos', data);
    return res.data;
};

export const updateTodo = async (id: number, data: Partial<Todo>) => {
    const res = await api.put(`/todos/${id}`, data);
    return res.data;
};

export const exportTodos = () => {
    window.open(`${api.defaults.baseURL}/todos/export`, '_blank');
};

export const getChartData = async (type: string) => {
    const res = await api.get('/chart', { params: { type } });
    return res.data;
};
