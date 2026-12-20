import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

/** Versión de la aplicación de escritorio (la que dice package.json). */
export function VersionApp({ className }: { className?: string }) {
  const [version, setVersion] = useState<string | null>(null)

  useEffect(() => {
    void window.fel.version().then(setVersion).catch(() => setVersion(null))
  }, [])

  if (!version) return null
  return <p className={cn('text-muted-foreground text-xs', className)}>Versión {version}</p>
}
