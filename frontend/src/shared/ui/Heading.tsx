type Props = {
    level?: 'h1' | 'h2' | 'h3'
    children: React.ReactNode
    className?: string
}

export default function Heading({level = 'h1', children, className}: Props) {
    const Tag = level
    return (
        <Tag className={className}>{children}</Tag>
    )
}