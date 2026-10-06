type Props = {
  onClick?: () => void;
};

export default function BurgerMenu({onClick}: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Открыть меню"
      className="flex flex-col justify-center gap-1.5 w-10 h-10
      max-[482px]:w-4
      max-[482px]:h-4
      max-[482px]:gap-1
      "
    >
      <span className="block w-7 h-0.5 bg-black rounded-full
      max-[482px]:w-4 
      max-[482px]:h-0.3
      " />
      <span className="
      max-[482px]:w-4 
      max-[482px]:h-0.3
      block w-7 h-0.5 bg-black rounded-full" />
      <span className="block w-7 h-0.5 bg-black rounded-full
      max-[482px]:w-4 
      max-[482px]:h-0.3
      " />
    </button>
  );
}
