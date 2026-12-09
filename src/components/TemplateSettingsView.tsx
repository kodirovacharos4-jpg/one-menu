import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import type { MenuData, RestaurantProfile, TemplateId } from '../types/menu.ts';
import { TEMPLATE_LABELS } from '../types/menu.ts';

interface TemplateSettingsViewProps {
  menu: MenuData;
  onUpdateMenu: (next: MenuData) => void;
  onResetMenu: () => Promise<void>;
}

export function TemplateSettingsView({
  menu,
  onUpdateMenu,
  onResetMenu,
}: TemplateSettingsViewProps) {
  const [form, setForm] = useState<RestaurantProfile>(menu.restaurant);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setForm(menu.restaurant);
  }, [menu.restaurant]);

  function handleSelectTemplate(templateId: TemplateId) {
    const updated: RestaurantProfile = {
      ...form,
      template: templateId,
    };
    setForm(updated);
    onUpdateMenu({
      ...menu,
      restaurant: updated,
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onUpdateMenu({
      ...menu,
      restaurant: {
        ...form,
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        address: form.address.trim(),
        hours: form.hours.trim(),
        currency: form.currency.trim() || 'сум',
      },
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  }

  async function handleConfirmReset() {
    setResetting(true);
    try {
      await onResetMenu();
      setConfirmReset(false);
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="space-y-6 pb-10">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#292929] sm:text-3xl dark:text-[#FFF4E6]">
          Шаблон и настройки заведения
        </h1>
        <p className="mt-1 text-sm text-[#292929]/60 dark:text-[#FFF4E6]/65">
          Выберите оформление витрины для гостей и настройте реквизиты вашего кафе или ресторана.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
          <h2 className="text-base font-bold text-[#292929] dark:text-[#FFF4E6]">
            1. Шаблон меню для гостей
          </h2>
          <p className="mt-1 text-xs text-[#292929]/60 dark:text-[#FFF4E6]/60">
            Переключение применяется ко всем QR-ссылкам моментально
          </p>

          <div className="mt-5 grid gap-3.5">
            {(Object.keys(TEMPLATE_LABELS) as TemplateId[]).map((tplId) => {
              const info = TEMPLATE_LABELS[tplId];
              const active = form.template === tplId;

              const previewColors =
                tplId === 'gourmet-dark'
                  ? { bg: 'bg-[#292929]', card: 'bg-[#FFF4E6]', bar: 'bg-[#292929]' }
                  : tplId === 'cream-bistro'
                    ? { bg: 'bg-[#FFF4E6]', card: 'bg-white', bar: 'bg-[#292929]' }
                    : { bg: 'bg-[#1F1F1F]', card: 'bg-[#292929]', bar: 'bg-[#FFF4E6]' };

              return (
                <button
                  key={tplId}
                  type="button"
                  onClick={() => handleSelectTemplate(tplId)}
                  className={`flex items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all ${
                    active
                      ? 'border-[#E58A45] bg-[#FFF4E6]/60 ring-1 ring-[#E58A45] dark:bg-[#E58A45]/10'
                      : 'border-[#292929]/10 bg-[#F8F7F5] hover:border-[#292929]/25 dark:border-[#FFF4E6]/10 dark:bg-[#1D1D1D]'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-16 w-24 shrink-0 flex-col justify-between rounded-xl border border-[#292929]/15 p-2 ${previewColors.bg}`}
                    >
                      <div className="h-2 w-10 rounded-full bg-[#E58A45]" />
                      <div className={`rounded-md p-1.5 ${previewColors.card}`}>
                        <div className={`h-1.5 w-12 rounded-full opacity-70 ${previewColors.bar}`} />
                      </div>
                    </div>

                    <div>
                      <div className="text-sm font-bold text-[#292929] dark:text-[#FFF4E6]">
                        {info.title}
                      </div>
                      <div className="mt-0.5 text-xs text-[#292929]/65 dark:text-[#FFF4E6]/65">
                        {info.subtitle}
                      </div>
                    </div>
                  </div>

                  {active && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E58A45] text-white">
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
          <h2 className="text-base font-bold text-[#292929] dark:text-[#FFF4E6]">
            2. Профиль заведения
          </h2>
          <p className="mt-1 text-xs text-[#292929]/60 dark:text-[#FFF4E6]/60">
            Отображается в шапке QR-меню и на печатных тейбл-тентах
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Название заведения
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                maxLength={80}
                className="h-11 w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Подзаголовок / кухня
              </label>
              <input
                type="text"
                value={form.tagline}
                onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                maxLength={140}
                className="h-11 w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                  Адрес
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  maxLength={120}
                  className="h-11 w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                  Часы работы
                </label>
                <input
                  type="text"
                  value={form.hours}
                  onChange={(e) => setForm({ ...form, hours: e.target.value })}
                  maxLength={80}
                  className="h-11 w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                  Валюта цен
                </label>
                <select
                  value={form.currency}
                  onChange={(e) => setForm({ ...form, currency: e.target.value })}
                  className="h-11 w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                >
                  <option value="сум">Узбекский сум (сум)</option>
                  <option value="₽">Российский рубль (₽)</option>
                  <option value="₸">Тенге (₸)</option>
                  <option value="$">Доллар ($)</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                  Обслуживание в калькуляторе (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={30}
                  value={form.serviceFeePercent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      serviceFeePercent: Math.max(0, Math.min(30, Number(e.target.value) || 0)),
                    })
                  }
                  className="tabular-nums h-11 w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#292929]/10 bg-[#F8F7F5] p-3.5 text-sm text-[#292929] dark:border-[#FFF4E6]/10 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]">
              <input
                type="checkbox"
                checked={form.hideUnavailableInGuest}
                onChange={(e) =>
                  setForm({ ...form, hideUnavailableInGuest: e.target.checked })
                }
                className="h-4 w-4 accent-[#E58A45]"
              />
              <span>Полностью скрывать блюда из стоп-листа в меню гостя</span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#292929] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#3A3A3A] dark:bg-[#E58A45] dark:text-[#292929]"
              >
                {savedNotice ? (
                  <>
                    <Check className="h-4 w-4" />
                    Настройки сохранены
                  </>
                ) : (
                  'Сохранить настройки'
                )}
              </button>

              {confirmReset ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={handleConfirmReset}
                    className="h-10 rounded-full bg-red-600 px-4 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                  >
                    {resetting ? 'Сброс...' : 'Подтвердить сброс'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="h-10 rounded-full border border-[#292929]/20 px-4 text-xs font-medium text-[#292929]/75 dark:border-[#FFF4E6]/20 dark:text-[#FFF4E6]/75"
                  >
                    Отмена
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#F3F2EF] px-4 text-xs font-medium text-[#292929]/75 transition-colors hover:text-[#292929] dark:bg-[#1D1D1D] dark:text-[#FFF4E6]/75"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Сбросить демо-меню
                </button>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
