import Image from "next/image";

type Props = {
  image: string;
};

export function CategoryIcon({ image }: Props) {
  return (
    <Image
      src={image}
      alt=""
      aria-hidden="true"
      width={84}
      height={84}
      sizes="84px"
      className="size-[84px] shrink-0 object-contain"
    />
  );
}
