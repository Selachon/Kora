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

/**
 * Con qué quincena se cubre un pago: 1 (la del 15), 2 (la del 30) o null si no
 * hay cómo saberlo.
 *
 * Manda lo que elija la persona, porque no siempre coincide con la fecha: la
 * del 15 puede irse entera en el arriendo y la del 30 cubrir el resto del mes.
 * Si no eligió, un gasto sale de la última quincena cobrada antes de ese día,
 * y un ingreso es la quincena más cercana (hay quien cobra el 28).
 */
export function quincenaDePago(pago) {
  if (pago.quincena) return pago.quincena;
  if (pago.pay_half) return pago.pay_half;

  const dia = Number(pago.day_of_month);
  if (!dia) return null;
  return dia >= 15 && dia < (pago.kind === "ingreso" ? 25 : 30) ? 1 : 2;
}

/**
 * La quincena del 30 abre el presupuesto del mes siguiente: van con él lo que
 * se cobra a fin de mes y los gastos del 30 y el 31, que salen de ese dinero.
 * Un gasto de esos días pagado con la del 15 se queda en su mes.
 */
function cuentaParaElMesSiguiente(pago) {
  if (quincenaDePago(pago) !== 2) return false;
  const dia = Number(pago.day_of_month);
  return pago.kind === "ingreso" ? !dia || dia >= 15 : dia >= 30;
}

export function mesAnterior({ anio, mes }) {
  return mes === 1 ? { anio: anio - 1, mes: 12 } : { anio, mes: mes - 1 };
}

/**
 * El presupuesto de un mes va del 30 del mes anterior al 29 del propio, y se
 * cubre con las dos quincenas que llegan en ese tramo.
 *
 * Cada pago lleva su `periodo` real: el sueldo del 30 de diciembre se ve en
 * enero, pero se marca como recibido en diciembre.
 */
export function pagosDelPresupuesto(filas, estados, periodo) {
  const clave = (id, { anio, mes }) => `${id}/${anio}/${mes}`;
  const porClave = new Map(
    estados.map((fila) => [
      clave(fila.budget_item_id, { anio: fila.period_year, mes: fila.period_month }),
      fila,
    ]),
  );

  const pagosDe = (cuando, delAnterior) =>
    filas
      .filter((fila) => tocaEsteMes(fila, cuando.anio, cuando.mes))
      .flatMap((fila) => pagosDelMes(fila, porClave.get(clave(fila.id, cuando))))
      .filter((pago) => cuentaParaElMesSiguiente(pago) === delAnterior)
      .map((pago) => ({ ...pago, periodo: cuando }))
      .sort((a, b) => Number(a.day_of_month ?? 0) - Number(b.day_of_month ?? 0));

  return [...pagosDe(mesAnterior(periodo), true), ...pagosDe(periodo, false)];
}

/**
 * Cuánto entra, cuánto está comprometido y cuánto queda en cada quincena. Va
 * por moneda: sumar pesos con dólares daría un sobrante falso. Primero la del
 * 30, que es la que llega antes: la del mes anterior.
 */
export function resumenPorQuincena(pagos) {
  return [2, 1].map((quincena) => {
    const totales = new Map([["COP", { ingresos: 0, gastos: 0, porPagar: 0 }]]);

    for (const pago of pagos) {
      if (quincenaDePago(pago) !== quincena) continue;
      if (!totales.has(pago.currency)) totales.set(pago.currency, { ingresos: 0, gastos: 0, porPagar: 0 });

      const total = totales.get(pago.currency);
      const centavos = Number(pago.centavos_mes ?? pago.amount_cents);
      if (pago.kind === "ingreso") {
        total.ingresos += centavos;
      } else {
        total.gastos += centavos;
        if (pago.estado === "pendiente") total.porPagar += centavos;
      }
    }

    return {
      quincena,
      totales: [...totales].map(([moneda, total]) => ({
        moneda,
        ...total,
        libre: total.ingresos - total.gastos,
      })),
    };
  });
}
