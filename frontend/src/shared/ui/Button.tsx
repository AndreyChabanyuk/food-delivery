import { cn } from '@/utils/utils'

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'primary' | 'secondary' | 'icon'
}


export default function Button({onClick, children, type, variant = 'primary', className = ''}: ButtonProps) {
    const variants = {
        primary: 'bg-secondary text-white p-4 rounded-2xl',
        secondary: 'bg-white text-black border',
        icon: 'bg-transparent text-black border'
    }
   const styles = variants[variant]
    
    return (
			<button onClick={onClick} type={type} className={cn(styles, className)}>
				{children}
			</button>
		)
}