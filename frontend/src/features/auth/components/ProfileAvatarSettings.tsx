"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent } from "react";
import type { CurrentUser } from "@/shared/api/auth";
import {
  useDeleteAvatar,
  useUploadAvatar,
} from "@/features/auth/api/useProfileAvatar";

const allowedImageTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

type ProfileAvatarSettingsProps = {
  user: CurrentUser;
};

export default function ProfileAvatarSettings({ user }: ProfileAvatarSettingsProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [formatError, setFormatError] = useState("");
  const [notice, setNotice] = useState("");
  const upload = useUploadAvatar();
  const remove = useDeleteAvatar();
  const isBusy = upload.isPending || remove.isPending;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const expectedMimeType = allowedImageTypes[extension];
    if (!expectedMimeType || (file.type && file.type !== expectedMimeType)) {
      setNotice("");
      setFormatError("Неверный формат изображения. Выберите JPG, PNG, SVG или WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice("");
      setFormatError("Размер изображения не должен превышать 5 МБ.");
      return;
    }

    upload.reset();
    remove.reset();
    setFormatError("");
    setNotice("");
    upload.mutate(file, {
      onSuccess: () => setNotice("Фото профиля обновлено."),
    });
  };

  const handleDelete = () => {
    upload.reset();
    remove.reset();
    setFormatError("");
    setNotice("");
    remove.mutate(undefined, {
      onSuccess: () => setNotice("Фото профиля удалено."),
    });
  };

  const error = formatError || upload.error?.message || remove.error?.message;

  return (
    <section className="flex flex-col gap-4 border-b border-gray-100 px-4 py-5 sm:flex-row sm:items-center sm:px-5">
      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-50 text-2xl font-semibold text-secondary">
        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt="Фото профиля"
            width={80}
            height={80}
            unoptimized
            className="size-full object-cover"
          />
        ) : (
          (user.name || user.email).slice(0, 1).toUpperCase()
        )}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-medium text-secondBackground">Фото профиля</h3>
        <p className="mt-1 text-sm text-gray-500">
          JPG, PNG, SVG или WebP, до 5 МБ. Фото загрузится сразу после выбора.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center rounded-xl bg-secondary px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 has-[:disabled]:cursor-wait has-[:disabled]:opacity-60">
            {isBusy ? "Загрузка…" : user.avatarUrl ? "Изменить фото" : "Загрузить фото"}
            <input
              ref={inputRef}
              type="file"
              accept=".jpg,.png,.svg,.webp,image/jpeg,image/png,image/svg+xml,image/webp"
              className="sr-only"
              disabled={isBusy}
              onChange={handleFileChange}
            />
          </label>
          {user.avatarUrl && (
            <button
              type="button"
              disabled={isBusy}
              onClick={handleDelete}
              className="cursor-pointer rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60"
            >
              Удалить фото
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mt-2 text-sm text-green-700">
            {notice}
          </p>
        )}
      </div>
    </section>
  );
}
