import Image from 'next/image'

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
};



export default function Input({ className,error, ...props}: InputProps) {
  return (
    <div className="flex flex-col flex-1">
      <input {...props} className={`${className} ${error ? 'border-red-500' : 'border-gray-500'}`} />
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}
