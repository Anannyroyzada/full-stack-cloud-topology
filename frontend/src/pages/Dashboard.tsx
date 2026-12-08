import { useState } from 'react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { Plus, TrendingUp, Clock, CheckCircle, AlertTriangle, Kanban, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { clsx } from 'clsx';
import { useBoards, useTasks, useTaskStats } from '@hooks/useTasks';
import { Card, CardHeader, CardTitle, CardContent, Badge, Button } from '@components/ui';
import { Task, TaskStatus, TaskPriority } from '@utils/types';

const STATUSES: { id: TaskStatus; label: string; icon: React.ReactNode; color: string }[] = [
  { id: 'TODO', label: 'To Do', icon: <Clock className="w-5 h-5" />, color: 'text-surface-500' },
  { id: 'IN_PROGRESS', label: 'In Progress', icon: <TrendingUp className="w-5 h-5" />, color: 'text-primary-600' },
  { id: 'IN_REVIEW', label: 'In Review', icon: <AlertTriangle className="w-5 h-5" />, color: 'text-yellow-600' },
  { id: 'DONE', label: 'Done', icon: <CheckCircle className="w-5 h-5" />, color: 'text-green-600' },
];

const PRIORITIES: { id: TaskPriority; label: string; color: string }[] = [
  { id: 'URGENT', label: 'Urgent', color: 'text-red-600' },
  { id: 'HIGH', label: 'High', color: 'text-orange-600' },
  { id: 'MEDIUM', label: 'Medium', color: 'text-blue-600' },
  { id: 'LOW', label: 'Low', color: 'text-surface-500' },
];

export function Dashboard() {
  const [selectedBoardId, setSelectedBoardId] = useState<string | 'ALL'>('ALL');

  const { data: boards } = useBoards();
  const { data: tasks, isLoading: tasksLoading } = useTasks(selectedBoardId === 'ALL' ? undefined : selectedBoardId);
  const { data: stats } = useTaskStats(selectedBoardId === 'ALL' ? undefined : selectedBoardId);

  const boardOptions = [
    { value: 'ALL', label: 'All Boards' },
    ...(boards?.map((b) => ({ value: b.id, label: b.name })) || []),
  ];

  const boardNames = new Map((boards ?? []).map((b) => [b.id, b.name]));

  const recentTasks = tasks?.content?.slice(0, 5) || [];

  return (
    <div className="space-y-6 animate-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Dashboard</h1>
          <p className="text-surface-500 mt-1">Overview of your tasks and boards</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={selectedBoardId}
            onChange={(e) => setSelectedBoardId(e.target.value)}
            className="input w-48"
          >
            {boardOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <Button>
            <Plus className="w-4 h-4" />
            New Task
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Tasks"
          value={stats?.total || 0}
          icon={<Kanban className="w-6 h-6 text-primary-600" />}
          trend={{ value: 12, positive: true }}
        />
        <StatCard
          title="In Progress"
          value={stats?.inProgress || 0}
          icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
          trend={{ value: 5, positive: true }}
        />
        <StatCard
          title="Completed"
          value={stats?.done || 0}
          icon={<CheckCircle className="w-6 h-6 text-green-600" />}
          trend={{ value: 23, positive: true }}
        />
        <StatCard
          title="Overdue"
          value={stats?.overdue || 0}
          icon={<AlertTriangle className="w-6 h-6 text-red-600" />}
          trend={{ value: 3, positive: false }}
        />
      </div>

      {/* Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Tasks by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {STATUSES.map((status) => {
                const statusCount = !stats
                  ? 0
                  : status.id === 'TODO'
                    ? stats.todo
                    : status.id === 'IN_PROGRESS'
                      ? stats.inProgress
                      : status.id === 'IN_REVIEW'
                        ? stats.inReview
                        : stats.done;
                return (
                  <div key={status.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className={clsx('p-2 rounded-lg bg-surface-100', status.color)}>{status.icon}</span>
                      <div>
                        <p className="font-medium text-surface-900">{status.label}</p>
                        <p className="text-sm text-surface-500">{statusCount} tasks</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-surface-900">{statusCount}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Priority Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {PRIORITIES.map((priority) => {
                const count = stats?.byPriority?.[priority.id] || 0;
                const percentage = stats?.total ? Math.round((count / stats.total) * 100) : 0;
                return (
                  <div key={priority.id}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={clsx('font-medium', priority.color)}>{priority.label}</span>
                      <span className="text-sm text-surface-500">{count} ({percentage}%)</span>
                    </div>
                    <div className="h-2 bg-surface-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-primary-400 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tasks */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Tasks</CardTitle>
          <Button variant="ghost" size="sm">View All</Button>
        </CardHeader>
        <CardContent>
          {tasksLoading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="card animate-pulse h-16" />
              ))}
            </div>
          ) : recentTasks.length === 0 ? (
            <div className="empty-state">
              <Kanban className="empty-state-icon" />
              <h3 className="empty-state-title">No tasks yet</h3>
              <p className="empty-state-description">Create your first task to get started.</p>
              <Button>
                <Plus className="w-4 h-4" />
                Create Task
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTasks.map((task: Task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-8 rounded-full bg-primary-500" />
                    <div>
                      <p className="font-medium text-surface-900">{task.title}</p>
                      <p className="text-sm text-surface-500">{boardNames.get(task.boardId) ?? 'Unknown board'}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={task.status === 'DONE' ? 'success' : task.status === 'IN_PROGRESS' ? 'primary' : task.status === 'IN_REVIEW' ? 'warning' : 'gray'}>
                      {task.status.replace('_', ' ')}
                    </Badge>
                    <Badge variant={task.priority === 'URGENT' ? 'danger' : task.priority === 'HIGH' ? 'warning' : task.priority === 'MEDIUM' ? 'primary' : 'gray'}>
                      {task.priority}
                    </Badge>
                    {task.dueDate && (
                      <span className={clsx('text-xs', new Date(task.dueDate) < new Date() && task.status !== 'DONE' ? 'text-red-600' : 'text-surface-500')}>
                        {formatDistanceToNow(parseISO(task.dueDate), { addSuffix: true })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  trend,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  trend?: { value: number; positive: boolean };
}) {
  return (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-surface-500">{title}</p>
            <p className="text-3xl font-bold text-surface-900 mt-1">{value.toLocaleString()}</p>
          </div>
          <div className="p-3 bg-primary-50 rounded-xl">{icon}</div>
        </div>
        {trend && (
          <div className="mt-4 flex items-center gap-1">
            {trend.positive ? (
              <ArrowUpRight className="w-4 h-4 text-green-600" />
            ) : (
              <ArrowDownRight className="w-4 h-4 text-red-600" />
            )}
            <span className={clsx('text-sm font-medium', trend.positive ? 'text-green-600' : 'text-red-600')}>
              +{trend.value}%
            </span>
            <span className="text-sm text-surface-500">vs last week</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}