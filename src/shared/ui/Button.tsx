type ButtonProps = {
    children: React.ReactNode
    variant?: 'primary' | 'secondary'
    className?: string
    onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void
}


export default function Button({onClick, children, variant = 'primary', className = '' }: ButtonProps) {
   /*  const variants = {
        primary: 'bg-secondary text-white'
        secondary: 'bg-white text-black border'
    }
     */
    const base = 'cursor-pointer'
    
    return (
			<button onClick={onClick} className={`${base} ${className}`}>
				{children}
			</button>
		)
}