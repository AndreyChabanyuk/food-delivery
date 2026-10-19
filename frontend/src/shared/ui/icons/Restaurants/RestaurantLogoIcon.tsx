import Image from "next/image";

type Props = {
  name: string;
  image: string;
};

export function RestaurantLogoIcon({ name, image }: Props) {
  return (
    <Image
      src={image}
      alt={`${name} логотип`}
      width={56}
      height={56}
      sizes="56px"
      className="size-14 shrink-0 rounded-xl object-cover"
    />
  );
}
