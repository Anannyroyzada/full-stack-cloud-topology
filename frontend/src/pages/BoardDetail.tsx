import { useParams } from 'react-router-dom';
import { useBoard, useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '@hooks/useTasks';
import { TaskBoard } from '@components/task';
import { Card, Button } from '@components/ui';
import { useState } from 'react';
import { Plus, ArrowLeft } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '@utils/types';

const COLUMNS = [
  { id: 'TODO', label: 'To Do' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'IN_REVIEW', label: 'In Review' },
  { id: 'DONE', label: 'Done' },
] as const;

const STATUSES: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'DONE'];
const PRIORITIES: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

interface TaskForm {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
}

const EMPTY_FORM: TaskForm = {
  title: '',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  dueDate: '',
};

function toIsoDate(value: string): string | undefined {
  return value ? new Date(`${value}T12:00:00Z`).toISOString() : undefined;
}

export function BoardDetail() {
  const { boardId } = useParams<{ boardId: string }>();
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<TaskForm>(EMPTY_FORM);

  const { data: board, isLoading: boardLoading } = useBoard(boardId!);
  const { data: tasksData, isLoading: tasksLoading, refetch } = useTasks(boardId, { size: 100 });
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const tasks = tasksData?.content || [];

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    updateTask.mutate({ id: taskId, dto: updates }, {
      onSuccess: () => refetch(),
    });
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Delete this task?')) {
      deleteTask.mutate(taskId, { onSuccess: () => refetch() });
    }
  };

  const handleCreateTask = (task: Partial<Task> & { boardId: string }) => {
    createTask.mutate(
      {
        title: task.title ?? '',
        description: task.description,
        status: task.status,
        priority: task.priority,
        boardId: task.boardId,
        dueDate: task.dueDate,
      },
      { onSuccess: () => refetch() }
    );
  };

  const openCreate = () => {
    setEditingTask(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardId) return;

    const dueDate = toIsoDate(form.dueDate);
    const dto = {
      title: form.title.trim(),
      description: form.description,
      status: form.status,
      priority: form.priority,
      dueDate,
    };
    if (!dto.title) return;

    if (editingTask) {
      updateTask.mutate(
        { id: editingTask.id, dto },
        { onSuccess: () => { refetch(); closeModal(); } }
      );
    } else {
      createTask.mutate(
        { ...dto, boardId },
        { onSuccess: () => { refetch(); closeModal(); } }
      );
    }
  };

  if (boardLoading) {
    return (
      <div className="animate-in">
        <div className="flex items-center justify-between mb-6">
          <div className="animate-pulse">
            <div className="h-8 w-48 bg-surface-200 rounded" />
            <div className="h-4 w-64 bg-surface-200 rounded mt-2" />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="animate-pulse h-48" />
          ))}
        </div>
      </div>
    );
  }

  if (!board) {
    return (
      <div className="empty-state">
        <h3 className="empty-state-title">Board not found</h3>
        <p className="empty-state-description">This board doesn't exist or you don't have access to it.</p>
        <Button onClick={() => window.history.back()}>
          <ArrowLeft className="w-4 h-4" />
          Back to Boards
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: board.color }}>
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10l4-4m-4 4l-4-4" /></svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-surface-900">{board.name}</h1>
                {board.description && <p className="text-surface-500">{board.description}</p>}
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={openCreate}>
            <Plus className="w-4 h-4" />
            Add Task
          </Button>
        </div>
      </div>

      <TaskBoard
        tasks={tasks}
        columns={COLUMNS}
        onCreateTask={handleCreateTask}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
        onEditTask={openEdit}
        boardId={board.id}
        isLoading={tasksLoading}
      />

      {isModalOpen && (
        <TaskModal
          isEditing={!!editingTask}
          formData={form}
          onUpdateForm={setForm}
          onSubmit={handleSubmit}
          onClose={closeModal}
        />
      )}
    </div>
  );
}

function TaskModal({
  isEditing,
  formData,
  onUpdateForm,
  onSubmit,
  onClose,
}: {
  isEditing: boolean;
  formData: TaskForm;
  onUpdateForm: (data: TaskForm) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 border-b border-surface-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-surface-900">{isEditing ? 'Edit Task' : 'Create Task'}</h2>
          <button onClick={onClose} className="p-1 rounded-lg text-surface-400 hover:text-surface-600 hover:bg-surface-100">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => onUpdateForm({ ...formData, title: e.target.value })}
              className="input"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => onUpdateForm({ ...formData, description: e.target.value })}
              className="input min-h-[80px] resize-y"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Status</label>
              <select
                value={formData.status}
                onChange={(e) => onUpdateForm({ ...formData, status: e.target.value as TaskStatus })}
                className="input"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => onUpdateForm({ ...formData, priority: e.target.value as TaskPriority })}
                className="input"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Due Date</label>
            <input
              type="date"
              value={formData.dueDate}
              onChange={(e) => onUpdateForm({ ...formData, dueDate: e.target.value })}
              className="input"
            />
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
