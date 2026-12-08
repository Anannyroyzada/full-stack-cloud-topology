import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@utils/api';
import type { Task, Board, TaskStats, CreateTaskDto, UpdateTaskDto, CreateBoardDto, UpdateBoardDto, PaginatedResponse } from '@utils/types';

const TASKS_KEY = ['tasks'];
const BOARDS_KEY = ['boards'];
const STATS_KEY = ['stats'];

export function useBoards() {
  return useQuery({
    queryKey: BOARDS_KEY,
    queryFn: async () => {
      const { data } = await api.get<Board[]>('/api/boards');
      return data;
    },
  });
}

export function useBoard(boardId: string) {
  return useQuery({
    queryKey: [...BOARDS_KEY, boardId],
    queryFn: async () => {
      const { data } = await api.get<Board>(`/api/boards/${boardId}`);
      return data;
    },
    enabled: !!boardId,
  });
}

export function useTasks(boardId?: string, params?: { status?: string; page?: number; size?: number }) {
  return useQuery({
    queryKey: [...TASKS_KEY, boardId, params],
    queryFn: async () => {
      const queryParams = new URLSearchParams();
      if (boardId) queryParams.set('boardId', boardId);
      if (params?.status) queryParams.set('status', params.status);
      if (params?.page !== undefined) queryParams.set('page', params.page.toString());
      if (params?.size !== undefined) queryParams.set('size', params.size.toString());

      const { data } = await api.get<PaginatedResponse<Task>>(`/api/tasks?${queryParams}`);
      return data;
    },
  });
}

export function useTask(taskId: string) {
  return useQuery({
    queryKey: [...TASKS_KEY, taskId],
    queryFn: async () => {
      const { data } = await api.get<Task>(`/api/tasks/${taskId}`);
      return data;
    },
    enabled: !!taskId,
  });
}

export function useTaskStats(boardId?: string) {
  return useQuery({
    queryKey: [...STATS_KEY, boardId],
    queryFn: async () => {
      const queryParams = boardId ? `?boardId=${boardId}` : '';
      const { data } = await api.get<TaskStats>(`/api/tasks/stats${queryParams}`);
      return data;
    },
  });
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: CreateTaskDto) => {
      const { data } = await api.post<Task>('/api/tasks', dto);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      queryClient.invalidateQueries({ queryKey: STATS_KEY });
    },
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, dto }: { id: string; dto: UpdateTaskDto }) => {
      const { data } = await api.patch<Task>(`/api/tasks/${id}`, dto);
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      queryClient.invalidateQueries({ queryKey: [...TASKS_KEY, id] });
      queryClient.invalidateQueries({ queryKey: STATS_KEY });
    },
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/tasks/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      queryClient.invalidateQueries({ queryKey: STATS_KEY });
    },
  });
}

export function useCreateBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: CreateBoardDto) => {
      const { data } = await api.post<Board>('/api/boards', dto);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOARDS_KEY });
    },
  });
}

export function useUpdateBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, dto }: { id: string; dto: UpdateBoardDto }) => {
      const { data } = await api.patch<Board>(`/api/boards/${id}`, dto);
      return data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: BOARDS_KEY });
      queryClient.invalidateQueries({ queryKey: [...BOARDS_KEY, id] });
    },
  });
}

export function useDeleteBoard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/api/boards/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: BOARDS_KEY });
      queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      queryClient.invalidateQueries({ queryKey: STATS_KEY });
    },
  });
}

export function useReorderTasks() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ taskId, position, boardId }: { taskId: string; position: number; boardId?: string }) => {
      const queryParams = new URLSearchParams({ position: position.toString() });
      if (boardId) queryParams.set('boardId', boardId);
      const { data } = await api.patch<Task>(`/api/tasks/${taskId}/reorder?${queryParams}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY });
    },
  });
}