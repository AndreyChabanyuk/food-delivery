type Props = {
  width?: number
  height?: number
  color?: string
  className?: string
}

export default function ArrowBurgerIcon({
  width = 24,
  height = 24,
  color = "#111",
  className,
}:Props) {
  return (
    <svg
      width={width}
      height={height}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M9 5L16 12L9 19"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}