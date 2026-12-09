import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Clock,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { CartItem, Dish, MeatType, MenuData, SpiceLevel } from '../types/menu.ts';
import { MEAT_LABELS, SPICE_LABELS } from '../types/menu.ts';
import { formatPrice } from '../utils/format.ts';
import { DishImage } from './DishImage.tsx';

interface GuestMenuViewProps {
  menu: MenuData;
  tableNumber: string;
  isStandaloneGuestMode: boolean;
  onExitStandaloneGuest?: () => void;
}

export function GuestMenuView({
  menu,
  tableNumber,
  isStandaloneGuestMode,
  onExitStandaloneGuest,
}: GuestMenuViewProps) {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [meatFilter, setMeatFilter] = useState<MeatType | 'all'>('all');
  const [spiceFilter, setSpiceFilter] = useState<SpiceLevel | 'all'>('all');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [includeServiceFee, setIncludeServiceFee] = useState(true);

  const template = menu.restaurant.template;
  const isCreamTheme = template === 'cream-bistro';
  const isEditorial = template === 'editorial-minimal';

  const shellClass = isCreamTheme
    ? 'bg-[#FFF4E6] text-[#292929]'
    : isEditorial
      ? 'bg-[#1F1F1F] text-[#FFF4E6]'
      : 'bg-[#292929] text-[#FFF4E6]';

  const cardClass = isCreamTheme
    ? 'bg-white text-[#292929] border-[#292929]/10 shadow-sm'
    : isEditorial
      ? 'bg-[#292929] text-[#FFF4E6] border-[#FFF4E6]/10'
      : 'bg-[#FFF4E6] text-[#292929] border-transparent shadow-lg';

  const inputSurfaceClass = isCreamTheme
    ? 'bg-white text-[#292929] border-[#292929]/15 placeholder-[#292929]/45'
    : 'bg-[#1F1F1F] text-[#FFF4E6] border-[#FFF4E6]/15 placeholder-[#FFF4E6]/45';

  const sortedCategories = useMemo(
    () => [...menu.categories].sort((a, b) => a.order - b.order),
    [menu.categories]
  );

  const visibleDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menu.dishes.filter((dish) => {
      if (menu.restaurant.hideUnavailableInGuest && !dish.isAvailable) return false;
      if (activeCategory !== 'all' && dish.categoryId !== activeCategory) return false;
      if (meatFilter !== 'all' && dish.meatType !== meatFilter) return false;
      if (spiceFilter !== 'all' && dish.spiceLevel !== spiceFilter) return false;
      if (q) {
        const hay = `${dish.name} ${dish.ingredients} ${dish.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    menu.dishes,
    menu.restaurant.hideUnavailableInGuest,
    activeCategory,
    meatFilter,
    spiceFilter,
    searchQuery,
  ]);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of sortedCategories) map.set(c.id, c.name);
    return map;
  }, [sortedCategories]);

  const cartQuantityMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cart) map.set(item.dishId, item.quantity);
    return map;
  }, [cart]);

  const cartSummary = useMemo(() => {
    const dishById = new Map(menu.dishes.map((d) => [d.id, d]));
    const items = cart
      .map((item) => {
        const dish = dishById.get(item.dishId);
        if (!dish) return null;
        return { dish, quantity: item.quantity, lineTotal: dish.price * item.quantity };
      })
      .filter((x): x is { dish: Dish; quantity: number; lineTotal: number } => x !== null);

    const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => acc + i.lineTotal, 0);
    const feeRate = includeServiceFee ? menu.restaurant.serviceFeePercent : 0;
    const serviceFee = Math.round((subtotal * feeRate) / 100);
    const grandTotal = subtotal + serviceFee;

    return { items, totalCount, subtotal, serviceFee, feeRate, grandTotal };
  }, [cart, menu.dishes, includeServiceFee, menu.restaurant.serviceFeePercent]);

  function updateQuantity(dishId: string, delta: number) {
    setCart((prev) => {
      const existing = prev.find((i) => i.dishId === dishId);
      if (!existing) {
        if (delta <= 0) return prev;
        return [...prev, { dishId, quantity: delta }];
      }
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((i) => i.dishId !== dishId);
      }
      return prev.map((i) => (i.dishId === dishId ? { ...i, quantity: nextQty } : i));
    });
  }

  const activeFiltersCount = (meatFilter !== 'all' ? 1 : 0) + (spiceFilter !== 'all' ? 1 : 0);

  return (
    <div className={`min-h-screen pb-24 transition-colors duration-200 ${shellClass}`}>
      <div className="mx-auto max-w-[1200px] px-4 pt-6 sm:px-6 lg:px-8">
        <header className="border-b border-current/10 pb-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#E58A45]">
                <span>ONE MENU</span>
                {tableNumber && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>Стол № {tableNumber}</span>
                  </>
                )}
              </div>
              <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight sm:text-5xl">
                {menu.restaurant.name}
              </h1>
              {menu.restaurant.tagline && (
                <p className="mt-2 text-sm leading-relaxed opacity-75 sm:text-base">
                  {menu.restaurant.tagline}
                </p>
              )}
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs opacity-65">
                {menu.restaurant.address && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#E58A45]" />
                    {menu.restaurant.address}
                  </span>
                )}
                {menu.restaurant.hours && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#E58A45]" />
                    {menu.restaurant.hours}
                  </span>
                )}
              </div>
            </div>

            {cartSummary.totalCount > 0 && (
              <button
                type="button"
                onClick={() => setCalculatorOpen(true)}
                className="hidden items-center gap-3 rounded-xl bg-[#E58A45] px-4 py-2.5 text-sm font-semibold text-[#292929] transition-colors hover:bg-[#D47934] sm:inline-flex"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Расчёт заказа</span>
                <span className="tabular-nums font-mono text-xs font-bold">
                  {formatPrice(cartSummary.grandTotal, menu.restaurant.currency)}
                </span>
              </button>
            )}
          </div>
        </header>

        <div className="sticky top-0 z-20 -mx-4 border-b border-current/10 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
          style={{
            backgroundColor: isCreamTheme
              ? 'rgba(255, 244, 230, 0.92)'
              : isEditorial
                ? 'rgba(31, 31, 31, 0.92)'
                : 'rgba(41, 41, 41, 0.92)',
          }}
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                  activeCategory === 'all'
                    ? 'bg-[#E58A45] text-[#292929]'
                    : 'border border-current/15 opacity-80 hover:opacity-100'
                }`}
              >
                Все меню
              </button>
              {sortedCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap ${
                    activeCategory === cat.id
                      ? 'bg-[#E58A45] text-[#292929]'
                      : 'border border-current/15 opacity-80 hover:opacity-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 md:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-45" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск блюда или состава..."
                  className={`h-10 w-full rounded-xl border pl-9 pr-3 text-sm focus:border-[#E58A45] focus:outline-none ${inputSurfaceClass}`}
                />
              </div>

              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                aria-expanded={filtersOpen}
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  filtersOpen || activeFiltersCount > 0
                    ? 'border-[#E58A45] bg-[#E58A45]/15 text-[#E58A45]'
                    : 'border-current/15 opacity-80 hover:opacity-100'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Фильтры{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}</span>
              </button>
            </div>
          </div>

          {filtersOpen && (
            <div className="mt-3 flex flex-col gap-3 border-t border-current/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs opacity-60">Основа:</span>
                {(['all', 'beef', 'lamb', 'poultry', 'fish', 'meatless'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMeatFilter(m)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      meatFilter === m
                        ? 'bg-[#E58A45] text-[#292929]'
                        : 'border border-current/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {m === 'all' ? 'Любая' : MEAT_LABELS[m]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs opacity-60">Острота:</span>
                {(['all', 'none', 'medium', 'hot'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSpiceFilter(s)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      spiceFilter === s
                        ? 'bg-[#E58A45] text-[#292929]'
                        : 'border border-current/15 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {s === 'all' ? 'Любая' : SPICE_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <main className="mt-8">
          {visibleDishes.length === 0 ? (
            <div className="rounded-2xl border border-current/10 p-12 text-center">
              <p className="font-display text-2xl font-bold">Подходящие блюда не найдены</p>
              <p className="mt-2 text-sm opacity-70">
                Попробуйте сбросить фильтры по остроте, типу мяса или изменить поисковый запрос.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('all');
                  setMeatFilter('all');
                  setSpiceFilter('all');
                  setSearchQuery('');
                }}
                className="mt-5 rounded-xl bg-[#E58A45] px-5 py-2.5 text-sm font-semibold text-[#292929]"
              >
                Показать всё меню
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDishes.map((dish) => {
                const qty = cartQuantityMap.get(dish.id) ?? 0;
                const catName = categoryNameMap.get(dish.categoryId) ?? '';
                const unavailable = !dish.isAvailable;

                return (
                  <article
                    key={dish.id}
                    className={`group flex flex-col overflow-hidden rounded-2xl border transition-transform duration-200 hover:-translate-y-0.5 ${cardClass} ${
                      unavailable ? 'opacity-60' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedDish(dish)}
                      className="block w-full text-left focus:outline-none"
                    >
                      <DishImage src={dish.imageUrl} alt={dish.name} aspectClassName="aspect-[4/3]" />
                    </button>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs opacity-60">
                        <span>{catName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{MEAT_LABELS[dish.meatType]}</span>
                        {dish.spiceLevel !== 'none' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#E58A45] opacity-100">
                              {SPICE_LABELS[dish.spiceLevel]}
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{dish.weight}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedDish(dish)}
                        className="mt-1.5 text-left"
                      >
                        <h2 className="font-display text-xl font-bold leading-snug transition-colors group-hover:text-[#E58A45]">
                          {dish.name}
                        </h2>
                      </button>

                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed opacity-75">
                        {dish.ingredients || dish.description}
                      </p>

                      <div className="mt-auto flex items-center justify-between gap-3 border-t border-current/10 pt-4">
                        <div className="tabular-nums font-mono text-lg font-bold">
                          {formatPrice(dish.price, menu.restaurant.currency)}
                        </div>

                        {unavailable ? (
                          <span className="text-xs font-medium opacity-70">
                            Временно нет
                          </span>
                        ) : qty > 0 ? (
                          <div className="inline-flex items-center gap-1 rounded-xl bg-[#292929] p-1 text-[#FFF4E6]">
                            <button
                              type="button"
                              onClick={() => updateQuantity(dish.id, -1)}
                              aria-label={`Убрать ${dish.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg transition-colors hover:bg-[#363636]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="tabular-nums min-w-[24px] text-center font-mono text-xs font-bold">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(dish.id, 1)}
                              aria-label={`Добавить ещё ${dish.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E58A45] text-[#292929] transition-colors hover:bg-[#D47934]"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => updateQuantity(dish.id, 1)}
                            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#E58A45] px-4 text-xs font-semibold text-[#292929] transition-colors hover:bg-[#D47934] whitespace-nowrap"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            В расчёт
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-current/10 pt-6 text-xs opacity-60">
          <span>ONE MENU · Весь вкус заведения в одном QR</span>
          {isStandaloneGuestMode && onExitStandaloneGuest && (
            <button
              type="button"
              onClick={onExitStandaloneGuest}
              className="underline underline-offset-4 hover:opacity-100"
            >
              Режим администратора
            </button>
          )}
        </footer>
      </div>

      {cartSummary.totalCount > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 mx-auto max-w-md sm:left-auto sm:right-6 sm:w-full">
          <button
            type="button"
            onClick={() => setCalculatorOpen(true)}
            className="flex h-14 w-full items-center justify-between rounded-2xl bg-[#E58A45] px-5 text-[#292929] shadow-2xl transition-transform active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="h-5 w-5" />
              <div className="text-left">
                <div className="text-xs font-semibold">
                  Расчёт заказа · {cartSummary.totalCount} поз.
                </div>
                <div className="tabular-nums font-mono text-sm font-bold">
                  {formatPrice(cartSummary.grandTotal, menu.restaurant.currency)}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold">
              Открыть
              <ChevronRight className="h-4 w-4" />
            </span>
          </button>
        </div>
      )}

      {selectedDish && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedDish(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#FFF4E6] text-[#292929] shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <DishImage src={selectedDish.imageUrl} alt={selectedDish.name} aspectClassName="aspect-[4/3]" />
              <button
                type="button"
                onClick={() => setSelectedDish(null)}
                aria-label="Закрыть карточку блюда"
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#292929]/80 text-[#FFF4E6] backdrop-blur-sm transition-colors hover:bg-[#292929]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#292929]/65">
                <span>{categoryNameMap.get(selectedDish.categoryId)}</span>
                <span aria-hidden="true">·</span>
                <span>{MEAT_LABELS[selectedDish.meatType]}</span>
                <span aria-hidden="true">·</span>
                <span>{SPICE_LABELS[selectedDish.spiceLevel]}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedDish.weight}</span>
              </div>

              <h3 className="mt-2 font-display text-2xl font-bold text-[#292929]">
                {selectedDish.name}
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-[#292929]/80">
                {selectedDish.description}
              </p>

              {selectedDish.ingredients && (
                <div className="mt-4 border-t border-[#292929]/10 pt-4">
                  <div className="text-xs font-semibold text-[#292929]/60">Состав</div>
                  <p className="mt-1 text-sm text-[#292929]/85">
                    {selectedDish.ingredients}
                  </p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#292929]/10 pt-5">
                <div className="tabular-nums font-mono text-2xl font-bold text-[#292929]">
                  {formatPrice(selectedDish.price, menu.restaurant.currency)}
                </div>
                {selectedDish.isAvailable ? (
                  <button
                    type="button"
                    onClick={() => {
                      updateQuantity(selectedDish.id, 1);
                      setSelectedDish(null);
                    }}
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#E58A45] px-5 text-sm font-semibold text-[#292929] transition-colors hover:bg-[#D47934]"
                  >
                    <Plus className="h-4 w-4" />
                    Добавить в расчёт
                  </button>
                ) : (
                  <span className="text-sm font-medium text-[#292929]/60">
                    Нет в наличии
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {calculatorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setCalculatorOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-3xl bg-[#FFF4E6] text-[#292929] shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#292929]/10 px-6 py-4">
              <div>
                <h3 className="font-display text-xl font-bold">
                  Предварительный расчёт
                </h3>
                <p className="text-xs text-[#292929]/65">
                  Соберите блюда, чтобы сразу видеть итоговую сумму счёта
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCalculatorOpen(false)}
                aria-label="Закрыть расчёт"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#292929]/70 hover:bg-[#292929]/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
              {cartSummary.items.map(({ dish, quantity, lineTotal }) => (
                <div
                  key={dish.id}
                  className="flex items-center justify-between gap-3 border-b border-[#292929]/10 pb-3 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold">{dish.name}</div>
                    <div className="tabular-nums mt-0.5 font-mono text-xs text-[#292929]/65">
                      {formatPrice(dish.price, menu.restaurant.currency)} × {quantity}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-lg border border-[#292929]/15 bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(dish.id, -1)}
                        aria-label={`Уменьшить ${dish.name}`}
                        className="flex h-8 w-8 items-center justify-center text-[#292929] hover:bg-[#292929]/5"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-nums min-w-[24px] text-center font-mono text-xs font-bold">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(dish.id, 1)}
                        aria-label={`Увеличить ${dish.name}`}
                        className="flex h-8 w-8 items-center justify-center text-[#292929] hover:bg-[#292929]/5"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="tabular-nums min-w-[84px] text-right font-mono text-sm font-bold">
                      {formatPrice(lineTotal, menu.restaurant.currency)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-[#292929]/10 bg-white/60 px-6 py-5 sm:rounded-b-3xl">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-[#292929]/75">
                  <span>Блюда и напитки</span>
                  <span className="tabular-nums font-mono">
                    {formatPrice(cartSummary.subtotal, menu.restaurant.currency)}
                  </span>
                </div>

                {menu.restaurant.serviceFeePercent > 0 && (
                  <label className="flex cursor-pointer items-center justify-between text-[#292929]/75">
                    <span className="inline-flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={includeServiceFee}
                        onChange={(e) => setIncludeServiceFee(e.target.checked)}
                        className="h-4 w-4 accent-[#E58A45]"
                      />
                      Обслуживание ({menu.restaurant.serviceFeePercent}%)
                    </span>
                    <span className="tabular-nums font-mono">
                      {formatPrice(cartSummary.serviceFee, menu.restaurant.currency)}
                    </span>
                  </label>
                )}

                <div className="flex items-baseline justify-between border-t border-[#292929]/10 pt-3">
                  <span className="font-display text-lg font-bold">Итого</span>
                  <span className="tabular-nums font-mono text-xl font-bold text-[#292929]">
                    {formatPrice(cartSummary.grandTotal, menu.restaurant.currency)}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCart([]);
                    setCalculatorOpen(false);
                  }}
                  className="h-11 rounded-xl border border-[#292929]/20 px-4 text-xs font-semibold text-[#292929]/80 hover:bg-[#292929]/5"
                >
                  Очистить
                </button>
                <button
                  type="button"
                  onClick={() => setCalculatorOpen(false)}
                  className="h-11 flex-1 rounded-xl bg-[#E58A45] px-5 text-sm font-semibold text-[#292929] hover:bg-[#D47934]"
                >
                  Вернуться к меню
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
