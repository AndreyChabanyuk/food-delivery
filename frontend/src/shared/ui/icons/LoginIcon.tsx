import { cn } from "@/utils/utils";

type Props = {
  width?: number
  height?: number
  className?: string
  color?: string
}

export default function LoginIcon({className, width = 35, height = 35}:Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={width} height={height} className={cn('cursor-pointer',className)}>
      <g
        fill="none"
        stroke="#111"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="32" cy="21" r="7.5" />
        <path d="M13 44c1.5-7 8-11 19-11s17.5 4 19 11" />
      </g>
    </svg>
  );
}
