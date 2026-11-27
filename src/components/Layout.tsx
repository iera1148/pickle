import { History, List, Settings, Volume2, VolumeX } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { cx } from '../lib/cx';
import { Mascot } from './Mascot';

function Star({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" d="M12 1.5 14.4 8h6.8l-5.5 4.1 2.1 6.6L12 14.8 6.2 18.7 8.3 12 2.8 8h6.8L12 1.5Z" />
    </svg>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { settings, updateSettings, play } = useApp();
  const iconClass = 'grid h-11 w-11 place-items-center rounded-full bg-white/80 text-ink shadow-sm';
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <Star className="absolute left-[4%] top-28 h-8 w-8 text-blush opacity-80" />
        <Star className="absolute right-[8%] top-40 h-5 w-5 text-butter opacity-90" />
        <span className="absolute bottom-16 left-[10%] h-16 w-16 rounded-full bg-mint/50" />
        <span className="absolute right-[6%] top-[55%] h-20 w-20 rounded-full bg-lilac/40" />
        <span className="absolute bottom-24 right-[18%] h-8 w-24 rotate-6 rounded-full bg-peach/50" />
      </div>
      <header className="sticky top-0 z-30 border-b-4 border-white/80 bg-[var(--card)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <Link to="/" className="flex min-w-0 items-center gap-2" data-testid="logo">
            <Mascot className="h-12 w-12 shrink-0" />
            <span className="min-w-0">
              <span className="block font-display text-2xl leading-none">Pickle!</span>
              <span className="hidden font-ui text-xs text-ink-soft sm:block">Can&apos;t decide? Let&apos;s play!</span>
            </span>
          </Link>
          <nav className="ml-auto flex items-center gap-1.5" aria-label="Main">
            <NavLink to="/lists" className={iconClass} aria-label="Saved lists" data-testid="nav-lists">
              <List size={18} />
            </NavLink>
            <NavLink to="/history" className={iconClass} aria-label="Decision history" data-testid="nav-history">
              <History size={18} />
            </NavLink>
            <button
              type="button"
              className={iconClass}
              aria-label={settings.sound ? 'Turn sound off' : 'Turn sound on'}
              aria-pressed={settings.sound}
              data-testid="sound-toggle"
              onClick={() => {
                const next = !settings.sound;
                updateSettings({ sound: next });
                if (next) play('click');
              }}
            >
              {settings.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <NavLink to="/settings" className={iconClass} aria-label="Settings" data-testid="nav-settings">
              <Settings size={18} />
            </NavLink>
          </nav>
        </div>
      </header>
      <div className={cx('relative')}>{children}</div>
    </div>
  );
}
