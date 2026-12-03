/* eslint-disable react-refresh/only-export-components */
/**
 * Íconos de trazo (geometría de Lucide, licencia ISC) dibujados como SVG propio:
 * el módulo no puede sumar lucide-react al package.json del portal.
 */
const icono = (nombre, ...trazos) => {
  function Icono({ className = 'size-6', strokeWidth = 2, size, ...props }) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={className}
        {...props}
      >
        {trazos.map((t, i) => (t.startsWith('c:') ? <circle key={i} {...Object.fromEntries(t.slice(2).split(' ').map((p) => p.split('=')))} /> : <path key={i} d={t} />))}
      </svg>
    )
  }
  Icono.displayName = nombre
  return Icono
}

export const AlertTriangle = icono('AlertTriangle', 'm21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01')
export const ArrowDown = icono('ArrowDown', 'M12 5v14', 'm19 12-7 7-7-7')
export const ArrowLeft = icono('ArrowLeft', 'm12 19-7-7 7-7', 'M19 12H5')
export const ArrowRight = icono('ArrowRight', 'M5 12h14', 'm12 5 7 7-7 7')
export const Bell = icono('Bell', 'M10.268 21a2 2 0 0 0 3.464 0', 'M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326')
export const Check = icono('Check', 'M20 6 9 17l-5-5')
export const CheckCheck = icono('CheckCheck', 'M18 6 7 17l-5-5', 'm22 10-7.5 7.5L13 16')
export const CheckCircle2 = icono('CheckCircle2', 'c:cx=12 cy=12 r=10', 'm9 12 2 2 4-4')
export const CircleCheck = CheckCircle2
export const CircleAlert = icono('CircleAlert', 'c:cx=12 cy=12 r=10', 'M12 8v4', 'M12 16h.01')
export const ExternalLink = icono('ExternalLink', 'M15 3h6v6', 'M10 14 21 3', 'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6')
export const ImagePlus = icono('ImagePlus', 'M16 5h6', 'M19 2v6', 'M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5', 'm21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21', 'c:cx=9 cy=9 r=2')
export const Inbox = icono('Inbox', 'M22 12h-6l-2 3h-4l-2-3H2', 'M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z')
export const LogOut = icono('LogOut', 'm16 17 5-5-5-5', 'M21 12H9', 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4')
export const Mail = icono('Mail', 'm22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7', 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z')
export const MessageCircle = icono('MessageCircle', 'M7.9 20A9 9 0 1 0 4 16.1L2 22Z')
export const Minus = icono('Minus', 'M5 12h14')
export const Pencil = icono('Pencil', 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z', 'm15 5 4 4')
export const Phone = icono('Phone', 'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384')
export const Plus = icono('Plus', 'M5 12h14', 'M12 5v14')
export const Send = icono('Send', 'M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z', 'm21.854 2.147-10.94 10.939')
export const ShieldCheck = icono('ShieldCheck', 'M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z', 'm9 12 2 2 4-4')
export const Trash2 = icono('Trash2', 'M3 6h18', 'M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6', 'M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2', 'M10 11v6', 'M14 11v6')
export const UserPlus = icono('UserPlus', 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'c:cx=9 cy=7 r=4', 'M19 8v6', 'M22 11h-6')
export const X = icono('X', 'M18 6 6 18', 'm6 6 12 12')
