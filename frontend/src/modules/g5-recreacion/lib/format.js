export const soles = (monto) => `S/ ${Number(monto || 0).toFixed(2)}`

const pad = (n) => String(n).padStart(2, '0')

/** Fecha local en formato DATE de MySQL (YYYY-MM-DD). */
export const aFechaSQL = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const hoySQL = () => aFechaSQL(new Date())

/** Próxima fecha (a partir de mañana) que cae en el día de la semana indicado (0 = domingo). */
export const proximoDia = (diaSemana) => {
  const d = new Date()
  do d.setDate(d.getDate() + 1)
  while (d.getDay() !== diaSemana)
  return aFechaSQL(d)
}

const aDate = (fecha, hora = '00:00') => new Date(`${fecha}T${hora.slice(0, 5)}:00`)

export const fechaLarga = (fecha) =>
  fecha
    ? aDate(fecha).toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : ''

export const hora12 = (hora) => {
  if (!hora) return ''
  const [h, m] = hora.split(':').map(Number)
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`
}

/** Horas que faltan desde ahora hasta la fecha y hora de la reserva. */
export const horasHasta = (fecha, hora) =>
  (aDate(fecha, hora || '12:00').getTime() - Date.now()) / 36e5

export const esFinDeSemana = (fecha) => [0, 6].includes(aDate(fecha).getDay())

export const telefonoValido = (telefono) => /^9\d{8}$/.test(telefono)

export const soloDigitos = (valor, max = 9) => valor.replace(/\D/g, '').slice(0, max)
