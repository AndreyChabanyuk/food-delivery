import SearchIcon from "@/shared/assets/icons/SearchIcon.svg";
import Image from "next/image";
import Input from "./Input";

type SearchInputProps = {
    classNameInput?: string
    className?: string
    value?: string
    onChange?: (value: string) => void
    placeholder?: string
    maxLength?: number
}

export default function InputSearch({className, classNameInput = '', value, onChange, placeholder, maxLength}: SearchInputProps) {
  return (
    <div className={`flex items-center pl-2 ${className} max-[1150px]:max-w-[500px] max-[482px]:mr-5 mr-10`}>
      <Image src={SearchIcon} className="w-8.25
        max-[900px]:w-5
      " alt="Поиск" />
      <Input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className={`pl-5 
          max-[550px]:pl-2
          ${classNameInput ?? ''}`}
      />
    </div>
  );
}
