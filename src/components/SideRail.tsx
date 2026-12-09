import {
  ExternalLink,
  LayoutGrid,
  Moon,
  QrCode,
  SlidersHorizontal,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import type { AppTab } from './TopNav.tsx';

interface SideRailProps {
  activeTab: AppTab;
  isDark: boolean;
  onToggleTheme: (dark: boolean) => void;
  onSelectTab: (tab: AppTab) => void;
  onOpenStandaloneGuest: () => void;
}

export function SideRail({
  activeTab,
  isDark,
  onToggleTheme,
  onSelectTab,
  onOpenStandaloneGuest,
}: SideRailProps) {
  const railItems: Array<{ id: AppTab; label: string; icon: typeof LayoutGrid }> = [
    { id: 'constructor', label: 'Конструктор', icon: LayoutGrid },
    { id: 'qr', label: 'QR-код', icon: QrCode },
    { id: 'settings', label: 'Настройки', icon: SlidersHorizontal },
    { id: 'guest', label: 'Меню гостя', icon: UtensilsCrossed },
  ];

  return (
    <aside
      aria-label="Быстрая навигация"
      className="no-print hidden w-14 shrink-0 flex-col items-center justify-between py-2 lg:flex"
    >
      <div className="flex flex-col items-center gap-1 rounded-full border border-[#292929]/8 bg-white p-1.5 shadow-xs dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
        <button
          type="button"
          onClick={() => onToggleTheme(false)}
          aria-label="Светлая тема"
          title="Светлая тема"
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            !isDark
              ? 'bg-[#292929] text-white'
              : 'text-[#FFF4E6]/60 hover:text-[#FFF4E6]'
          }`}
        >
          <Sun className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onToggleTheme(true)}
          aria-label="Тёмная тема"
          title="Тёмная тема"
          className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
            isDark
              ? 'bg-[#E58A45] text-[#292929]'
              : 'text-[#292929]/55 hover:text-[#292929]'
          }`}
        >
          <Moon className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-2 rounded-full border border-[#292929]/8 bg-white p-1.5 shadow-xs dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
        {railItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-label={item.label}
              title={item.label}
              className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                active
                  ? 'bg-[#292929] text-white dark:bg-[#E58A45] dark:text-[#292929]'
                  : 'text-[#292929]/55 hover:bg-[#F3F2EF] hover:text-[#292929] dark:text-[#FFF4E6]/65 dark:hover:bg-[#333333] dark:hover:text-[#FFF4E6]'
              }`}
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center rounded-full border border-[#292929]/8 bg-white p-1.5 shadow-xs dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
        <button
          type="button"
          onClick={onOpenStandaloneGuest}
          aria-label="Открыть QR-меню в полном экране"
          title="Открыть QR-меню"
          className="flex h-10 w-10 items-center justify-center rounded-full text-[#292929]/60 transition-colors hover:bg-[#F3F2EF] hover:text-[#292929] dark:text-[#FFF4E6]/65 dark:hover:bg-[#333333] dark:hover:text-[#FFF4E6]"
        >
          <ExternalLink className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
