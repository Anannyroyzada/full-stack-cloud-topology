import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Task, TaskStatus } from '@utils/types';
import { TaskCard } from './TaskCard';
import { Button, Input, Textarea, Select, Badge, Modal } from '@components/ui';

interface TaskBoardProps {
  tasks: Task[];
  columns: readonly { id: TaskStatus; label: string }[];
  onCreateTask: (task: Partial<Task> & { boardId: string }) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  boardId: string;
  isLoading?: boolean;
}

const STATUS_OPTIONS = [
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'DONE', label: 'Done' },
];

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'URGENT', label: 'Urgent' },
];

export function TaskBoard({
  tasks,
  columns,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onEditTask,
  boardId,
  isLoading,
}: TaskBoardProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    status: 'TODO' as TaskStatus,
    priority: 'MEDIUM' as const,
    dueDate: '',
  });
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = filterStatus === 'ALL' || task.status === filterStatus;
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const tasksByColumn = columns.reduce((acc, column) => {
    acc[column.id] = filteredTasks
      .filter((task) => task.status === column.id)
      .sort((a, b) => a.position - b.position);
    return acc;
  }, {} as Record<TaskStatus, Task[]>);

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    if (!draggedTask) return;

    const columnTasks = tasksByColumn[targetStatus];
    const newPosition = columnTasks.length > 0
      ? columnTasks[columnTasks.length - 1].position + 1
      : 0;

    if (draggedTask.status !== targetStatus || draggedTask.position !== newPosition) {
      onUpdateTask(draggedTask.id, { status: targetStatus, position: newPosition });
    }
    setDraggedTask(null);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    onCreateTask({
      ...newTask,
      boardId,
      dueDate: newTask.dueDate
        ? new Date(`${newTask.dueDate}T12:00:00Z`).toISOString()
        : undefined,
    });

    setNewTask({ title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '' });
    setShowCreateModal(false);
  };

  const getColumnTaskCount = (status: TaskStatus) => tasksByColumn[status]?.length || 0;

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10 w-64"
            />
          </div>
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as TaskStatus | 'ALL')}
            options={[{ value: 'ALL', label: 'All Statuses' }, ...STATUS_OPTIONS]}
            className="w-40"
          />
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      <div className="flex-1 overflow-x-auto overflow-y-hidden pb-4">
        <div className="flex gap-4 min-w-max h-full">
          {columns.map((column) => (
            <div
              key={column.id}
              className="flex-shrink-0 w-72 bg-surface-50 rounded-xl border border-surface-200 flex flex-col"
            >
              <div className="p-3 border-b border-surface-200 flex items-center justify-between">
                <h3 className="font-medium text-surface-700 capitalize">{column.label.toLowerCase().replace('_', ' ')}</h3>
                <Badge variant="gray">{getColumnTaskCount(column.id)}</Badge>
              </div>
              <div
                className="flex-1 overflow-y-auto p-3 space-y-3 min-h-[400px]"
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, column.id)}
                onDragEnd={handleDragEnd}
              >
                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="card animate-pulse h-24" />
                    ))}
                  </div>
                ) : tasksByColumn[column.id].length === 0 ? (
                  <div className="text-center text-surface-400 py-8 text-sm">
                    No tasks
                  </div>
                ) : (
                  tasksByColumn[column.id].map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onUpdate={onUpdateTask}
                      onDelete={onDeleteTask}
                      onEdit={onEditTask}
                      onDragStart={handleDragStart}
                      isDragging={draggedTask?.id === task.id}
                    />
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Create New Task"
        size="md"
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <Input
            label="Title"
            value={newTask.title}
            onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
            placeholder="Enter task title"
            required
            autoFocus
          />
          <Textarea
            label="Description"
            value={newTask.description}
            onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
            placeholder="Optional description"
            rows={3}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Status"
              value={newTask.status}
              onChange={(e) => setNewTask({ ...newTask, status: e.target.value as TaskStatus })}
              options={STATUS_OPTIONS}
            />
            <Select
              label="Priority"
              value={newTask.priority}
              onChange={(e) => setNewTask({ ...newTask, priority: e.target.value as any })}
              options={PRIORITY_OPTIONS}
            />
          </div>
          <Input
            label="Due Date"
            type="date"
            value={newTask.dueDate}
            onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Task
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}