type Props = { name: string; className?: string };

export function CollectionIcon({ name, className = '' }: Props) {
  const shared = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  let icon;
  switch (name) {
    case 'people':
      icon = <><circle cx="9" cy="8" r="2.5" {...shared} /><circle cx="17" cy="8" r="2.5" {...shared} /><path d="M3.5 20c.3-3.2 2.1-5 5.5-5s5.2 1.8 5.5 5M13 15.4c3.9-.8 6.3.7 6.8 4.6" {...shared} /></>;
      break;
    case 'party':
      icon = <><path d="m12 3 1.1 4.1L17 5l-2.1 3.9L19 10l-4.1 1.1L17 15l-3.9-2.1L12 17l-1.1-4.1L7 15l2.1-3.9L5 10l4.1-1.1L7 5l3.9 2.1L12 3Z" {...shared} /><path d="M5 19h.01M19 18h.01M5 4h.01" {...shared} /></>;
      break;
    case 'breakfast':
      icon = <><path d="M4 11h16l-1.5 8h-13L4 11Z" {...shared} /><path d="M7 8c0-1 1-1 1-2s-1-1-1-2M12 8c0-1 1-1 1-2s-1-1-1-2M17 8c0-1 1-1 1-2s-1-1-1-2" {...shared} /></>;
      break;
    case 'fitness':
      icon = <><path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10" {...shared} /></>;
      break;
    default:
      icon = <><rect x="4" y="7" width="16" height="13" rx="2" {...shared} /><path d="M9 7V5h6v2M4 12h16M10 12v2h4v-2" {...shared} /></>;
  }

  return <svg aria-hidden="true" viewBox="0 0 24 24" className={className} {...shared}>{icon}</svg>;
}
