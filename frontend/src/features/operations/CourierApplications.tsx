'use client';

import type { CourierApplication } from './api';

const transportNames: Record<CourierApplication['transport'], string> = {
  FOOT: 'Пешком',
  BICYCLE: 'Велосипед',
  SCOOTER: 'Самокат',
  CAR: 'Автомобиль',
};

export function CourierApplications({
  applications,
  busy,
  review,
}: {
  applications: CourierApplication[];
  busy: boolean;
  review: (id: string, status: 'APPROVED' | 'REJECTED') => void;
}) {
  return (
    <div className="mt-8 border-t border-gray-200 pt-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Заявки на работу курьером</h3>
          <p className="text-sm text-gray-500">Одобрение автоматически откроет доступ в кабинет курьера.</p>
        </div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-800">{applications.length}</span>
      </div>
      {applications.length === 0 ? (
        <p className="rounded-xl bg-gray-50 p-5 text-sm text-gray-600">Новых заявок пока нет.</p>
      ) : (
        <ul className="space-y-3">
          {applications.map((application) => (
            <li key={application.id} className="rounded-xl border border-gray-200 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h4 className="font-semibold">{application.fullName}</h4>
                  <p className="text-sm text-gray-600">{application.phone} · {application.user?.email}</p>
                  <p className="mt-2 text-sm">{application.city} · {transportNames[application.transport]}</p>
                  {application.experience && <p className="mt-1 text-sm text-gray-600">Опыт: {application.experience}</p>}
                  {application.comment && <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">{application.comment}</p>}
                  <p className="mt-2 text-xs text-gray-400">Отправлена {new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(application.createdAt))}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" disabled={busy} onClick={() => review(application.id, 'APPROVED')} className="cursor-pointer rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Одобрить</button>
                  <button type="button" disabled={busy} onClick={() => review(application.id, 'REJECTED')} className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 disabled:cursor-not-allowed disabled:opacity-50">Отклонить</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
