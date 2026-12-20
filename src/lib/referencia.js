// 32 símbolos sin I, O, 1 ni 0 para que la referencia se pueda dictar.
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const formato = new Intl.DateTimeFormat('es-BO', {
  timeZone: 'America/La_Paz',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export const fechaHoraPedido = (fecha = new Date()) => formato.format(fecha)

export function crearCodigo() {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  return Array.from(bytes, (n) => ALFABETO[n % ALFABETO.length]).join('')
}

export function crearReferencia(fecha = new Date()) {
  return { codigo: crearCodigo(), fechaHora: fechaHoraPedido(fecha) }
}
