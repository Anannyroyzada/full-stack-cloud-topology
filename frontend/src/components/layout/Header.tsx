import { Menu, Bell, User, LogOut, Moon, Sun, ChevronDown, Settings } from 'lucide-react';
import { useState } from 'react';
import { clsx } from 'clsx';
import { Dropdown, DropdownItem } from '@components/ui';

interface HeaderProps {
  onMenuClick?: () => void;
  sidebarCollapsed?: boolean;
}

export function Header({ onMenuClick, sidebarCollapsed }: HeaderProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  const userMenuItems: DropdownItem[] = [
    { label: 'Profile', onClick: () => {}, icon: <User className="w-4 h-4" /> },
    { label: 'Settings', onClick: () => {}, icon: <Settings className="w-4 h-4" /> },
    { label: 'Sign out', onClick: () => {}, icon: <LogOut className="w-4 h-4" />, danger: true },
  ];

  return (
    <header
      className={clsx(
        'fixed top-0 right-0 z-30 h-16 bg-white/80 backdrop-blur-sm border-b border-surface-200 flex items-center gap-4 transition-all duration-300',
        sidebarCollapsed ? 'left-16' : 'left-64'
      )}
      role="banner"
    >
      <button
        onClick={onMenuClick}
        className="p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100 transition-colors lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="w-6 h-6" />
      </button>

      <div className="flex-1" />

      <div className="flex items-center gap-2">
        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100 transition-colors"
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>

        <Dropdown
          trigger={
            <button className="p-2 rounded-lg text-surface-500 hover:text-surface-700 hover:bg-surface-100 transition-colors relative" aria-label="Notifications">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          }
          items={[
            { label: 'No new notifications', onClick: () => {}, disabled: true },
          ]}
        />

        <Dropdown
          trigger={
            <button className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-100 transition-colors" aria-label="User menu">
              <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-primary-600" />
              </div>
              <span className="hidden sm:block text-sm font-medium text-surface-700">User</span>
              <ChevronDown className="w-4 h-4 text-surface-500 hidden sm:block" />
            </button>
          }
          items={userMenuItems}
        />
      </div>
    </header>
  );
}