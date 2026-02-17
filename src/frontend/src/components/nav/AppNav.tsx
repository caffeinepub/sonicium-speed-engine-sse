import { useNavigate, useRouterState } from '@tanstack/react-router';
import { useIsCallerAdmin } from '../../hooks/useQueries';
import {
  LayoutDashboard,
  FolderKanban,
  Settings,
  FileBarChart,
  Database,
  Zap,
  Link2,
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Projects', path: '/projects', icon: FolderKanban },
  { label: 'Account Settings', path: '/account', icon: Settings },
];

interface AppNavProps {
  onNavigate?: () => void;
}

export default function AppNav({ onNavigate }: AppNavProps) {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const { data: isAdmin } = useIsCallerAdmin();

  const currentPath = routerState.location.pathname;

  const handleNavigate = (path: string) => {
    navigate({ to: path });
    onNavigate?.();
  };

  const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  return (
    <nav className="flex flex-col gap-1 p-4">
      {visibleItems.map((item) => {
        const Icon = item.icon;
        const isActive = currentPath === item.path || currentPath.startsWith(item.path + '/');

        return (
          <Button
            key={item.path}
            variant={isActive ? 'secondary' : 'ghost'}
            className={cn(
              'justify-start gap-3 h-11',
              isActive && 'bg-primary/10 text-primary hover:bg-primary/15 hover:text-primary'
            )}
            onClick={() => handleNavigate(item.path)}
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </Button>
        );
      })}
    </nav>
  );
}
