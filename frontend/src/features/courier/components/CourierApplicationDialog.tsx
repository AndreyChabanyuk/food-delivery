'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CourierApplicationForm } from './CourierApplicationForm';

export function CourierApplicationDialog() {
  const router = useRouter();
  const dialogRef = useRef<HTMLElement>(null);
  const close = useCallback(() => router.back(), [router]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const dialog = dialogRef.current;
    const focusable = () =>
      dialog?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
    focusable()?.[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items?.length) {
        event.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [close]);

  return (
    <div className="fixed inset-0 z-[1000000] flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px] sm:p-8">
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Анкета курьера"
        className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl sm:max-h-[calc(100dvh-4rem)]"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Закрыть окно"
          className="absolute right-4 top-4 z-10 flex size-10 items-center justify-center rounded-full bg-gray-100 text-3xl leading-none text-gray-700 transition hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
        >
          ×
        </button>
        <CourierApplicationForm />
      </section>
    </div>
  );
}
