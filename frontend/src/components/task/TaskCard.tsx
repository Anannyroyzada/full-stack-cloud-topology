import { formatDistanceToNow, parseISO } from 'date-fns';
import { MoreVertical, Calendar, Flag, User, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';
import { Task, TaskStatus, TaskPriority } from '@utils/types';
import { Badge, Dropdown, DropdownItem } from '@components/ui';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'gray';

const STATUS_VARIANTS: Record<TaskStatus, BadgeVariant> = {
  TODO: 'gray',
  IN_PROGRESS: 'primary',
  IN_REVIEW: 'warning',
  DONE: 'success',
};

const PRIORITY_VARIANTS: Record<TaskPriority, BadgeVariant> = {
  LOW: 'gray',
  MEDIUM: 'primary',
  HIGH: 'warning',
  URGENT: 'danger',
};

interface TaskCardProps {
  task: Task;
  onUpdate: (taskId: string, updates: Partial<Task>) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onDragStart?: (task: Task) => void;
  isDragging?: boolean;
}

export function TaskCard({ task, onUpdate, onDelete, onEdit, onDragStart, isDragging }: TaskCardProps) {
  const isOverdue = !!task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'DONE';

  const handleStatusChange = (status: TaskStatus) => {
    onUpdate(task.id, { status });
  };

  const handlePriorityChange = (priority: TaskPriority) => {
    onUpdate(task.id, { priority });
  };

  const dropdownItems: DropdownItem[] = [
    { label: 'Edit task', onClick: () => onEdit(task), icon: <Flag className="w-4 h-4" /> },
    { label: 'Delete', onClick: () => onDelete(task.id), icon: <AlertTriangle className="w-4 h-4" />, danger: true },
  ];

  const statusOptions: DropdownItem[] = [
    { label: 'To Do', onClick: () => handleStatusChange('TODO') },
    { label: 'In Progress', onClick: () => handleStatusChange('IN_PROGRESS') },
    { label: 'In Review', onClick: () => handleStatusChange('IN_REVIEW') },
    { label: 'Done', onClick: () => handleStatusChange('DONE') },
  ];

  const priorityOptions: DropdownItem[] = [
    { label: 'Low', onClick: () => handlePriorityChange('LOW') },
    { label: 'Medium', onClick: () => handlePriorityChange('MEDIUM') },
    { label: 'High', onClick: () => handlePriorityChange('HIGH') },
    { label: 'Urgent', onClick: () => handlePriorityChange('URGENT') },
  ];

  return (
    <div
      className={clsx(
        'card p-4 relative transition-all duration-200',
        isDragging && 'opacity-50 rotate-2 shadow-xl z-10',
        isOverdue && 'border-l-4 border-red-500'
      )}
      draggable
      onDragStart={() => onDragStart?.(task)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-surface-900 truncate pr-8">{task.title}</h3>
          {task.description && (
            <p className="mt-1 text-sm text-surface-500 line-clamp-2">{task.description}</p>
          )}
        </div>
        <Dropdown
          trigger={<MoreVertical className="w-5 h-5 text-surface-400 hover:text-surface-600" />}
          items={[...dropdownItems, ...statusOptions, ...priorityOptions]}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge variant={STATUS_VARIANTS[task.status]}>{task.status.replace('_', ' ')}</Badge>
        <Badge variant={PRIORITY_VARIANTS[task.priority]}>{task.priority}</Badge>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-surface-500">
        {task.dueDate && (
          <span className={clsx('flex items-center gap-1', isOverdue && 'text-red-600')}>
            <Calendar className="w-3.5 h-3.5" />
            {isOverdue ? (
              <>
                <AlertTriangle className="w-3.5 h-3.5" />
                Overdue {formatDistanceToNow(parseISO(task.dueDate), { addSuffix: true })}
              </>
            ) : (
              `Due ${formatDistanceToNow(parseISO(task.dueDate), { addSuffix: true })}`
            )}
          </span>
        )}
        {task.assigneeId && (
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            {task.assigneeId}
          </span>
        )}
      </div>

      {isOverdue && (
        <div className="absolute top-2 right-2">
          <AlertTriangle className="w-4 h-4 text-red-500" />
        </div>
      )}
    </div>
  );
}
