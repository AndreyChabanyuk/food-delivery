"use client";
import LogoIcon from "@/shared/ui/icons/LogoIcon";
import { Menu } from "@/shared/ui/Menu";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import TopBar from "../topbar/TopBar";
import InputSearch from "@/shared/ui/InputSearch";
import Link from "next/link";
import BurgerMenu from "./BurgerButton";
import { ModalWindow } from "@/shared/ui/ModalWindow";
import { useEffect, useRef, useState } from "react";
import Button from "@/shared/ui/Button";
import CloseIcon from "@/shared/ui/icons/CloseIcon";
import MenuShow from "@/shared/ui/icons/BurgerMenu/MenuShow";
import LoginIcon from "@/shared/ui/icons/LoginIcon";
import { Cart } from "@/features/cart/components/Cart";
import { useCatalogSearchStore } from "@/features/search/store/search.store";

export default function Header() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const searchQuery = useCatalogSearchStore((state) => state.query);
  const setSearchQuery = useCatalogSearchStore((state) => state.setQuery);
  const previousPathname = useRef(pathname);
  const isNavigatingToSearch = useRef(false);
  const activeSection = searchParams.get("section") || "faq";
  const currentQuery = searchParams.toString();
  const currentUrl = `${pathname}${currentQuery ? `?${currentQuery}` : ""}`;
  const accountUrl = `/authorization/login?next=${encodeURIComponent(currentUrl)}`;
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (pathname === '/') isNavigatingToSearch.current = false;
    if (previousPathname.current === '/' && pathname !== '/') {
      setSearchQuery('');
    }
    previousPathname.current = pathname;
  }, [pathname, setSearchQuery]);

  const toggleModal = (act: boolean) => {
    setIsOpen(act);
  };

  const navLinks = [
    {
      id: "restaurants",
      href: "/restaurants",
      label: "Обзор меню",
    },
  ];

  const navLinksBurger = [
    {
      id: "restaurants",
      href: "/restaurants",
      label: "Обзор меню",
      icon: <MenuShow className="max-[482px]:w-10 max-[482px]:h-10" width={50} height={50}/>
    },
    {
      id: "login",
      href: accountUrl,
      label: "Личный кабинет",
      icon: <LoginIcon className="max-[482px]:w-10 max-[482px]:h-10" width={50} height={50}/>
    },
  ];
  return (
    <>
      <header
        className="fixed z-100000 bg-[#F1F1F1] pb-5 rounded-b-2xl w-full
        max-[1330px]:pb-3
        max-[900px]:pb-2
    "
      >
        <TopBar />
        <div
          className="flex items-center px-6
          min-w-0 
          max-[1330px]:px-4
          max-[1330px]:gap-3
          max-[1150px]:justify-between
          max-[900px]:px-3
          max-[900px]:gap-2
          max-[482px]:gap-0
          "
        >
          <Link
            className="
            shrink-0
            max-[1330px]:scale-90
            max-[900px]:scale-75
            max-[900px]:origin-left
          "
            href="/"
          >
            <LogoIcon
              className="
              max-[700px]:w-25
              max-[482px]:w-15
          "
            />
          </Link>
          <InputSearch
            value={searchQuery}
            maxLength={80}
            onChange={(value) => {
              setSearchQuery(value);
              if (pathname !== '/' && !isNavigatingToSearch.current) {
                isNavigatingToSearch.current = true;
                router.push('/');
              }
            }}
            placeholder="Введите название..."
            classNameInput="border-none outline-none h-12.5 max-[900px]:h-10 max-[900px]:placeholder:text-[12px]
          max-[550px]:placeholder:text-[9px]
          max-[350px]:placeholder:text-[8px]
          "
            className="flex-1 min-w-0 border border-gray-300 bg-[#e9e7e7] rounded-2xl ml-5 
          max-[900px]:rounded-xl 
          
          "
          />
          <Menu
            items={navLinks}
            variant="main"
            activeValue={activeSection}
            useCurrentPath
            className="max-[1150px]:hidden"
          />
          <Cart />
          <div
            className="hidden max-[1150px]:block shrink-0
          
        "
          >
            <BurgerMenu onClick={() => toggleModal(true)} />
          </div>
          {/*  <div className="ml-10">
          <AuthButton />
        </div> */}
        </div>
      </header>
      <ModalWindow
        classNameSection="!pt-0"
        className="bg-white p-7 border rounded-3xl w-[calc(100vw-2rem)] lg:max-w-2xl xl:max-w-3xl h-[90vh] overflow-y-auto"
        open={isOpen}
      >
        <section className="flex flex-col gap-20 ">
          <div className="flex justify-between ">
            <LogoIcon
              className="
                w-35.5
                h-10
              "
            />
            <Button onClick={() => toggleModal(false)} variant="zero">
              <CloseIcon className="w-8 h-8 bor cursor-pointer max-[482px]:w-6 max-[482px]:h-6" />
            </Button>
          </div>

          <Menu
            items={navLinksBurger}
            variant="burger"
            activeValue={activeSection}
            useCurrentPath
            onItemClick={() => toggleModal(false)}
          />
          {/* <ul className="flex flex-col gap-5 justify-center items-center ">
            <li className="flex items-center p-5 bg-secondGrey w-full">
              <MenuShow />
              Обзор меню
            </li>
            <li>Корзина</li>
            <li>Личный кабинет</li>
            <li>Сменить адрес</li>
          </ul> */}
        </section>
      </ModalWindow>
    </>
  );
}
