import { QrCode } from 'lucide-react';

export type AppTab = 'constructor' | 'qr' | 'settings' | 'guest';

interface TopNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onOpenStandaloneGuest: () => void;
}

export function TopNav({
  activeTab,
  onSelectTab,
  onOpenStandaloneGuest,
}: TopNavProps) {
  const navItems: Array<{ id: AppTab; label: string }> = [
    { id: 'constructor', label: 'Конструктор' },
    { id: 'qr', label: 'QR-код' },
    { id: 'settings', label: 'Настройки' },
    { id: 'guest', label: 'Меню гостя' },
  ];

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#292929]/8 bg-[#F3F2EF]/95 backdrop-blur-md dark:border-[#FFF4E6]/10 dark:bg-[#1D1D1D]/95">
      <div className="mx-auto flex h-18 max-w-[1440px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onSelectTab('constructor');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E58A45] text-white shadow-sm">
            <QrCode className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <span className="text-lg font-bold tracking-tight text-[#292929] dark:text-[#FFF4E6]">
            ONE MENU
          </span>
        </a>

        <nav className="flex items-center gap-1.5 overflow-x-auto sm:gap-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#292929] text-white dark:bg-[#E58A45] dark:text-[#292929]'
                    : 'text-[#292929]/65 hover:text-[#292929] dark:text-[#FFF4E6]/70 dark:hover:text-[#FFF4E6]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden shrink-0 md:block">
          <button
            type="button"
            onClick={onOpenStandaloneGuest}
            className="rounded-full bg-[#E58A45] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#D47934] whitespace-nowrap shrink-0"
          >
            Открыть QR-меню
          </button>
        </div>
      </div>
    </header>
  );
}
