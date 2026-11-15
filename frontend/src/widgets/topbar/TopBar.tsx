"use client";
import discountStarIcon from "@/shared/assets/icons/discount-star.png";
import Image from "next/image";
import LocationPicker from "@/features/location/components/LocationPicker";
import InputSelect from "@/shared/ui/InputSelect";
import LoginIcon from "@/shared/ui/icons/LoginIcon";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export default function TopBar() {
  const languages = ["RU", "ENG"];
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = searchParams.toString();
  const currentUrl = `${pathname}${currentQuery ? `?${currentQuery}` : ""}`;
  const accountUrl = `/authorization/login?next=${encodeURIComponent(currentUrl)}`;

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
          <span className="shrink-0 underline text-secondary font-bold cursor-pointer">
            ORDER5
          </span>
        </div>
        <LocationPicker className="ml-2 mr-0 min-w-0 max-w-[42%] shrink justify-end max-[640px]:max-w-none max-[640px]:ml-0" />
        <div
          className="flex items-center gap-5
         max-[1150px]:hidden
        "
        >
          <InputSelect
            className="text-xl
             
            max-[1150px]:hidden"
            data={languages}
            defaultValue="RU"
          />
          <Link href={accountUrl}>
            <LoginIcon />
          </Link>
        </div>
      </div>
      {/* <Cart /> */}
    </section>
  );
}
