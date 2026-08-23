"use client"

type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement> & {
    error?: string;
};

export function Textarea({className, error, ...props}: TextareaProps) {
    return(
       <label>
        <textarea className={className} {...props} />
        {error && <p className="text-sm text-red-500">{error}</p>}
    </label>
    )
   
}
