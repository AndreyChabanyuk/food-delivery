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
      width={56}
      height={56}
      sizes="56px"
      className="size-14 shrink-0 object-contain"
    />
  );
}
