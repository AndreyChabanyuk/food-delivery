type Props = {
  width?: number
  height?: number
  className?: string
  color?: string
}

export default function CartBasketIcon({className, width = 35, height = 35}: Props) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width={width} height={height} className={className}>
      <g
        fill="none"
        stroke="#111"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13 17h7l4 20h24l4-14H22" />
        <path d="M25 37h23" />
        <circle cx="28" cy="45" r="2.7" />
        <circle cx="47" cy="45" r="2.7" />
      </g>
    </svg>
  );
}
