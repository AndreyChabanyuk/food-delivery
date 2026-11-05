import Image from "next/image";

type Props = {
  name: string;
  image: string;
};

export function RestaurantLogoIcon({ name, image }: Props) {
  return (
    <span className="flex size-[100px] shrink-0 items-center justify-center rounded-2xl border border-gray-100 bg-white p-2">
      <Image
        src={image}
        alt={`${name} логотип`}
        width={100}
        height={100}
        sizes="84px"
        className="size-full object-contain"
      />
    </span>
  );
}
