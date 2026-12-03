import { useCallback, useEffect } from 'react'
import { Route, Routes, useLocation, useNavigate } from 'react-router'
import BarraSuperior, { VISTAS } from './components/shared/BarraSuperior'
import { ExperienciasProvider } from './store/ExperienciasContext'
import { AnimatePresence, motion, MotionConfig } from './vendor/motion'
import { Toaster } from './vendor/toast'
import { EASE_SALIDA } from './lib/motion'
import Portada from './views/Portada'
import MamaBerna from './views/mama-berna/MamaBerna'
import DonVidal from './views/don-vidal/DonVidal'
import PanelEmprendedor from './views/emprendedor/PanelEmprendedor'
import Admin from './views/admin/Admin'
import './g5.css'

/**
 * Módulo G5 · Turismo y Recreación ("Experiencias Vivas Cusco"), montado en /experiencias/*.
 * Carpeta propiedad del Grupo 5. Sin login propio: los paneles usan la sesión del portal.
 *   /experiencias              portada
 *   /experiencias/mama-berna   quinta: carta, espacios y reserva
 *   /experiencias/don-vidal    hierbas, artesanías y pedido
 *   /experiencias/panel        panel del emprendedor (rol emprendedor)
 *   /experiencias/admin        administración del bloque 5 (superadmin o admin_g5)
 */
const PANTALLAS = { portada: Portada, 'mama-berna': MamaBerna, 'don-vidal': DonVidal }
const BASE = '/experiencias'

function SitioPublico({ vista }) {
  const navegar = useNavigate()
  const cambiarVista = useCallback(
    (id) => {
      navegar(id === 'portada' ? BASE : `${BASE}/${id}`)
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [navegar],
  )
  const Pantalla = PANTALLAS[vista]
  return (
    <>
      <BarraSuperior vista={vista} alCambiarVista={cambiarVista} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={vista}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2, ease: EASE_SALIDA }}
        >
          <Pantalla alCambiarVista={cambiarVista} />
        </motion.div>
      </AnimatePresence>
    </>
  )
}

export default function Modulo() {
  const { pathname } = useLocation()
  const navegar = useNavigate()
  const enPanel = pathname.startsWith(`${BASE}/panel`)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return (
    <MotionConfig reducedMotion="user">
      <ExperienciasProvider avisos={!pathname.startsWith(`${BASE}/admin`)}>
        <div className="g5">
          <Routes>
            <Route index element={<SitioPublico vista="portada" />} />
            {VISTAS.filter((v) => v.id !== 'portada').map((v) => (
              <Route key={v.id} path={v.id} element={<SitioPublico vista={v.id} />} />
            ))}
            <Route path="panel" element={<PanelEmprendedor alSalir={() => navegar(BASE)} />} />
            <Route path="admin" element={<Admin />} />
            <Route path="*" element={<SitioPublico vista="portada" />} />
          </Routes>
          <Toaster position={enPanel ? 'bottom-center' : 'top-center'} offset={{ top: 128, bottom: 96 }} duration={2600} />
        </div>
      </ExperienciasProvider>
    </MotionConfig>
  )
}
