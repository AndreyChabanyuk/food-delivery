"use client";
import Button from "@/shared/ui/Button";
import LocationIcon from "@/shared/ui/icons/LocationIcon";
import Link from "next/link";

type Props = {
  className?: string;
};

export default function LocationPicker({ className }: Props) {
  return (
    <section className={`flex justify-between items-center mr-5 ${className}`}>
      <Button className="cursor-pointer flex justify-between items-center" variant="zero">
        <LocationIcon />
        <p className="font-semibold ml-5 mr-2">
          Воронцовский бульвар 16к1, Мурино
        </p>
      </Button>
    </section>
  );
}
