"use client";

import Heading from "@/shared/ui/Heading";
import { Menu } from "@/shared/ui/Menu";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { Faq, type ActiveTab } from "@/widgets/About/Faq";
import { WhoWeAre } from "./WhoWeAre";
import { Partner } from "./Partner";
import { Support } from "./Support";

export function About() {
  const searchParams = useSearchParams();

  const requestedTab = searchParams.get("tab");
  const activeTabs = [
    "how_work",
    "methods_pay",
    "track_order",
    "discounts",
    "area_work",
  ] as const satisfies readonly ActiveTab[];
  const activeTab: ActiveTab = activeTabs.includes(requestedTab as ActiveTab)
    ? (requestedTab as ActiveTab)
    : "how_work";

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (!tab) return;
    const timeout = window.setTimeout(() => {
        window.scrollTo({
          top: document.getElementById("how-it-works")?.offsetTop ?? 0,
          behavior: "smooth",
        });
      }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchParams]);
  const navLinks = [
    {
      id: "faq",
      href: "/?section=faq",
      label: "Частые вопросы",
      subsection: [
        {
          id: "how_work",
          href: "/?section=faq&tab=how_work",
          label: "Как данный сервис работает?",
        },
        {
          id: "methods_pay",
          href: "/?section=faq&tab=methods_pay",
          label: "Какие методы оплаты приняты?",
        },
        {
          id: "track_order",
          href: "/?section=faq&tab=track_order",
          label: "Могу ли я отследить заказ?",
        },
        {
          id: "discounts",
          href: "/?section=faq&tab=discounts",
          label: "Есть ли какие либо скидки или доступные акции?",
        },
        {
          id: "area_work",
          href: "/?section=faq&tab=area_work",
          label: "Работает ли сервис в моем регионе?",
        },
      ],
    },
    {
      id: "about",
      href: "/?section=about",
      label: "Кто мы",
    },
    {
      id: "partners",
      href: "/?section=partners",
      label: "Программа партнеров",
    },
    {
      id: "support",
      href: "/?section=support",
      label: "Помощь и поддержка",
    },
  ] as const;

  type ActiveSection = (typeof navLinks)[number]["id"];
  const section = searchParams.get("section");
  const activeSection: ActiveSection = navLinks.some(
    (item) => item.id === section,
  )
    ? (section as ActiveSection)
    : "faq";

  const currentSection = navLinks.find((item) =>
    item.href.includes(`section=${activeSection}`),
  );

  const sections: Record<ActiveSection, React.ReactNode> = {
    faq: <Faq section={currentSection} activeTab={activeTab} />,
    about: <WhoWeAre />,
    partners: <Partner />,
    support: <Support />,
  };

  return (
    <section
      id="how-it-works"
      className="mb-10  bg-secondGrey/30 p-4 sm:p-6 lg:p-10 xl:p-15"
    >
      <div className="mb-8 flex flex-col gap-4 lg:mb-12 lg:flex-row lg:items-center lg:justify-between">
        <Heading level="h2" className="mb-0 text-2xl font-bold sm:text-3xl">
          Узнай о нас больше!
        </Heading>
        <Menu
          items={navLinks}
          variant="third"
          activeValue={activeSection}
          className="w-full lg:w-auto"
        />
      </div>
      <section
        className=" flex
  			min-h-0
  			flex-col
			items-center
  			gap-6
 			 bg-secondBackground
  			p-4
 			 text-white
  			sm:gap-8
  			sm:p-6
 		    lg:min-h-148
  			lg:flex-row
  			lg:gap-10
  			lg:p-10"
      >
        <div className="min-w-0 w-full flex-1">{sections[activeSection]}</div>
      </section>
    </section>
  );
}
