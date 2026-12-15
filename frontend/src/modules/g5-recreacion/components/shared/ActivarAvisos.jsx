import { useState } from 'react'
import { Bell } from '../../vendor/iconos'
import { toast } from '../../vendor/toast'
import { avisosSoportados, pedirPermisoAvisos, permisoAvisos } from '../../lib/avisos'

/**
 * Pide permiso para los avisos del sistema. Solo aparece mientras el navegador no tenga
 * respuesta guardada: si la persona ya aceptó o rechazó, no vuelve a insistir.
 */
export default function ActivarAvisos({ texto, className = '' }) {
  const [permiso, setPermiso] = useState(permisoAvisos)
  if (!avisosSoportados() || permiso !== 'default') return null

  const activar = async () => {
    const respuesta = await pedirPermisoAvisos()
    setPermiso(respuesta)
    if (respuesta === 'granted') toast.success('Avisos activados en este dispositivo')
    else
      toast('Sin avisos del sistema', {
        description: 'Igual verás lo nuevo al abrir esta página.',
      })
  }

  return (
    <div className={`flex items-center gap-3 rounded-xl bg-crema px-4 py-3 ${className}`}>
      <Bell className="size-5 shrink-0 text-acento" aria-hidden="true" />
      <p className="min-w-0 flex-1 text-[0.9375rem] leading-snug text-tinta-2">{texto}</p>
      <button
        type="button"
        onClick={activar}
        className="h-11 shrink-0 cursor-pointer rounded-full bg-carbon px-4 text-[0.9375rem] font-semibold text-hueso transition-colors hover:bg-acento"
      >
        Activar avisos
      </button>
    </div>
  )
}
