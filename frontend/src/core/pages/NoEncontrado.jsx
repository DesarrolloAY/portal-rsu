import { Link } from 'react-router'

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-6xl" aria-hidden>🧭</p>
      <h1 className="mt-4 font-display text-3xl font-extrabold">No encontramos esta página</h1>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-maiz-400 px-6 py-3 font-extrabold text-terracota-900">Volver al inicio</Link>
    </div>
  )
}
