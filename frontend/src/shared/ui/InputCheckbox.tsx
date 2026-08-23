
type CheckboxProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label: React.ReactNode;
  error?: string
};

export default function InputCheckbox({ className, error, ...props }: CheckboxProps) {
  return (
    <>
      <label className="flex items-start cursor-pointer">
        <div className="relative w-5 h-5">
          <input
            type="checkbox"
            className={`${className} ${error ? 'border-red-500' : 'border-gray-500'} peer appearance-none w-5 h-5 rounded border border-gray-500 bg-inputBackground ckecked:bg-inputBackground checked:border-[white]`}
            {...props}
          />
          
          <svg
            className="absolute inset-0 m-auto w-5 h-4 opacity-0 pointer-events-none peer-checked:opacity-100"
            fill="#FFFFFF"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="24px"
            height="24px"
          >
            <path d="M 20.292969 5.2929688 L 9 16.585938 L 4.7070312 12.292969 L 3.2929688 13.707031 L 9 19.414062 L 21.707031 6.7070312 L 20.292969 5.2929688 z" />
          </svg>
        </div>
        <span className="ml-3">{props.label}</span>
        
      </label>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </>
  );
}
