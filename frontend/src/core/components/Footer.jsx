import { Link } from 'react-router'

export default function Footer() {
  return (
    <footer className="mt-10 bg-terracota-900 py-10 text-white/80">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-3">
        <div>
          <p className="font-display text-xl font-extrabold text-white">Emprende Digital Adulto Mayor</p>
          <p className="mt-2 text-sm">Proyecto de Responsabilidad Social Universitaria · Escuela Profesional de Ingeniería de Sistemas · Universidad Andina del Cusco.</p>
        </div>
        <p className="text-sm">El portal es una vitrina: no procesa pagos. Cada compra se acuerda directamente con el emprendedor por WhatsApp.</p>
        <p className="text-sm">Datos personales tratados conforme a la Ley N.° 29733 y con consentimiento informado de cada emprendedor.</p>
      </div>
      <p className="mx-auto mt-6 max-w-7xl px-4 text-sm">
        <Link to="/admin" className="underline hover:text-white">Acceso para administradores</Link>
      </p>
    </footer>
  )
}
