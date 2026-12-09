import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ExternalLink, Printer } from 'lucide-react';
import type { MenuData } from '../types/menu.ts';

interface QrStudioViewProps {
  menu: MenuData;
  onOpenGuestWithTable: (tableNumber: string) => void;
}

export function QrStudioView({ menu, onOpenGuestWithTable }: QrStudioViewProps) {
  const [tableNumber, setTableNumber] = useState<string>('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [qrSvg, setQrSvg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const guestUrl = useMemo(() => {
    const base = typeof window !== 'undefined' ? window.location.origin : '';
    const params = new URLSearchParams({ mode: 'guest' });
    const trimmedTable = tableNumber.trim();
    if (trimmedTable) {
      params.set('table', trimmedTable);
    }
    return `${base}/?${params.toString()}`;
  }, [tableNumber]);

  useEffect(() => {
    let cancelled = false;
    async function generateQr() {
      try {
        const [pngUrl, svgStr] = await Promise.all([
          QRCode.toDataURL(guestUrl, {
            width: 640,
            margin: 2,
            color: {
              dark: '#292929',
              light: '#FFF4E6',
            },
            errorCorrectionLevel: 'M',
          }),
          QRCode.toString(guestUrl, {
            type: 'svg',
            margin: 2,
            color: {
              dark: '#292929',
              light: '#FFF4E6',
            },
            errorCorrectionLevel: 'M',
          }),
        ]);
        if (!cancelled) {
          setQrDataUrl(pngUrl);
          setQrSvg(svgStr);
        }
      } catch (err) {
        console.error('QR generation failed', err);
      }
    }
    generateQr();
    return () => {
      cancelled = true;
    };
  }, [guestUrl]);

  function handleDownloadPng() {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    const suffix = tableNumber.trim() ? `-table-${tableNumber.trim()}` : '';
    link.download = `one-menu-${menu.restaurant.id}${suffix}.png`;
    link.click();
  }

  function handleDownloadSvg() {
    if (!qrSvg) return;
    const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const suffix = tableNumber.trim() ? `-table-${tableNumber.trim()}` : '';
    link.download = `one-menu-${menu.restaurant.id}${suffix}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(guestUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const isDarkTent = menu.restaurant.template !== 'cream-bistro';

  return (
    <div className="space-y-6 pb-10">
      <div className="no-print">
        <h1 className="text-2xl font-bold tracking-tight text-[#292929] sm:text-3xl dark:text-[#FFF4E6]">
          QR-код заведения и тейбл-тент
        </h1>
        <p className="mt-1 text-sm text-[#292929]/60 dark:text-[#FFF4E6]/65">
          QR-код всегда ведёт на актуальное меню. При изменении цен перепечатывать наклейки не нужно.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_400px]">
        <div className="no-print space-y-5">
          <div className="rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
            <h2 className="text-base font-bold text-[#292929] dark:text-[#FFF4E6]">
              Настройка ссылки и номера стола
            </h2>
            <p className="mt-1 text-xs text-[#292929]/60 dark:text-[#FFF4E6]/60">
              Сформируйте общий QR-код или отдельный код для конкретного столика.
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-[180px_1fr]">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/70 dark:text-[#FFF4E6]/75">
                  Номер стола
                </label>
                <input
                  type="text"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value.slice(0, 12))}
                  placeholder="Например, 5"
                  className="tabular-nums h-11 w-full rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3.5 text-sm text-[#292929] placeholder-[#292929]/35 focus:border-[#E58A45] focus:outline-none dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D] dark:text-[#FFF4E6]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#292929]/70 dark:text-[#FFF4E6]/75">
                  Ссылка для гостей
                </label>
                <div className="flex h-11 items-center gap-2 rounded-xl border border-[#292929]/12 bg-[#F8F7F5] px-3 dark:border-[#FFF4E6]/15 dark:bg-[#1D1D1D]">
                  <span className="truncate font-mono text-xs text-[#292929]/80 dark:text-[#FFF4E6]/80">
                    {guestUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="ml-auto inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-[#292929] shadow-xs transition-colors hover:bg-[#FFF4E6] dark:bg-[#262626] dark:text-[#FFF4E6]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#E58A45]" />
                        Скопировано
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Копировать
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {['', '1', '2', '3', '4', '5', 'VIP'].map((preset) => (
                <button
                  key={preset || 'all'}
                  type="button"
                  onClick={() => setTableNumber(preset)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    tableNumber === preset
                      ? 'bg-[#292929] text-white dark:bg-[#E58A45] dark:text-[#292929]'
                      : 'bg-[#F3F2EF] text-[#292929]/75 hover:text-[#292929] dark:bg-[#1D1D1D] dark:text-[#FFF4E6]/75'
                  }`}
                >
                  {preset ? `Стол № ${preset}` : 'Общее меню'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#292929]/6 bg-white p-6 dark:border-[#FFF4E6]/10 dark:bg-[#262626]">
            <h2 className="text-base font-bold text-[#292929] dark:text-[#FFF4E6]">
              Экспорт и печать
            </h2>
            <p className="mt-1 text-xs text-[#292929]/60 dark:text-[#FFF4E6]/60">
              Скачайте векторный SVG для типографии, PNG для соцсетей или распечатайте готовый тент.
            </p>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={!qrDataUrl}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#E58A45] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#D47934] disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Скачать PNG
              </button>
              <button
                type="button"
                onClick={handleDownloadSvg}
                disabled={!qrSvg}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#292929] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#3A3A3A] disabled:opacity-50 dark:bg-[#1D1D1D] whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                Скачать SVG
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F3F2EF] px-5 text-xs font-semibold text-[#292929] transition-colors hover:bg-[#E8E5DF] dark:bg-[#1D1D1D] dark:text-[#FFF4E6] whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                Распечатать тент
              </button>
              <button
                type="button"
                onClick={() => onOpenGuestWithTable(tableNumber.trim())}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-[#E58A45]/40 bg-[#FFF4E6] px-5 text-xs font-semibold text-[#B9621F] transition-colors hover:bg-[#E58A45]/15 dark:bg-[#E58A45]/10 dark:text-[#E58A45] whitespace-nowrap"
              >
                <ExternalLink className="h-4 w-4" />
                Проверить меню гостя
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <div
            className={`print-only-card w-full max-w-[380px] rounded-3xl border p-8 text-center shadow-lg ${
              isDarkTent
                ? 'border-[#292929]/15 bg-[#292929] text-[#FFF4E6]'
                : 'border-[#292929]/12 bg-[#FFF4E6] text-[#292929]'
            }`}
          >
            <div className="text-xs font-bold tracking-widest text-[#E58A45]">
              ONE MENU
            </div>
            <h3 className="font-serif-menu mt-2 text-2xl font-bold leading-tight">
              {menu.restaurant.name}
            </h3>
            <p className="mt-1.5 text-xs opacity-70">
              Весь вкус заведения в одном QR
            </p>

            <div className="mx-auto mt-6 inline-block rounded-2xl bg-[#FFF4E6] p-4 shadow-md ring-1 ring-[#292929]/10">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt={`QR-код меню ${menu.restaurant.name}`}
                  className="h-52 w-52 object-contain"
                />
              ) : (
                <div className="flex h-52 w-52 items-center justify-center text-xs text-[#292929]/60">
                  Генерация QR...
                </div>
              )}
            </div>

            <div className="mt-6 space-y-1">
              <div className="text-sm font-semibold">
                {tableNumber.trim()
                  ? `Стол № ${tableNumber.trim()}`
                  : 'Наведите камеру телефона'}
              </div>
              <p className="text-xs opacity-65">
                Актуальные цены, фотографии и состав блюд
              </p>
            </div>

            <div className="mt-6 border-t border-current/10 pt-4 text-[11px] opacity-55">
              {menu.restaurant.address}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
