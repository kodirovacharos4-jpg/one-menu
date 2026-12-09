import { useCallback, useEffect, useState } from 'react';
import { ConstructorWorkspace } from './components/ConstructorWorkspace.tsx';
import { GuestMenuView } from './components/GuestMenuView.tsx';
import { QrStudioView } from './components/QrStudioView.tsx';
import { SideRail } from './components/SideRail.tsx';
import { TemplateSettingsView } from './components/TemplateSettingsView.tsx';
import { TopNav } from './components/TopNav.tsx';
import type { AppTab } from './components/TopNav.tsx';
import { DEFAULT_MENU_DATA } from './data/defaultMenu.ts';
import type { MenuData } from './types/menu.ts';

function getInitialUrlState(): { standaloneGuest: boolean; tableNumber: string } {
  if (typeof window === 'undefined') {
    return { standaloneGuest: false, tableNumber: '' };
  }
  const params = new URLSearchParams(window.location.search);
  const isGuestPath = window.location.pathname.startsWith('/menu/');
  return {
    standaloneGuest: isGuestPath || params.get('mode') === 'guest',
    tableNumber: params.get('table') ?? '',
  };
}

export default function App() {
  const initialUrl = getInitialUrlState();
  const [menu, setMenu] = useState<MenuData>(DEFAULT_MENU_DATA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AppTab>('constructor');
  const [standaloneGuest, setStandaloneGuest] = useState(initialUrl.standaloneGuest);
  const [tableNumber, setTableNumber] = useState(initialUrl.tableNumber);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    let active = true;
    async function loadMenu() {
      try {
        const res = await fetch('/api/menu');
        if (res.ok) {
          const data = (await res.json()) as MenuData;
          if (active && data?.restaurant) {
            setMenu(data);
          }
        }
      } catch {
        // Keeps seeded fallback if initial fetch fails
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMenu();
    return () => {
      active = false;
    };
  }, []);

  const persistMenu = useCallback(async (nextMenu: MenuData) => {
    setMenu(nextMenu);
    setSaving(true);
    setSaveError('');
    try {
      const res = await fetch('/api/menu', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nextMenu),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        setSaveError(body.error ?? 'Не удалось сохранить изменения');
      } else {
        const saved = (await res.json()) as MenuData;
        setMenu(saved);
        const now = new Date();
        setLastSavedAt(
          now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
        );
      }
    } catch {
      setSaveError('Ошибка соединения при сохранении');
    } finally {
      setSaving(false);
    }
  }, []);

  const handleResetMenu = useCallback(async () => {
    const res = await fetch('/api/menu/reset', { method: 'POST' });
    if (res.ok) {
      const fresh = (await res.json()) as MenuData;
      setMenu(fresh);
      const now = new Date();
      setLastSavedAt(
        now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
      );
    }
  }, []);

  function enterStandaloneGuest(table = '') {
    setTableNumber(table);
    setStandaloneGuest(true);
    const params = new URLSearchParams({ mode: 'guest' });
    if (table) params.set('table', table);
    window.history.replaceState(null, '', `/?${params.toString()}`);
  }

  function exitStandaloneGuest() {
    setStandaloneGuest(false);
    setActiveTab('constructor');
    window.history.replaceState(null, '', '/');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F2EF] text-[#292929] dark:bg-[#1D1D1D] dark:text-[#FFF4E6]">
        <div className="text-center">
          <div className="text-2xl font-bold text-[#E58A45]">ONE MENU</div>
          <div className="mt-2 text-xs opacity-65">Загрузка меню...</div>
        </div>
      </div>
    );
  }

  if (standaloneGuest) {
    return (
      <GuestMenuView
        menu={menu}
        tableNumber={tableNumber}
        isStandaloneGuestMode={true}
        onExitStandaloneGuest={exitStandaloneGuest}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F2EF] text-[#292929] transition-colors duration-200 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenStandaloneGuest={() => enterStandaloneGuest(tableNumber)}
      />

      <div className="mx-auto flex max-w-[1440px] gap-6 px-4 pt-6 sm:px-6 lg:px-8">
        <SideRail
          activeTab={activeTab}
          isDark={isDark}
          onToggleTheme={setIsDark}
          onSelectTab={setActiveTab}
          onOpenStandaloneGuest={() => enterStandaloneGuest(tableNumber)}
        />

        <div className="min-w-0 flex-1">
          {saveError && (
            <div className="no-print mb-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-200">
              {saveError}
            </div>
          )}

          {activeTab === 'constructor' && (
            <ConstructorWorkspace
              menu={menu}
              saving={saving}
              lastSavedAt={lastSavedAt}
              onUpdateMenu={persistMenu}
              onOpenGuestPreview={() => setActiveTab('guest')}
              onOpenQrStudio={() => setActiveTab('qr')}
            />
          )}

          {activeTab === 'qr' && (
            <QrStudioView
              menu={menu}
              onOpenGuestWithTable={(table) => enterStandaloneGuest(table)}
            />
          )}

          {activeTab === 'settings' && (
            <TemplateSettingsView
              menu={menu}
              onUpdateMenu={persistMenu}
              onResetMenu={handleResetMenu}
            />
          )}

          {activeTab === 'guest' && (
            <div className="mb-10 overflow-hidden rounded-3xl border border-[#292929]/10 shadow-sm dark:border-[#FFF4E6]/10">
              <GuestMenuView
                menu={menu}
                tableNumber={tableNumber}
                isStandaloneGuestMode={false}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
