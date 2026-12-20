import { useEffect, useMemo, useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'

/** Convierte el base64 del PDF en un blob para mostrarlo dentro de la ventana. */
function aBlob(base64: string): string {
  const binario = atob(base64)
  const bytes = new Uint8Array(binario.length)
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i)
  return URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
}

/** Visor del PDF del documento: se ve en pantalla y se puede imprimir o guardar. */
export function VisorPdf({
  pdf,
  nombre,
  onCerrar,
}: {
  pdf: string | null
  nombre: string
  onCerrar: () => void
}) {
  const url = useMemo(() => (pdf ? aBlob(pdf) : null), [pdf])
  const [aviso, setAviso] = useState<string | null>(null)

  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url)
  }, [url])

  async function imprimir() {
    if (!pdf) return
    const r = await window.fel.pdf.imprimir(pdf)
    if (!r.ok) setAviso(r.mensaje ?? 'No se pudo imprimir.')
  }

  async function guardar() {
    if (!pdf) return
    const r = await window.fel.pdf.guardar(pdf, nombre)
    if (!r.ok && !r.cancelado) setAviso(r.mensaje ?? 'No se pudo guardar el archivo.')
    if (r.ok) setAviso('PDF guardado.')
  }

  return (
    <Dialog open={pdf !== null} onOpenChange={(abierto) => !abierto && onCerrar()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle>Documento {nombre}</DialogTitle>
          <DialogDescription>PDF entregado por el certificador.</DialogDescription>
        </DialogHeader>
        {url && <iframe title={`PDF ${nombre}`} src={url} className="h-[70vh] w-full rounded-md border bg-white" />}
        {aviso && <p role="status" className="text-sm">{aviso}</p>}
        <DialogFooter>
          <Button variant="outline" onClick={guardar}><Download aria-hidden /> Guardar</Button>
          <Button variant="outline" onClick={imprimir}><Printer aria-hidden /> Imprimir</Button>
          <Button onClick={onCerrar}>Cerrar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
