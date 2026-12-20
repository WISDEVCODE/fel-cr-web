import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

// Dark por defecto (referencia visual §3); light existe como alternativa. La elección dura lo que la
// ventana: el cliente no guarda nada en localStorage (en disco solo lo que guarda el proceso principal).

type Tema = 'dark' | 'light'

const Contexto = createContext<{ tema: Tema; setTema: (t: Tema) => void; alternar: () => void } | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [tema, setTema] = useState<Tema>('dark')

  useEffect(() => {
    const raiz = document.documentElement
    raiz.classList.toggle('dark', tema === 'dark')
    raiz.style.colorScheme = tema
  }, [tema])

  const valor = useMemo(() => ({ tema, setTema, alternar: () => setTema(tema === 'dark' ? 'light' : 'dark') }), [tema])
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useTheme() {
  const c = useContext(Contexto)
  if (!c) throw new Error('useTheme fuera de ThemeProvider')
  return c
}
