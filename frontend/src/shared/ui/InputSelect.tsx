import { cn } from "@/utils/utils";

type InputSelectProps = React.InputHTMLAttributes<HTMLSelectElement> & {
  error?: string;
  data?: string[];
};

export default function InputSelect({
  className = "",
  error,
  data,
  ...props
}: InputSelectProps) {
  return (
    <div className="flex flex-col">
      <select {...props} className={cn('cursor-pointer', className)}>
        {data &&
          data.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
      </select>
      {error && <span>{error}</span>}
    </div>
  );
}
