// src/components/ui/Card.tsx
import { ReactNode } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
}

export function Card({ children, className }: CardProps) {
  return <div className={`card ${className ?? ''}`.trim()}>{children}</div>
}

interface CardHeaderProps {
  children: ReactNode
  className?: string
}

export function CardHeader({ children, className }: CardHeaderProps) {
  return <div className={`card-header ${className ?? ''}`.trim()}>{children}</div>
}

interface CardTitleProps {
  children: ReactNode
  className?: string
}

export function CardTitle({ children, className }: CardTitleProps) {
  return <h3 className={`card-title ${className ?? ''}`.trim()}>{children}</h3>
}

interface CardSubtitleProps {
  children: ReactNode
  className?: string
}

export function CardSubtitle({ children, className }: CardSubtitleProps) {
  return <p className={`card-subtitle ${className ?? ''}`.trim()}>{children}</p>
}

interface CardBodyProps {
  children: ReactNode
  className?: string
}

export function CardBody({ children, className }: CardBodyProps) {
  return <div className={`card-body ${className ?? ''}`.trim()}>{children}</div>
}
