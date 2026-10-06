type Props = {
  width?: number
  height?: number
  className?: string
  color?: string
}

export default function LocationIcon({
  className,
  width = 24,
  height = 24,
  color = "#111",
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
        d="M12 21C12 21 19 14.8 19 9.5C19 5.91 15.87 3 12 3C8.13 3 5 5.91 5 9.5C5 14.8 12 21 12 21Z"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <circle
        cx="12"
        cy="9.5"
        r="2.5"
        stroke={color}
        strokeWidth="1.2"
      />
    </svg>
  );
}