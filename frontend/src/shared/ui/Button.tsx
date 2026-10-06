import { cn } from '@/utils/utils'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'icon' | 'zero'
}


export default function Button({children, type, variant = 'primary', className = '', ...props}: ButtonProps) {
    const variants = {
        primary: 'bg-secondary text-white p-4 rounded-2xl',
        secondary: 'bg-white text-black border',
        icon: 'bg-transparent text-black border',
        zero: ''
    }
   const styles = variants[variant]
    
    return (
			<button {...props} type={type} className={cn(styles, className)}>
				{children}
			</button>
		)
}
