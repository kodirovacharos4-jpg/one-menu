import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Check, Upload, X } from 'lucide-react';
import { STUDIO_DISH_GALLERY } from '../data/defaultMenu.ts';
import type { Dish, MeatType, MenuCategory, SpiceLevel } from '../types/menu.ts';
import { MEAT_LABELS, SPICE_LABELS } from '../types/menu.ts';
import { createId } from '../utils/format.ts';
import { DishImage } from './DishImage.tsx';

interface DishModalProps {
  isOpen: boolean;
  dish: Dish | null;
  categories: MenuCategory[];
  currency: string;
  onClose: () => void;
  onSave: (dish: Dish) => void;
}

export function DishModal({
  isOpen,
  dish,
  categories,
  currency,
  onClose,
  onSave,
}: DishModalProps) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [price, setPrice] = useState('45000');
  const [weight, setWeight] = useState('300 г');
  const [description, setDescription] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [meatType, setMeatType] = useState<MeatType>('beef');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('none');
  const [imageUrl, setImageUrl] = useState(STUDIO_DISH_GALLERY[0].url);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isPopular, setIsPopular] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    if (dish) {
      setName(dish.name);
      setCategoryId(dish.categoryId);
      setPrice(String(dish.price));
      setWeight(dish.weight);
      setDescription(dish.description);
      setIngredients(dish.ingredients);
      setMeatType(dish.meatType);
      setSpiceLevel(dish.spiceLevel);
      setImageUrl(dish.imageUrl);
      setIsAvailable(dish.isAvailable);
      setIsPopular(dish.isPopular);
    } else {
      setName('');
      setCategoryId(categories[0]?.id ?? '');
      setPrice('45000');
      setWeight('300 г');
      setDescription('');
      setIngredients('');
      setMeatType('beef');
      setSpiceLevel('none');
      setImageUrl(STUDIO_DISH_GALLERY[0].url);
      setIsAvailable(true);
      setIsPopular(false);
    }
  }, [isOpen, dish, categories]);

  if (!isOpen) return null;

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg('');

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMsg('Поддерживаются только изображения JPG, PNG или WEBP.');
      return;
    }
    if (file.size > 2.5 * 1024 * 1024) {
      setErrorMsg('Максимальный размер фотографии — 2.5 МБ.');
      return;
    }

    setUploading(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Ошибка чтения файла'));
        reader.readAsDataURL(file);
      });

      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          mimeType: file.type,
          base64,
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setErrorMsg(data.error ?? 'Не удалось загрузить фотографию');
      } else {
        setImageUrl(data.url);
      }
    } catch {
      setErrorMsg('Ошибка сети при загрузке фотографии.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMsg('Введите название блюда.');
      return;
    }
    const parsedPrice = Number(price.replace(/\s+/g, ''));
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErrorMsg('Укажите корректную цену.');
      return;
    }

    onSave({
      id: dish?.id ?? createId('dish'),
      categoryId: categoryId || (categories[0]?.id ?? 'cat-hot'),
      name: trimmedName,
      description: description.trim(),
      ingredients: ingredients.trim(),
      price: Math.round(parsedPrice),
      weight: weight.trim() || '250 г',
      imageUrl,
      meatType,
      spiceLevel,
      isAvailable,
      isPopular,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#292929]/10 bg-white p-6 text-[#292929] shadow-2xl dark:border-[#FFF4E6]/15 dark:bg-[#262626] dark:text-[#FFF4E6]">
        <div className="mb-5 flex items-center justify-between border-b border-[#292929]/8 pb-4 dark:border-[#FFF4E6]/10">
          <h2 id="dish-modal-title" className="text-xl font-bold">
            {dish ? 'Редактировать блюдо' : 'Новое блюдо'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#292929]/60 transition-colors hover:bg-[#F3F2EF] dark:text-[#FFF4E6]/70 dark:hover:bg-[#333333]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Название блюда
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например, Плов по-самаркандски"
                maxLength={90}
                className="w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] placeholder-[#292929]/35 focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Категория
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                  Цена ({currency})
                </label>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                  Выход / вес
                </label>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="350 г"
                  maxLength={32}
                  className="w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Тип мяса / основа
              </label>
              <select
                value={meatType}
                onChange={(e) => setMeatType(e.target.value as MeatType)}
                className="w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              >
                {(Object.keys(MEAT_LABELS) as MeatType[]).map((key) => (
                  <option key={key} value={key}>
                    {MEAT_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Острота
              </label>
              <select
                value={spiceLevel}
                onChange={(e) => setSpiceLevel(e.target.value as SpiceLevel)}
                className="w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              >
                {(Object.keys(SPICE_LABELS) as SpiceLevel[]).map((key) => (
                  <option key={key} value={key}>
                    {SPICE_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Описание для гостя
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={320}
                placeholder="Аппетитное описание подачи и вкуса блюда..."
                className="w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] placeholder-[#292929]/35 focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Состав (через запятую)
              </label>
              <input
                type="text"
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                maxLength={240}
                placeholder="говядина, рис, морковь, специи, свежая зелень"
                className="w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 py-2.5 text-sm text-[#292929] placeholder-[#292929]/35 focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
              />
            </div>
          </div>

          <div className="space-y-3 border-t border-[#292929]/8 pt-4 dark:border-[#FFF4E6]/10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#292929]/75 dark:text-[#FFF4E6]/75">
                Фотография блюда
              </span>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFF4E6] px-3.5 py-1.5 text-xs font-semibold text-[#B9621F] transition-colors hover:bg-[#E58A45]/20 disabled:opacity-50 dark:bg-[#E58A45]/15 dark:text-[#E58A45]"
                >
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? 'Загрузка...' : 'Загрузить с устройства'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
              {STUDIO_DISH_GALLERY.map((item) => {
                const selected = imageUrl === item.url;
                return (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => setImageUrl(item.url)}
                    className={`group relative overflow-hidden rounded-xl border text-left transition-all ${
                      selected
                        ? 'border-[#E58A45] ring-2 ring-[#E58A45]/60'
                        : 'border-[#292929]/12 opacity-75 hover:opacity-100 dark:border-[#FFF4E6]/15'
                    }`}
                    title={item.label}
                  >
                    <DishImage src={item.url} alt={item.label} aspectClassName="aspect-[4/3]" />
                    {selected && (
                      <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#E58A45] text-white">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {imageUrl.startsWith('/uploads/') && (
              <div className="flex items-center gap-3 rounded-xl border border-[#E58A45]/30 bg-[#F8F7F5] p-2.5 dark:bg-[#1D1D1D]">
                <DishImage
                  src={imageUrl}
                  alt={name || 'Загруженное фото'}
                  className="w-20 shrink-0 rounded-lg"
                />
                <div className="text-xs text-[#292929]/80 dark:text-[#FFF4E6]/80">
                  Используется загруженная фотография заведения
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-[#292929]/8 pt-4 dark:border-[#FFF4E6]/10">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="h-4 w-4 accent-[#E58A45]"
              />
              В наличии (показывать гостям)
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={isPopular}
                onChange={(e) => setIsPopular(e.target.checked)}
                className="h-4 w-4 accent-[#E58A45]"
              />
              Рекомендация шефа
            </label>
          </div>

          {errorMsg && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2 text-xs text-red-700 dark:bg-red-950/50 dark:text-red-200">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#F3F2EF] px-5 py-2.5 text-xs font-semibold text-[#292929] transition-colors hover:bg-[#E8E5DF] dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#292929] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#3A3A3A] dark:bg-[#E58A45] dark:text-[#292929]"
            >
              {dish ? 'Сохранить блюдо' : 'Добавить в меню'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
