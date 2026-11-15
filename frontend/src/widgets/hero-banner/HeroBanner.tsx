"use client";

import useEmblaCarousel from "embla-carousel-react";

import Button from "@/shared/ui/Button";
import Heading from "@/shared/ui/Heading";
import Input from "@/shared/ui/Input";
import Image from "next/image";
import HeroCard from "./HeroCard";
import NumberTwoIcon from "@/shared/ui/icons/NumberTwoIcon";
import NumberOneIcon from "@/shared/ui/icons/NumberOneIcon";
import NumberThreeIcon from "@/shared/ui/icons/NumberThreeIcon";

export default function HeroBanner() {
  const [emblaRef] = useEmblaCarousel({
    align: "start",
    containScroll: "trimSnaps",
  });
  return (
    <section
      className="layout-bottom w-full h-137 rounded-2xl bg-secondBackground  text-white relative flex flex-col justify-center pl-15 
			max-[1291px]:pl-0
      max-[520px]:h-100
		"
    >
      <div
        className="flex w-1/2 flex-col justify-center pl-15 
			max-[1291px]:w-full 
			max-[1291px]:items-center
			max-[1291px]:pl-0
			"
      >
        <div className="mb-15">
          <p
            className="pb-6
					max-[1291px]:text-center
          max-[760px]:text-[18px]
					text-xl
          px-4
					"
          >
            Заказывайте еду из ресторанов, еду на вынос и продукты.
          </p>
          <Heading
            level="h1"
            className="text-6xl font-bold
					  max-[1291px]:text-center
            max-[760px]:text-5xl
            max-[520px]:text-3xl
					"
          >
            Еда, которую
            <br />
            <p className="text-secondary mt-5">хочется заказать!</p>
          </Heading>
        </div>
      </div>
      <div
        className="px-5 max-[1291px]:flex justify-center gap-10 scrollbar-hide *:shrink-0 
			 max-[986px]:*:max-w-full
    	 max-[700px]:*:max-w-full
			 overflow-x-auto
			 
			"
      >
        <Image
          src="/ImageHeroBanner2.png"
          width={805}
          height={500}
          className="absolute left-140 bottom-0 z-10 
					max-[1940px]:left-[14%]
					max-[1735px]:left-[20%]
					max-[1440px]:hidden
					
					"
          alt="Попробуй еду"
        />
        <Image
          src="/ImageHeroBanner.png"
          width={465}
          height={541}
          className="absolute left-230 bottom-0 z-15
					max-[1940px]:left-[44%]
					max-[1735px]:hidden
					"
          alt="Попробуй еду"
        />
        <Image
          src="/OrangeBlock.png"
          width={626}
          height={465}
          className="absolute right-0 bottom-0 z-10 h-125 
					max-[1291px]:hidden
					"
          alt="Попробуй еду"
        />
        {/* DESKTOP */}
        <div className="max-[1291px]:hidden">
          <div className="absolute right-35 top-25 z-20">
            <NumberOneIcon className="absolute -top-13 right-5 max-[1291px]:hidden" />
            <HeroCard title="Заказ принят!" description="Ресторан получил ваш заказ и скоро начнёт готовить." />
          </div>

          <div className="absolute right-25 top-65 z-20">
            <NumberTwoIcon className="absolute -top-13 right-5 max-[1291px]:hidden" />
            <HeroCard title="Ваш заказ готовится" description="Повара уже колдуют над вашим блюдом!" />
          </div>

          <div className="absolute right-30 top-105 z-20">
            <NumberThreeIcon className="absolute -top-13 right-5 max-[1291px]:hidden" />
            <HeroCard title="Курьер уже в пути!" description="Совсем скоро вкусный заказ будет у вас." />
          </div>
        </div>

        {/* CARD SLIDER MOBILE*/}
        <div
          ref={emblaRef}
          className="max-[986px]:overflow-hidden "
        >
          <div className="flex gap-5 w-full">
            <div
              className="absolute right-35 top-25 z-20
				max-[1291px]:static
				"
            >
              <NumberOneIcon
                className="absolute -top-13 right-5
					max-[1291px]:hidden
					"
              />
              <HeroCard title="Заказ принят!" description="Ресторан получил ваш заказ и скоро начнёт готовить." />
            </div>
            <div
              className="absolute right-25 top-65 z-20
					max-[1291px]:static
					
				"
            >
              <NumberTwoIcon
                className="absolute -top-13 right-5
					max-[1291px]:hidden
					"
              />
              <HeroCard title="Ваш заказ готовится" description="Повара уже колдуют над вашим блюдом!" />
            </div>
            <div
              className="absolute right-30 top-105 z-20
					max-[1291px]:static
					
				"
            >
              <NumberThreeIcon
                className="absolute -top-13 right-5
					max-[1291px]:hidden
					"
              />
              <HeroCard title="Курьер уже в пути!" description="Совсем скоро вкусный заказ будет у вас." />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
