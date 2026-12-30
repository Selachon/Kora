// Cuándo toca pagar cada concepto del presupuesto.

/** Cada cuántos meses se repite. El quincenal es mensual con dos pagos. */
const MESES_POR_FRECUENCIA = {
  quincenal: 1,
  mensual: 1,
  bimestral: 2,
  trimestral: 3,
  semestral: 6,
  anual: 12,
};

export const FRECUENCIAS = new Set(Object.keys(MESES_POR_FRECUENCIA));

const pasoDe = (fila) => MESES_POR_FRECUENCIA[fila.frequency] ?? 1;

/**
 * Mes desde el que se cuenta el ciclo, o null si toca todos los meses. Los
 * conceptos anteriores a este campo siguen contando desde el mes de su alta.
 */
export function mesInicial(fila) {
  if (pasoDe(fila) === 1) return null;
  return fila.start_month ?? new Date(fila.created_at).getUTCMonth() + 1;
}

export function tocaEsteMes(fila, anio, mes) {
  const paso = pasoDe(fila);
  if (paso === 1) return true;

  // Todos los ciclos caben justos en un año, así que con el mes basta: se
  // repite igual todos los años.
  if (fila.start_month) return (mes - fila.start_month + 12) % paso === 0;

  const alta = new Date(fila.created_at);
  const desdeElAlta = (anio - alta.getUTCFullYear()) * 12 + (mes - (alta.getUTCMonth() + 1));
  return desdeElAlta >= 0 && desdeElAlta % paso === 0;
}

/**
 * Campos de `budget_periods` donde vive el estado de cada pago. La segunda
 * quincena comparte documento con la primera: hay uno por concepto y mes.
 */
export function camposDelPago(quincena) {
  return quincena === 2
    ? { estado: "second_status", centavos: "second_amount_cents", pagadoEl: "second_paid_on", notas: "second_notes" }
    : { estado: "status", centavos: "amount_cents", pagadoEl: "paid_on", notas: "notes" };
}

/** Los pagos de un concepto en un mes: uno, o dos si es quincenal. */
export function pagosDelMes(fila, periodo) {
  const quincenas = fila.frequency === "quincenal" ? [1, 2] : [null];

  return quincenas.map((quincena) => {
    const campos = camposDelPago(quincena);
    return {
      ...fila,
      quincena,
      day_of_month: quincena === 2 ? (fila.second_day ?? null) : fila.day_of_month,
      first_day: fila.day_of_month,
      estado: periodo?.[campos.estado] ?? "pendiente",
      centavos_mes: periodo?.[campos.centavos] ?? null,
      paid_on: periodo?.[campos.pagadoEl] ?? null,
    };
  });
}
