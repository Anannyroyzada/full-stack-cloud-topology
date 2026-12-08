import { useState } from 'react';
import { Plus, Grid, List } from 'lucide-react';
import { clsx } from 'clsx';
import { useBoards, useCreateBoard, useDeleteBoard, useUpdateBoard } from '@hooks/useTasks';
import { Card, CardContent, Button, Input, Textarea, Modal, Badge } from '@components/ui';
import { Board, CreateBoardDto } from '@utils/types';

const BOARD_COLORS = [
  '#0ea5e9', '#22c55e', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
] as const;

export function Boards() {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingBoard, setEditingBoard] = useState<Board | null>(null);
  const [newBoard, setNewBoard] = useState<CreateBoardDto>({
    name: '',
    description: '',
    color: BOARD_COLORS[0],
  });

  const { data: boards, isLoading, error } = useBoards();
  const createBoard = useCreateBoard();
  const deleteBoard = useDeleteBoard();
  const updateBoard = useUpdateBoard();

  const handleCreateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoard.name.trim()) return;

    createBoard.mutate(newBoard, {
      onSuccess: () => {
        setNewBoard({ name: '', description: '', color: BOARD_COLORS[0] });
        setShowCreateModal(false);
      },
    });
  };

  const handleUpdateBoard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBoard || !newBoard.name.trim()) return;

    updateBoard.mutate({ id: editingBoard.id, dto: newBoard }, {
      onSuccess: () => {
        setEditingBoard(null);
        setNewBoard({ name: '', description: '', color: BOARD_COLORS[0] });
      },
    });
  };

  const handleEditClick = (board: Board) => {
    setEditingBoard(board);
    setNewBoard({
      name: board.name,
      description: board.description || '',
      color: board.color,
    });
  };

  const handleDeleteClick = (boardId: string) => {
    if (window.confirm('Are you sure you want to delete this board? This action cannot be undone.')) {
      deleteBoard.mutate(boardId);
    }
  };

  return (
    <div className="space-y-6 animate-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Boards</h1>
          <p className="text-surface-500 mt-1">Manage your task boards</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex border border-surface-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setViewMode('grid')}
              className={clsx('p-2 transition-colors', viewMode === 'grid' ? 'bg-primary-100 text-primary-700' : 'text-surface-500 hover:bg-surface-100')}
              aria-label="Grid view"
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={clsx('p-2 transition-colors', viewMode === 'list' ? 'bg-primary-100 text-primary-700' : 'text-surface-500 hover:bg-surface-100')}
              aria-label="List view"
            >
              <List className="w-5 h-5" />
            </button>
          </div>
          <Button onClick={() => setShowCreateModal(true)}>
            <Plus className="w-4 h-4" />
            New Board
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse h-48" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-red-600">Failed to load boards</p>
            <Button variant="primary" className="mt-4" onClick={() => window.location.reload()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : boards?.length === 0 ? (
        <Card className="text-center py-16">
          <CardContent>
            <div className="w-16 h-16 bg-surface-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Grid className="w-8 h-8 text-surface-400" />
            </div>
            <h3 className="text-lg font-medium text-surface-900 mb-2">No boards yet</h3>
            <p className="text-surface-500 mb-6 max-w-sm mx-auto">Create your first board to start organizing tasks.</p>
            <Button onClick={() => setShowCreateModal(true)}>
              <Plus className="w-4 h-4" />
              Create Board
            </Button>
          </CardContent>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {boards?.map((board) => (
            <BoardCard
              key={board.id}
              board={board}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {boards?.map((board) => (
            <BoardListItem
              key={board.id}
              board={board}
              onEdit={handleEditClick}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      <Modal
        isOpen={showCreateModal || !!editingBoard}
        onClose={() => {
          setShowCreateModal(false);
          setEditingBoard(null);
          setNewBoard({ name: '', description: '', color: BOARD_COLORS[0] });
        }}
        title={editingBoard ? 'Edit Board' : 'Create New Board'}
        size="md"
      >
        <form onSubmit={editingBoard ? handleUpdateBoard : handleCreateBoard} className="space-y-4">
          <Input
            label="Name"
            value={newBoard.name}
            onChange={(e) => setNewBoard({ ...newBoard, name: e.target.value })}
            placeholder="Enter board name"
            required
            autoFocus
          />
          <Textarea
            label="Description"
            value={newBoard.description}
            onChange={(e) => setNewBoard({ ...newBoard, description: e.target.value })}
            placeholder="Optional description"
            rows={3}
          />
          <div>
            <label className="label">Color</label>
            <div className="flex flex-wrap gap-2">
              {BOARD_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setNewBoard({ ...newBoard, color })}
                  className={clsx(
                    'w-8 h-8 rounded-lg border-2 transition-all',
                    newBoard.color === color ? 'border-primary-600 scale-110' : 'border-transparent hover:border-surface-300'
                  )}
                  style={{ backgroundColor: color }}
                  aria-label={`Select color ${color}`}
                  aria-pressed={newBoard.color === color}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="secondary" onClick={() => {
              setShowCreateModal(false);
              setEditingBoard(null);
              setNewBoard({ name: '', description: '', color: BOARD_COLORS[0] });
            }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={createBoard.isPending || updateBoard.isPending}>
              {editingBoard ? 'Save Changes' : 'Create Board'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function BoardCard({
  board,
  onEdit,
  onDelete,
}: {
  board: Board;
  onEdit: (board: Board) => void;
  onDelete: (boardId: string) => void;
}) {
  return (
    <Card className="card-hover relative h-full flex flex-col">
      <div className="h-2 rounded-t-xl" style={{ backgroundColor: board.color }} />
      <CardContent className="flex-1 flex flex-col p-5">
        <div className="flex items-start justify-between mb-3">
          <h3 className="font-semibold text-surface-900 line-clamp-1">{board.name}</h3>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onEdit(board)}
              className="p-1.5 rounded-lg text-surface-400 hover:text-surface-600 hover:bg-surface-100 transition-colors"
              aria-label="Edit board"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            </button>
            <button
              onClick={() => onDelete(board.id)}
              className="p-1.5 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors"
              aria-label="Delete board"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            </button>
          </div>
        </div>
        {board.description && (
          <p className="text-sm text-surface-500 mb-4 line-clamp-2 flex-1">{board.description}</p>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-surface-100">
          <span className="text-sm text-surface-500">
            {board.taskCount || 0} tasks
          </span>
          <div className="w-6 h-6 rounded" style={{ backgroundColor: board.color }} />
        </div>
      </CardContent>
    </Card>
  );
}

function BoardListItem({
  board,
  onEdit,
  onDelete,
}: {
  board: Board;
  onEdit: (board: Board) => void;
  onDelete: (boardId: string) => void;
}) {
  return (
    <Card className="card-hover">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: board.color }}>
            <Grid className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-surface-900 truncate">{board.name}</h3>
            {board.description && <p className="text-sm text-surface-500 truncate">{board.description}</p>}
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="gray">{board.taskCount || 0} tasks</Badge>
            <div className="flex items-center gap-1">
              <button
                onClick={() => onEdit(board)}
                className="p-1.5 rounded-lg text-surface-400 hover:text-surface-600 hover:bg-surface-100 transition-colors"
                aria-label="Edit board"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
              </button>
              <button
                onClick={() => onDelete(board.id)}
                className="p-1.5 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                aria-label="Delete board"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}