"use client";
import discountStarIcon from "@/shared/assets/icons/discount-star.png";
import Image from "next/image";
import LocationPicker from "@/features/location/components/LocationPicker";
import { Cart } from "@/features/cart/components/Cart";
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
      max-[482px]:hidden
    "
    >
      <div
        className=" flex justify-between items-center text-[14px] min-w-0
        max-[1150px]:justify-center
      "
      >
        <div
          className="flex items-center 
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
          <p>Получите 5% скидки на ваш первый заказ по промокоду:</p>
          <span className="underline text-secondary font-bold cursor-pointer">
            ORDER5
          </span>
        </div>
        <LocationPicker className="max-[1150px]:hidden" />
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
          <Cart />
          <Link href={accountUrl}>
            <LoginIcon />
          </Link>
        </div>
      </div>
      {/* <Cart /> */}
    </section>
  );
}
