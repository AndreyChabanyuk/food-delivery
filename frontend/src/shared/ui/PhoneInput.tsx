import { IMaskInput } from 'react-imask';
type PhoneInputProps = {
    className?: string;
    placeholder?: string;
    error: string | undefined;

    value?: string
    onChange: (value: string) => void
    name?: string
};


export default function PhoneInput({className, placeholder, error, value, onChange, name}: PhoneInputProps) {
    return (
        <div>
             <IMaskInput 
                mask="+7 (000) 000-00-00" 
                name={name}
                lazy={false}
                unmask={true}
                value={value}
                onAccept={(value: string) => { console.log(value) 
                    onChange(value)}}
                className={`${className} ${error ? 'border-red-500' : 'border-gray-500'}`} 
                placeholder={placeholder}/>
                
            {error && <p className="text-sm text-red-500">{error}</p>}
        </div>
       
    )
}
