'use client'
import Link from 'next/link'

interface TransitionLinkProps {
  href: string
  style?: React.CSSProperties
  children: React.ReactNode
}

export function TransitionLink({ href, style, children }: TransitionLinkProps) {
  return (
    <Link href={href} prefetch style={style}>
      {children}
    </Link>
  )
}
