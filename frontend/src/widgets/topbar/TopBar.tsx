"use client";
import discountStarIcon from "@/shared/assets/icons/discount-star.png";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import LocationPicker from "@/features/location/components/LocationPicker";
import LoginIcon from "@/shared/ui/icons/LoginIcon";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  FIRST_ORDER_PROMO_CODE,
  PENDING_PROMO_CODE_STORAGE_KEY,
} from "@/shared/constants/promotions";

export default function TopBar() {
  const [promoSaved, setPromoSaved] = useState(false);
  const promoNoticeTimer = useRef<number | null>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.toString();
  const currentUrl = `${pathname}${currentQuery ? `?${currentQuery}` : ""}`;
  const accountUrl = `/authorization/login?next=${encodeURIComponent(currentUrl)}`;

  useEffect(
    () => () => {
      if (promoNoticeTimer.current !== null) {
        window.clearTimeout(promoNoticeTimer.current);
      }
    },
    [],
  );

  function savePromoCode() {
    window.localStorage.setItem(
      PENDING_PROMO_CODE_STORAGE_KEY,
      FIRST_ORDER_PROMO_CODE,
    );
    setPromoSaved(true);
    if (promoNoticeTimer.current !== null) {
      window.clearTimeout(promoNoticeTimer.current);
    }
    promoNoticeTimer.current = window.setTimeout(
      () => setPromoSaved(false),
      6500,
    );
    void navigator.clipboard?.writeText(FIRST_ORDER_PROMO_CODE).catch(() => {});
  }

  return (
    <section
      className="text-[14px] px-6 w-full mt-3 mb-5
      max-[482px]:mt-2 max-[482px]:mb-2 max-[482px]:px-3
    "
    >
      <div
        className="flex justify-between items-center gap-4 text-[14px] min-w-0
        max-[1150px]:gap-3
        max-[640px]:gap-2
      "
      >
        <div
          className="flex min-w-0 flex-1 items-center
          max-[700px]:text-[12px]
        "
        >
          <Image
            className="mr-3
            max-[700px]:hidden
          "
            src={discountStarIcon}
            alt="Скидка"
          />
          <p className="max-[640px]:hidden">Получите 5% скидки на ваш первый заказ по промокоду:</p>
          <p className="hidden max-[640px]:inline">Скидка 5% —&nbsp;</p>
          <button
            type="button"
            onClick={savePromoCode}
            aria-label={`Сохранить промокод ${FIRST_ORDER_PROMO_CODE}`}
            className="shrink-0 cursor-pointer underline text-secondary font-bold"
          >
            {FIRST_ORDER_PROMO_CODE}
          </button>
        </div>
        <LocationPicker className="ml-2 mr-0 min-w-0 max-w-[42%] shrink justify-end max-[640px]:max-w-none max-[640px]:ml-0" />
        <div
          className="flex items-center gap-5
         max-[1150px]:hidden
        "
        >
          <Link href={accountUrl}>
            <LoginIcon />
          </Link>
        </div>
      </div>
      {/* <Cart /> */}
      {promoSaved && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[120] -translate-x-1/2 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-center text-sm font-medium text-green-800 shadow-lg"
        >
          Промокод сохранён. Добавьте товары — он будет доступен при оформлении.
        </div>
      )}
    </section>
  );
}
