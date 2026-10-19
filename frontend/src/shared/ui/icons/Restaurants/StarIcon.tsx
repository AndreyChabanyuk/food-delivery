type Props = { className?: string };

export function StarIcon({ className = "size-3.5" }: Props) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      width={14}
      height={14}
      fill="currentColor"
      className={className}
    >
      <path d="m10 1.7 2.55 5.17 5.7.83-4.13 4.02.98 5.68L10 14.72l-5.1 2.68.98-5.68L1.75 7.7l5.7-.83L10 1.7Z" />
    </svg>
  );
}
