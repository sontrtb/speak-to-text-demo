import type {JSX} from 'react';
import { useLocation, Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface SidebarNavProps extends React.HTMLAttributes<HTMLElement> {
  items: {
    href: string
    title: string
    icon: JSX.Element
  }[]
}

export default function SidebarNav({
  className,
  items,
  ...props
}: SidebarNavProps) {
  const { pathname } = useLocation()

  return (
    <nav
      className={cn('hidden w-full min-w-44 md:flex md:flex-col md:gap-0.5 md:py-1', className)}
      {...props}
    >
      {items.map((item) => {
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            )}
          >
            {/* Active indicator bar */}
            <span
              className={cn(
                'absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-primary transition-all duration-200',
                isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-30'
              )}
            />

            {/* Icon */}
            <span
              className={cn(
                'flex h-5 w-5 shrink-0 items-center justify-center transition-transform duration-200',
                isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground group-hover:scale-110'
              )}
            >
              {item.icon}
            </span>

            {/* Label */}
            <span className="truncate">{item.title}</span>
          </Link>
        )
      })}
    </nav>
  )
}