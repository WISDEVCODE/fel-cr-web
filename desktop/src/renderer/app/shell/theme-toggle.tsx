import { Moon, Sun } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTheme } from '../theme'

export function ThemeToggle() {
  const { tema, alternar } = useTheme()
  const etiqueta = tema === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'
  return (
    <Button variant="ghost" size="icon-sm" aria-label={etiqueta} title={etiqueta} onClick={alternar}>
      {tema === 'dark' ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  )
}
