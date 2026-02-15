import { ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, Stethoscope, Settings, Plus } from 'lucide-react';

const navItems = [
  { icon: LayoutDashboard, label: 'Home', path: '/' },
  { icon: Users, label: 'Patients', path: '/patients' },
  { icon: Calendar, label: 'Appts', path: '/appointments' },
  { icon: Stethoscope, label: 'Treats', path: '/treatments' },
  { icon: Settings, label: 'Settings', path: '/settings' },
];

interface MobileLayoutProps {
  children: ReactNode;
  title?: string;
  onFabClick?: () => void;
  showFab?: boolean;
}

export default function MobileLayout({ children, title, onFabClick, showFab = true }: MobileLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col min-h-screen max-w-[430px] mx-auto bg-background relative">
      {title && (
        <header className="sticky top-0 z-30 bg-card/80 backdrop-blur-lg border-b px-4 py-3">
          <h1 className="text-lg font-bold text-foreground">{title}</h1>
        </header>
      )}

      <main className="flex-1 overflow-y-auto pb-24 px-4 pt-4">
        {children}
      </main>

      {showFab && onFabClick && (
        <button
          onClick={onFabClick}
          className="fixed bottom-24 right-4 z-40 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center active:scale-95 transition-transform touch-action-manipulation"
          style={{ maxWidth: '430px' }}
        >
          <Plus className="w-6 h-6" />
        </button>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-card/95 backdrop-blur-lg border-t safe-bottom">
        <div className="max-w-[430px] mx-auto flex justify-around items-center h-16">
          {navItems.map(item => {
            const active = location.pathname === item.path || 
              (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-lg transition-colors touch-action-manipulation ${
                  active ? 'text-primary' : 'text-muted-foreground'
                }`}
              >
                <item.icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : ''}`} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
