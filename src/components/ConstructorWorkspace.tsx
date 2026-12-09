import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FolderPlus,
  Pencil,
  Plus,
  QrCode,
  Search,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import type { Dish, MenuCategory, MenuData } from '../types/menu.ts';
import { MEAT_LABELS, SPICE_LABELS } from '../types/menu.ts';
import { createId, formatPrice } from '../utils/format.ts';
import { DishImage } from './DishImage.tsx';
import { DishModal } from './DishModal.tsx';

interface ConstructorWorkspaceProps {
  menu: MenuData;
  saving: boolean;
  lastSavedAt: string | null;
  onUpdateMenu: (next: MenuData) => void;
  onOpenGuestPreview: () => void;
  onOpenQrStudio: () => void;
}

export function ConstructorWorkspace({
  menu,
  saving,
  lastSavedAt,
  onUpdateMenu,
  onOpenGuestPreview,
  onOpenQrStudio,
}: ConstructorWorkspaceProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'stopped'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCategoryManager, setShowCategoryManager] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [confirmDeleteDishId, setConfirmDeleteDishId] = useState<string | null>(null);

  const sortedCategories = useMemo(
    () => [...menu.categories].sort((a, b) => a.order - b.order),
    [menu.categories]
  );

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of sortedCategories) {
      map.set(c.id, c.name);
    }
    return map;
  }, [sortedCategories]);

  const stats = useMemo(() => {
    const total = menu.dishes.length;
    const availableList = menu.dishes.filter((d) => d.isAvailable);
    const available = availableList.length;
    const stopped = total - available;
    const avgPrice =
      available > 0
        ? Math.round(availableList.reduce((acc, d) => acc + d.price, 0) / available)
        : 0;
    const maxPrice = menu.dishes.reduce((max, d) => (d.price > max ? d.price : max), 0);
    const completeCount = menu.dishes.filter(
      (d) => Boolean(d.imageUrl) && Boolean(d.ingredients.trim() || d.description.trim())
    ).length;

    return {
      total,
      available,
      stopped,
      categories: sortedCategories.length,
      avgPrice,
      maxPrice,
      completeCount,
    };
  }, [menu.dishes, sortedCategories.length]);

  const chartCategories = useMemo(() => {
    const data = sortedCategories.slice(0, 6).map((cat) => {
      const catDishes = menu.dishes.filter((d) => d.categoryId === cat.id);
      const avail = catDishes.filter((d) => d.isAvailable).length;
      const stopped = catDishes.length - avail;
      return {
        id: cat.id,
        shortName: cat.name.length > 8 ? `${cat.name.slice(0, 7)}.` : cat.name,
        fullName: cat.name,
        avail,
        stopped,
        total: catDishes.length,
      };
    });
    const maxTotal = Math.max(1, ...data.map((d) => d.total));
    return { items: data, maxTotal };
  }, [sortedCategories, menu.dishes]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.dishes.filter((dish) => {
      if (selectedCategory !== 'all' && dish.categoryId !== selectedCategory) return false;
      if (availabilityFilter === 'available' && !dish.isAvailable) return false;
      if (availabilityFilter === 'stopped' && dish.isAvailable) return false;
      if (q) {
        const hay = `${dish.name} ${dish.ingredients} ${dish.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menu.dishes, selectedCategory, availabilityFilter, searchQuery]);

  function handleCurrencyChange(currency: string) {
    onUpdateMenu({
      ...menu,
      restaurant: { ...menu.restaurant, currency },
    });
  }

  function handleAddCategory() {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    const nextCat: MenuCategory = {
      id: createId('cat'),
      name: trimmed,
      order: sortedCategories.length,
    };
    onUpdateMenu({
      ...menu,
      categories: [...sortedCategories, nextCat],
    });
    setNewCategoryName('');
    setSelectedCategory(nextCat.id);
  }

  function handleSaveCategoryRename(id: string) {
    const trimmed = editingCategoryName.trim();
    if (!trimmed) {
      setEditingCategoryId(null);
      return;
    }
    onUpdateMenu({
      ...menu,
      categories: sortedCategories.map((c) => (c.id === id ? { ...c, name: trimmed } : c)),
    });
    setEditingCategoryId(null);
  }

  function handleMoveCategory(id: string, dir: -1 | 1) {
    const idx = sortedCategories.findIndex((c) => c.id === id);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sortedCategories.length) return;
    const copy = [...sortedCategories];
    const [item] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, item);
    onUpdateMenu({
      ...menu,
      categories: copy.map((c, i) => ({ ...c, order: i })),
    });
  }

  function handleDeleteCategory(id: string) {
    if (sortedCategories.length <= 1) return;
    const remaining = sortedCategories
      .filter((c) => c.id !== id)
      .map((c, i) => ({ ...c, order: i }));
    const fallbackId = remaining[0].id;
    onUpdateMenu({
      ...menu,
      categories: remaining,
      dishes: menu.dishes.map((d) => (d.categoryId === id ? { ...d, categoryId: fallbackId } : d)),
    });
    if (selectedCategory === id) {
      setSelectedCategory('all');
    }
  }

  function handleToggleAvailability(dishId: string) {
    onUpdateMenu({
      ...menu,
      dishes: menu.dishes.map((d) =>
        d.id === dishId ? { ...d, isAvailable: !d.isAvailable } : d
      ),
    });
  }

  function commitInlinePrice(dish: Dish) {
    const raw = priceDrafts[dish.id];
    if (raw === undefined) return;
    const cleaned = Number(raw.replace(/\s+/g, ''));
    setPriceDrafts((prev) => {
      const next = { ...prev };
      delete next[dish.id];
      return next;
    });
    if (!Number.isFinite(cleaned) || cleaned < 0 || Math.round(cleaned) === dish.price) return;
    onUpdateMenu({
      ...menu,
      dishes: menu.dishes.map((d) =>
        d.id === dish.id ? { ...d, price: Math.round(cleaned) } : d
      ),
    });
  }

  function handleStepPrice(dish: Dish, delta: number) {
    const nextPrice = Math.max(0, dish.price + delta);
    onUpdateMenu({
      ...menu,
      dishes: menu.dishes.map((d) => (d.id === dish.id ? { ...d, price: nextPrice } : d)),
    });
  }

  function handleSaveDish(saved: Dish) {
    const exists = menu.dishes.some((d) => d.id === saved.id);
    const nextDishes = exists
      ? menu.dishes.map((d) => (d.id === saved.id ? saved : d))
      : [saved, ...menu.dishes];
    onUpdateMenu({
      ...menu,
      dishes: nextDishes,
    });
  }

  function handleDeleteDish(dishId: string) {
    onUpdateMenu({
      ...menu,
      dishes: menu.dishes.filter((d) => d.id !== dishId),
    });
    setConfirmDeleteDishId(null);
  }

  const completenessPct =
    stats.total > 0 ? Math.round((stats.completeCount / stats.total) * 100) : 0;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#292929] sm:text-3xl dark:text-[#FFF4E6]">
            Добрый день, Шерзод
          </h1>
          <p className="mt-1 text-sm text-[#292929]/60 dark:text-[#FFF4E6]/65">
            Управляйте ценами, блюдами и стоп-листом заведения «{menu.restaurant.name}».
          </p>
        </div>

        <div className="text-xs font-medium text-[#292929]/55 dark:text-[#FFF4E6]/55">
          {saving
            ? 'Сохраняем изменения...'
            : lastSavedAt
              ? `Обновлено в ${lastSavedAt}`
              : 'Все изменения синхронизированы'}
        </div>
      </div>

      {/* Top 3-Column Bento Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Column 1: Average Check, Primary Actions, Category Mini Tiles */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626] lg:col-span-4">
          <div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#292929]/60 dark:text-[#FFF4E6]/65">
                Средний чек по меню
              </span>
              <select
                aria-label="Валюта меню"
                value={menu.restaurant.currency}
                onChange={(e) => handleCurrencyChange(e.target.value)}
                className="rounded-full border border-[#292929]/12 bg-[#F3F2EF] px-3 py-1 text-xs font-semibold text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              >
                <option value="сум">UZS · сум</option>
                <option value="₽">RUB · ₽</option>
                <option value="₸">KZT · ₸</option>
                <option value="$">USD · $</option>
              </select>
            </div>

            <div className="tabular-nums mt-2 text-3xl font-bold tracking-tight text-[#292929] dark:text-[#FFF4E6]">
              {formatPrice(stats.avgPrice, menu.restaurant.currency)}
            </div>
            <p className="mt-1 text-xs text-[#292929]/55 dark:text-[#FFF4E6]/55">
              <span className="font-semibold text-[#E58A45]">{stats.available} блюд</span> доступны для заказа гостям
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setEditingDish(null);
                  setModalOpen(true);
                }}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#292929] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#3A3A3A] dark:bg-[#E58A45] dark:text-[#292929] dark:hover:bg-[#D47934] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Добавить блюдо
              </button>
              <button
                type="button"
                onClick={onOpenQrStudio}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#F3F2EF] px-4 text-xs font-semibold text-[#292929] transition-colors hover:bg-[#E8E5DF] dark:bg-[#1D1D1D] dark:text-[#FFF4E6] dark:hover:bg-[#333333] whitespace-nowrap"
              >
                <QrCode className="h-4 w-4" />
                QR-код
              </button>
            </div>
          </div>

          <div className="mt-6 border-t border-[#292929]/8 pt-5 dark:border-[#FFF4E6]/10">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#292929] dark:text-[#FFF4E6]">
                Категории <span className="font-normal opacity-55">· {sortedCategories.length} разделов</span>
              </span>
              <button
                type="button"
                onClick={() => setShowCategoryManager((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E58A45] hover:underline"
              >
                <FolderPlus className="h-3.5 w-3.5" />
                {showCategoryManager ? 'Готово' : 'Управлять'}
              </button>
            </div>

            {showCategoryManager ? (
              <div className="space-y-2">
                <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                  {sortedCategories.map((cat, idx) => (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-1 rounded-xl bg-[#F3F2EF] px-2.5 py-1.5 text-xs dark:bg-[#1D1D1D]"
                    >
                      {editingCategoryId === cat.id ? (
                        <div className="flex flex-1 items-center gap-1">
                          <input
                            type="text"
                            value={editingCategoryName}
                            onChange={(e) => setEditingCategoryName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveCategoryRename(cat.id);
                              if (e.key === 'Escape') setEditingCategoryId(null);
                            }}
                            autoFocus
                            className="w-full rounded bg-white px-2 py-1 text-xs text-[#292929] focus:outline-none dark:bg-[#262626] dark:text-[#FFF4E6]"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveCategoryRename(cat.id)}
                            aria-label="Сохранить категорию"
                            className="flex h-6 w-6 items-center justify-center rounded bg-[#E58A45] text-white"
                          >
                            <Check className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <>
                          <span className="truncate font-medium">{cat.name}</span>
                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveCategory(cat.id, -1)}
                              aria-label="Вверх"
                              className="p-1 opacity-60 hover:opacity-100 disabled:opacity-25"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === sortedCategories.length - 1}
                              onClick={() => handleMoveCategory(cat.id, 1)}
                              aria-label="Вниз"
                              className="p-1 opacity-60 hover:opacity-100 disabled:opacity-25"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategoryId(cat.id);
                                setEditingCategoryName(cat.name);
                              }}
                              aria-label="Переименовать"
                              className="p-1 opacity-60 hover:text-[#E58A45] hover:opacity-100"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            {sortedCategories.length > 1 && (
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat.id)}
                                aria-label="Удалить категорию"
                                className="p-1 opacity-60 hover:text-red-500 hover:opacity-100"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddCategory();
                    }}
                    placeholder="Новая категория..."
                    className="min-w-0 flex-1 rounded-xl border border-[#292929]/12 bg-[#F3F2EF] px-3 py-1.5 text-xs focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D]"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="rounded-xl bg-[#E58A45] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#D47934]"
                  >
                    Добавить
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5">
                {sortedCategories.slice(0, 3).map((cat) => {
                  const catDishes = menu.dishes.filter((d) => d.categoryId === cat.id);
                  const activeCount = catDishes.filter((d) => d.isAvailable).length;
                  const isSelected = selectedCategory === cat.id;

                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(isSelected ? 'all' : cat.id)}
                      className={`rounded-2xl border p-3 text-left transition-colors ${
                        isSelected
                          ? 'border-[#E58A45] bg-[#FFF4E6] dark:bg-[#E58A45]/15'
                          : 'border-[#292929]/6 bg-[#F8F7F5] hover:border-[#292929]/20 dark:border-[#FFF4E6]/8 dark:bg-[#1D1D1D]'
                      }`}
                    >
                      <div className="truncate text-xs font-semibold text-[#292929] dark:text-[#FFF4E6]">
                        {cat.name}
                      </div>
                      <div className="tabular-nums mt-1.5 text-sm font-bold text-[#292929] dark:text-[#FFF4E6]">
                        {catDishes.length}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-[#E58A45]">
                        {activeCount > 0 ? `${activeCount} в наличии` : 'Нет в меню'}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Column 2: 2x2 KPI Cards with Orange Hero Card */}
        <div className="grid grid-cols-2 gap-4 lg:col-span-4">
          <button
            type="button"
            onClick={() => setAvailabilityFilter('available')}
            className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#EE924B] to-[#DE7B32] p-5 text-left text-white shadow-sm transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-white/90">В наличии</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                <Eye className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-bold">{stats.available}</div>
              <div className="mt-1 text-xs text-white/85">Открыты для гостей</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAvailabilityFilter(availabilityFilter === 'stopped' ? 'all' : 'stopped')}
            className="flex flex-col justify-between rounded-3xl border border-[#292929]/6 bg-white p-5 text-left transition-transform hover:-translate-y-0.5 dark:border-[#FFF4E6]/10 dark:bg-[#262626]"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#292929]/65 dark:text-[#FFF4E6]/65">
                Стоп-лист
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F2EF] text-[#292929] dark:bg-[#1D1D1D] dark:text-[#FFF4E6]">
                <EyeOff className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-bold text-[#292929] dark:text-[#FFF4E6]">
                {stats.stopped}
              </div>
              <div className="mt-1 text-xs text-[#292929]/55 dark:text-[#FFF4E6]/55">
                {stats.stopped > 0 ? 'Скрыты из QR' : 'Всё в наличии'}
              </div>
            </div>
          </button>

          <div className="flex flex-col justify-between rounded-3xl border border-[#292929]/6 bg-white p-5 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#292929]/65 dark:text-[#FFF4E6]/65">
                Всего блюд
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F2EF] text-[#292929] dark:bg-[#1D1D1D] dark:text-[#FFF4E6]">
                <UtensilsCrossed className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-3xl font-bold text-[#292929] dark:text-[#FFF4E6]">
                {stats.total}
              </div>
              <div className="mt-1 text-xs text-[#292929]/55 dark:text-[#FFF4E6]/55">
                В {stats.categories} разделах
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-[#292929]/6 bg-white p-5 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#292929]/65 dark:text-[#FFF4E6]/65">
                Макс. цена
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F2EF] text-xs font-bold text-[#E58A45] dark:bg-[#1D1D1D]">
                {menu.restaurant.currency}
              </span>
            </div>
            <div className="mt-4">
              <div className="tabular-nums text-2xl font-bold text-[#292929] dark:text-[#FFF4E6]">
                {new Intl.NumberFormat('ru-RU').format(stats.maxPrice)}
              </div>
              <div className="mt-1 text-xs text-[#292929]/55 dark:text-[#FFF4E6]/55">
                Флагманская позиция
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Category Pill-Bar Chart (mirrors Profit & Loss visual) */}
        <div className="flex flex-col justify-between rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626] lg:col-span-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#292929] dark:text-[#FFF4E6]">
                Наличие по разделам
              </h2>
              <p className="mt-0.5 text-xs text-[#292929]/55 dark:text-[#FFF4E6]/55">
                Распределение активных позиций
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-medium text-[#292929]/70 dark:text-[#FFF4E6]/70">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#E58A45]" />
                Есть
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#292929] dark:bg-[#FFF4E6]/35" />
                Стоп
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-44 items-end justify-between gap-2.5 pt-2">
            {chartCategories.items.map((col) => {
              const availPct = Math.round((col.avail / chartCategories.maxTotal) * 100);
              const stoppedPct = Math.round((col.stopped / chartCategories.maxTotal) * 100);
              const isSelected = selectedCategory === col.id;

              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => setSelectedCategory(isSelected ? 'all' : col.id)}
                  title={`${col.fullName}: ${col.avail} в наличии, ${col.stopped} в стоп-листе`}
                  className="group flex h-full flex-1 flex-col items-center justify-end gap-2 focus:outline-none"
                >
                  <div className="flex h-32 w-full max-w-[34px] flex-col justify-end gap-1">
                    {col.avail > 0 && (
                      <div
                        style={{ height: `${Math.max(18, availPct)}%` }}
                        className={`w-full rounded-lg transition-opacity ${
                          isSelected
                            ? 'bg-[#D47934]'
                            : 'bg-[#E58A45] group-hover:opacity-85'
                        }`}
                      />
                    )}
                    {col.stopped > 0 && (
                      <div
                        style={{ height: `${Math.max(16, stoppedPct)}%` }}
                        className="w-full rounded-lg bg-[#292929] dark:bg-[#FFF4E6]/35"
                      />
                    )}
                    {col.total === 0 && (
                      <div className="h-3 w-full rounded-lg bg-[#F3F2EF] dark:bg-[#1D1D1D]" />
                    )}
                  </div>
                  <span
                    className={`truncate text-[11px] font-medium ${
                      isSelected
                        ? 'font-bold text-[#E58A45]'
                        : 'text-[#292929]/55 dark:text-[#FFF4E6]/55'
                    }`}
                  >
                    {col.shortName}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Bento Row: Left Progress + Quick Cards | Right Live Menu Table */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-4">
          <div className="rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#292929] dark:text-[#FFF4E6]">
                Готовность карточек блюд
              </h2>
              <span className="tabular-nums text-xs font-semibold text-[#E58A45]">
                {completenessPct}%
              </span>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-[#F3F2EF] dark:bg-[#1D1D1D]">
              <div
                style={{ width: `${completenessPct}%` }}
                className="h-full rounded-full bg-[#E58A45] transition-all duration-300"
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-[#292929]/60 dark:text-[#FFF4E6]/60">
              <span>
                <strong className="tabular-nums text-[#292929] dark:text-[#FFF4E6]">
                  {stats.completeCount}
                </strong>{' '}
                с фото и составом
              </span>
              <span className="tabular-nums">из {stats.total}</span>
            </div>
          </div>

          <div className="rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#292929] dark:text-[#FFF4E6]">
                Быстрый доступ
              </h2>
              <button
                type="button"
                onClick={onOpenQrStudio}
                className="text-xs font-semibold text-[#E58A45] hover:underline"
              >
                Открыть QR
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenQrStudio}
                className="flex h-36 flex-col justify-between rounded-2xl bg-[#292929] p-4 text-left text-white transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-white/70">QR-стенд</span>
                  <QrCode className="h-4 w-4 text-[#E58A45]" />
                </div>
                <div>
                  <div className="truncate text-sm font-bold">{menu.restaurant.name}</div>
                  <div className="mt-0.5 text-[11px] text-white/65">Печать и SVG</div>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenGuestPreview}
                className="flex h-36 flex-col justify-between rounded-2xl bg-gradient-to-br from-[#EE924B] to-[#DE7B32] p-4 text-left text-white transition-transform hover:-translate-y-0.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-white/85">Витрина</span>
                  <UtensilsCrossed className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold">Меню гостя</div>
                  <div className="mt-0.5 text-[11px] text-white/85">Фильтры и расчёт</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Live Menu Table (mirrors Recent Activities clean table) */}
        <div className="rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626] lg:col-span-8">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-bold text-[#292929] dark:text-[#FFF4E6]">
              Позиции меню
            </h2>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:w-52 sm:flex-none">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#292929]/45 dark:text-[#FFF4E6]/45" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск блюда..."
                  className="h-9 w-full rounded-full border border-[#292929]/12 bg-[#F8F7F5] pl-8 pr-3 text-xs text-[#292929] placeholder-[#292929]/45 focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6] dark:placeholder-[#FFF4E6]/40"
                />
              </div>

              <select
                aria-label="Фильтр по категории"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="h-9 rounded-full border border-[#292929]/12 bg-[#F8F7F5] px-3 text-xs font-medium text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              >
                <option value="all">Все категории</option>
                {sortedCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Фильтр по наличию"
                value={availabilityFilter}
                onChange={(e) =>
                  setAvailabilityFilter(e.target.value as 'all' | 'available' | 'stopped')
                }
                className="h-9 rounded-full border border-[#292929]/12 bg-[#F8F7F5] px-3 text-xs font-medium text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              >
                <option value="all">Любой статус</option>
                <option value="available">В наличии</option>
                <option value="stopped">Стоп-лист</option>
              </select>
            </div>
          </div>

          {filteredDishes.length === 0 ? (
            <div className="rounded-2xl bg-[#F8F7F5] p-10 text-center dark:bg-[#1D1D1D]">
              <p className="text-sm font-semibold text-[#292929] dark:text-[#FFF4E6]">
                Блюда не найдены
              </p>
              <p className="mt-1 text-xs text-[#292929]/60 dark:text-[#FFF4E6]/60">
                Сбросьте фильтры или добавьте новую позицию в меню.
              </p>
              <button
                type="button"
                onClick={() => {
                  setEditingDish(null);
                  setModalOpen(true);
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#E58A45] px-4 py-2 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Добавить блюдо
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#292929]/8 bg-[#F8F7F5] text-[11px] font-semibold text-[#292929]/60 dark:border-[#FFF4E6]/10 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]/60">
                    <th className="rounded-l-xl px-3 py-2.5">Блюдо</th>
                    <th className="px-3 py-2.5">Раздел</th>
                    <th className="px-3 py-2.5">Цена ({menu.restaurant.currency})</th>
                    <th className="px-3 py-2.5">Статус</th>
                    <th className="rounded-r-xl px-3 py-2.5 text-right">Действия</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#292929]/6 text-sm dark:divide-[#FFF4E6]/8">
                  {filteredDishes.map((dish) => {
                    const draftVal = priceDrafts[dish.id] ?? String(dish.price);
                    const catName = categoryNameMap.get(dish.categoryId) ?? 'Меню';

                    return (
                      <tr
                        key={dish.id}
                        className={`transition-colors hover:bg-[#F8F7F5]/80 dark:hover:bg-[#1D1D1D]/60 ${
                          !dish.isAvailable ? 'opacity-65' : ''
                        }`}
                      >
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-14 shrink-0 overflow-hidden rounded-xl">
                              <DishImage
                                src={dish.imageUrl}
                                alt={dish.name}
                                className={!dish.isAvailable ? 'grayscale' : ''}
                              />
                            </div>
                            <div className="min-w-0 max-w-[230px]">
                              <div className="truncate font-semibold text-[#292929] dark:text-[#FFF4E6]">
                                {dish.name}
                              </div>
                              <div className="mt-0.5 truncate text-[11px] text-[#292929]/55 dark:text-[#FFF4E6]/55">
                                {MEAT_LABELS[dish.meatType]} · {SPICE_LABELS[dish.spiceLevel]} · {dish.weight}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 py-3 text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75 whitespace-nowrap">
                          {catName}
                        </td>

                        <td className="px-3 py-3">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStepPrice(dish, -5000)}
                              aria-label="Уменьшить цену на 5000"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#292929]/12 text-xs font-semibold text-[#292929] hover:bg-[#F3F2EF] dark:border-[#FFF4E6]/15 dark:text-[#FFF4E6] dark:hover:bg-[#333333]"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min={0}
                              step={500}
                              aria-label={`Цена ${dish.name}`}
                              value={draftVal}
                              onChange={(e) =>
                                setPriceDrafts((prev) => ({
                                  ...prev,
                                  [dish.id]: e.target.value,
                                }))
                              }
                              onBlur={() => commitInlinePrice(dish)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') e.currentTarget.blur();
                              }}
                              className="tabular-nums h-7 w-24 rounded-lg border border-[#292929]/12 bg-[#F8F7F5] px-2 text-right font-mono text-xs font-bold text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                            />
                            <button
                              type="button"
                              onClick={() => handleStepPrice(dish, 5000)}
                              aria-label="Увеличить цену на 5000"
                              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#292929]/12 text-xs font-semibold text-[#292929] hover:bg-[#F3F2EF] dark:border-[#FFF4E6]/15 dark:text-[#FFF4E6] dark:hover:bg-[#333333]"
                            >
                              +
                            </button>
                          </div>
                        </td>

                        <td className="px-3 py-3 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(dish.id)}
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                              dish.isAvailable
                                ? 'bg-[#E58A45]/15 text-[#B9621F] hover:bg-[#E58A45]/25 dark:text-[#E58A45]'
                                : 'bg-[#292929] text-white hover:bg-[#3A3A3A] dark:bg-[#FFF4E6]/15 dark:text-[#FFF4E6]'
                            }`}
                          >
                            {dish.isAvailable ? (
                              <>
                                <Eye className="h-3 w-3" />
                                В наличии
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3 w-3" />
                                Стоп-лист
                              </>
                            )}
                          </button>
                        </td>

                        <td className="px-3 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingDish(dish);
                                setModalOpen(true);
                              }}
                              aria-label={`Редактировать ${dish.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#292929]/65 transition-colors hover:bg-[#F3F2EF] hover:text-[#292929] dark:text-[#FFF4E6]/65 dark:hover:bg-[#333333] dark:hover:text-[#FFF4E6]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            {confirmDeleteDishId === dish.id ? (
                              <button
                                type="button"
                                onClick={() => handleDeleteDish(dish.id)}
                                className="rounded-lg bg-red-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-700"
                              >
                                Удалить?
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteDishId(dish.id)}
                                aria-label={`Удалить ${dish.name}`}
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#292929]/55 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-[#FFF4E6]/55 dark:hover:bg-red-950/40 dark:hover:text-red-400"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <DishModal
        isOpen={modalOpen}
        dish={editingDish}
        categories={sortedCategories}
        currency={menu.restaurant.currency}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveDish}
      />
    </div>
  );
}
