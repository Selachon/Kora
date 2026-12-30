// Datos inventados, formatos reales: el repositorio es público.

import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { cerrarApp, crearApp, crearUsuario, iniciarSesion } from "./helpers.js";

describe("presupuesto fijo", () => {
  let app;
  let cookie;

  before(async () => {
    app = await crearApp();
    await crearUsuario({ email: "duena@kora.test", role: "owner" });
    cookie = (await iniciarSesion(app, "duena@kora.test")).cookie;
  });

  after(async () => {
    await cerrarApp(app);
  });

  it("registra conceptos con la misma forma que la hoja", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/presupuesto",
      headers: { cookie },
      payload: {
        concepto: "Arriendo",
        dia: 13,
        importe: "$2,500,000",
        moneda: "COP",
        frecuencia: "mensual",
        tipo: "gasto",
        pago: "manual",
      },
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.json().concepto.centavos, 250_000_000, "acepta el formato con $ y comas");
    assert.equal(res.json().concepto.dia, 13);
  });

  it("exige que el importe sea positivo: el sentido lo da el tipo", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/presupuesto",
      headers: { cookie },
      payload: { concepto: "Mal", importe: "-1000", frecuencia: "mensual", tipo: "gasto", pago: "manual" },
    });

    assert.equal(res.statusCode, 400);
    assert.match(res.json().error.mensaje, /positivo/);
  });

  it("lleva el estado de pagado mes a mes, sin tocar el plan", async () => {
    const alta = await app.inject({
      method: "POST",
      url: "/api/presupuesto",
      headers: { cookie },
      payload: {
        concepto: "Agua",
        dia: 11,
        importe: "$150,000",
        frecuencia: "mensual",
        tipo: "gasto",
        pago: "manual",
        notas: "Variable",
      },
    });
    const id = alta.json().concepto.id;

    // En febrero llegó más cara de lo planeado.
    const marcar = await app.inject({
      method: "PUT",
      url: `/api/presupuesto/${id}/2026/2`,
      headers: { cookie },
      payload: { estado: "pagado", importe: "$172,300", pagadoEl: "2026-02-11" },
    });
    assert.equal(marcar.statusCode, 200);
    assert.equal(marcar.json().estado, "pagado");

    const febrero = await app.inject({
      method: "GET",
      url: "/api/presupuesto?anio=2026&mes=2",
      headers: { cookie },
    });
    const agua = febrero.json().conceptos.find((c) => c.concepto === "Agua");
    assert.equal(agua.estadoDelMes, "pagado");
    assert.equal(agua.centavosDelMes, 17_230_000, "manda el importe real del mes");
    assert.equal(agua.centavos, 15_000_000, "el plan sigue intacto");

    // Marzo arranca limpio: el estado es por mes.
    const marzo = await app.inject({
      method: "GET",
      url: "/api/presupuesto?anio=2026&mes=3",
      headers: { cookie },
    });
    const aguaMarzo = marzo.json().conceptos.find((c) => c.concepto === "Agua");
    assert.equal(aguaMarzo.estadoDelMes, "pendiente");
    assert.equal(aguaMarzo.centavosDelMes, undefined);
  });

  it("resume lo pendiente del mes", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/api/presupuesto?anio=2026&mes=3",
      headers: { cookie },
    });

    const { resumen } = res.json();
    assert.ok(resumen.pendientes >= 2);
    assert.equal(resumen.gastosPlaneados, 265_000_000, "arriendo más agua");
  });

  it("los conceptos anuales no aparecen todos los meses", async () => {
    await app.inject({
      method: "POST",
      url: "/api/presupuesto",
      headers: { cookie },
      payload: {
        concepto: "Suscripciones Camilo",
        dia: 15,
        importe: "$300,000",
        frecuencia: "anual",
        tipo: "ingreso",
        pago: "manual",
      },
    });

    const esteMes = new Date();
    const dentroDeSeis = await app.inject({
      method: "GET",
      url: `/api/presupuesto?anio=${esteMes.getUTCFullYear()}&mes=${((esteMes.getUTCMonth() + 6) % 12) + 1}`,
      headers: { cookie },
    });

    const anual = dentroDeSeis.json().conceptos.find((c) => c.concepto === "Suscripciones Camilo");
    assert.equal(anual, undefined, "un concepto anual no toca seis meses después");
  });

  const crear = (payload) =>
    app.inject({
      method: "POST",
      url: "/api/presupuesto",
      headers: { cookie },
      payload: { importe: "100000", tipo: "gasto", pago: "manual", ...payload },
    });
  const delMes = async (anio, mes) =>
    (await app.inject({ method: "GET", url: `/api/presupuesto?anio=${anio}&mes=${mes}`, headers: { cookie } })).json();
  const mesesDe = async (concepto) => {
    const meses = [];
    for (let mes = 1; mes <= 12; mes += 1) {
      if ((await delMes(2030, mes)).conceptos.some((c) => c.concepto === concepto)) meses.push(mes);
    }
    return meses;
  };

  it("reparte cada frecuencia desde el mes inicial elegido", async () => {
    for (const [frecuencia, mesInicio, esperados] of [
      ["bimestral", 2, [2, 4, 6, 8, 10, 12]],
      ["trimestral", 11, [2, 5, 8, 11]],
      ["semestral", 9, [3, 9]],
      ["anual", 5, [5]],
    ]) {
      const alta = await crear({ concepto: `Ciclo ${frecuencia}`, frecuencia, mesInicio });
      assert.equal(alta.json().concepto.mesInicio, mesInicio);
      assert.deepEqual(await mesesDe(`Ciclo ${frecuencia}`), esperados, frecuencia);
    }
  });

  it("permite corregir el mes inicial después", async () => {
    const { concepto } = (await crear({ concepto: "Seguro", frecuencia: "anual", mesInicio: 1 })).json();
    const cambio = await app.inject({
      method: "PATCH",
      url: `/api/presupuesto/${concepto.id}`,
      headers: { cookie },
      payload: { mesInicio: 8 },
    });
    assert.equal(cambio.statusCode, 200);
    assert.deepEqual(await mesesDe("Seguro"), [8]);
  });

  it("sin mes inicial, cuenta desde el alta como hasta ahora", async () => {
    const { concepto } = (await crear({ concepto: "Antiguo", frecuencia: "semestral" })).json();
    const alta = new Date().getUTCMonth() + 1;
    assert.equal(concepto.mesInicio, alta);
    assert.deepEqual(await mesesDe("Antiguo"), [alta, ((alta + 5) % 12) + 1].sort((a, b) => a - b));
  });

  it("lleva las dos quincenas por separado y suma ambas", async () => {
    const antes = (await delMes(2030, 1)).resumen;
    const { concepto } = (
      await crear({ concepto: "Empleada", frecuencia: "quincenal", dia: 15, segundoDia: 28 })
    ).json();
    const quincenas = async (mes) =>
      (await delMes(2030, mes)).conceptos.filter((c) => c.concepto === "Empleada");

    assert.deepEqual((await quincenas(1)).map((c) => [c.quincena, c.dia]), [[1, 15], [2, 28]]);
    assert.equal((await delMes(2030, 1)).resumen.gastosPlaneados - antes.gastosPlaneados, 20_000_000);

    const marcar = (payload) =>
      app.inject({ method: "PUT", url: `/api/presupuesto/${concepto.id}/2030/1`, headers: { cookie }, payload });

    // La segunda primero: el documento del mes nace sin estado de la primera.
    const segunda = await marcar({ estado: "pagado", importe: "120000", quincena: 2 });
    assert.equal(segunda.json().centavos, 12_000_000);
    assert.deepEqual((await quincenas(1)).map((c) => c.estadoDelMes), ["pendiente", "pagado"]);

    await marcar({ estado: "pagado", quincena: 1 });
    await marcar({ estado: "pendiente", quincena: 2 });
    assert.deepEqual((await quincenas(1)).map((c) => c.estadoDelMes), ["pagado", "pendiente"]);
    assert.deepEqual((await quincenas(2)).map((c) => c.estadoDelMes), ["pendiente", "pendiente"]);
  });

  it("rechaza meses, días y quincenas que no valen", async () => {
    for (const payload of [
      { frecuencia: "anual", mesInicio: 13 },
      { frecuencia: "quincenal", dia: 15, segundoDia: 32 },
      { frecuencia: "quincenal", dia: 20, segundoDia: 5 },
    ]) {
      assert.equal((await crear({ concepto: "Mal", ...payload })).statusCode, 400, JSON.stringify(payload));
    }

    const { concepto } = (await crear({ concepto: "Cada mes", frecuencia: "mensual" })).json();
    const res = await app.inject({
      method: "PUT",
      url: `/api/presupuesto/${concepto.id}/2030/1`,
      headers: { cookie },
      payload: { estado: "pagado", quincena: 2 },
    });
    assert.equal(res.statusCode, 400);
  });
});

describe("deudas y deudores", () => {
  let app;
  let cookie;

  before(async () => {
    app = await crearApp();
    await crearUsuario({ email: "duena@kora.test", role: "owner" });
    cookie = (await iniciarSesion(app, "duena@kora.test")).cookie;
  });

  after(async () => {
    await cerrarApp(app);
  });

  it("calcula el saldo restante de una deuda en cuotas", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/deudas",
      headers: { cookie },
      payload: { concepto: "Crédito de ejemplo", importe: "3390000", cuotas: 24, pagadas: 6 },
    });

    assert.equal(res.statusCode, 200);
    const deuda = res.json().deuda;
    assert.equal(deuda.pendientes, 18);
    // 3.390.000 · 18/24 = 2.542.500
    assert.equal(deuda.restanteCentavos, 254_250_000);
  });

  it("registrar una cuota baja el saldo", async () => {
    const lista = await app.inject({ method: "GET", url: "/api/deudas", headers: { cookie } });
    const id = lista.json().deudas[0].id;

    const res = await app.inject({
      method: "POST",
      url: `/api/deudas/${id}/cuota`,
      headers: { cookie },
    });

    assert.equal(res.json().deuda.pagadas, 7);
    assert.equal(res.json().deuda.restanteCentavos, 240_125_000);
  });

  it("no acepta más cuotas pagadas que las que existen", async () => {
    const lista = await app.inject({ method: "GET", url: "/api/deudas", headers: { cookie } });
    const id = lista.json().deudas[0].id;

    const res = await app.inject({
      method: "PATCH",
      url: `/api/deudas/${id}`,
      headers: { cookie },
      payload: { pagadas: 30 },
    });

    assert.equal(res.statusCode, 400);
  });

  it("lleva quién te debe y cuánto queda por cobrar", async () => {
    await app.inject({
      method: "POST",
      url: "/api/deudores",
      headers: { cookie },
      payload: { deudor: "Persona A", importe: "200000" },
    });
    const segundo = await app.inject({
      method: "POST",
      url: "/api/deudores",
      headers: { cookie },
      payload: { deudor: "Persona B", importe: "850000" },
    });

    let lista = await app.inject({ method: "GET", url: "/api/deudores", headers: { cookie } });
    assert.equal(lista.json().resumen.pendienteCentavos, 105_000_000);

    await app.inject({
      method: "PATCH",
      url: `/api/deudores/${segundo.json().deudor.id}`,
      headers: { cookie },
      payload: { estado: "cobrado" },
    });

    lista = await app.inject({ method: "GET", url: "/api/deudores", headers: { cookie } });
    assert.equal(lista.json().resumen.pendienteCentavos, 20_000_000, "lo cobrado ya no cuenta");
  });
});

describe("editar el presupuesto", () => {
  let app;
  let cookie;
  let conceptoId;

  before(async () => {
    app = await crearApp();
    await crearUsuario({ email: "duena@kora.test", role: "owner" });
    await crearUsuario({ email: "asesor@kora.test", role: "advisor" });
    cookie = (await iniciarSesion(app, "duena@kora.test")).cookie;

    const res = await app.inject({
      method: "POST",
      url: "/api/presupuesto",
      headers: { cookie },
      payload: {
        concepto: "Suscripción de ejemplo",
        dia: 14,
        importe: "99900",
        frecuencia: "mensual",
        tipo: "gasto",
        pago: "automatico",
      },
    });
    conceptoId = res.json().concepto.id;
  });

  after(async () => {
    await cerrarApp(app);
  });

  const pedir = (method, url, payload) =>
    app.inject({ method, url, headers: { cookie }, ...(payload ? { payload } : {}) });

  it("cambia el nombre y el importe cuando suben el precio", async () => {
    const res = await pedir("PATCH", `/api/presupuesto/${conceptoId}`, {
      concepto: "Suscripción de ejemplo (plan nuevo)",
      importe: "129900",
    });

    assert.equal(res.statusCode, 200);
    assert.equal(res.json().concepto.concepto, "Suscripción de ejemplo (plan nuevo)");
    assert.equal(res.json().concepto.centavos, 12_990_000);
  });

  it("permite quitarle el día a un concepto que deja de tener fecha fija", async () => {
    const res = await pedir("PATCH", `/api/presupuesto/${conceptoId}`, { dia: null });

    assert.equal(res.statusCode, 200);
    assert.equal(res.json().concepto.dia, null);
  });

  it("rechaza un importe o una frecuencia que no valen", async () => {
    for (const payload of [{ importe: "-100" }, { importe: "0" }, { frecuencia: "cada rato" }]) {
      const res = await pedir("PATCH", `/api/presupuesto/${conceptoId}`, payload);
      assert.equal(res.statusCode, 400, `debería rechazar ${JSON.stringify(payload)}`);
    }
  });

  it("retirar un concepto lo saca del mes pero no lo pierde", async () => {
    const retirar = await pedir("PATCH", `/api/presupuesto/${conceptoId}`, { activo: false });
    assert.equal(retirar.json().concepto.activo, false);

    const mes = await pedir("GET", "/api/presupuesto?anio=2026&mes=8");
    assert.ok(
      !mes.json().conceptos.some((c) => c.id === conceptoId),
      "ya no cuenta en el plan del mes",
    );

    const conRetirados = await pedir("GET", "/api/presupuesto?anio=2026&mes=8&retirados=1");
    assert.ok(
      conRetirados.json().retirados.some((c) => c.id === conceptoId),
      "pero sigue estando para poder recuperarlo",
    );
  });

  it("un concepto retirado se puede volver a activar", async () => {
    const res = await pedir("PATCH", `/api/presupuesto/${conceptoId}`, { activo: true });
    assert.equal(res.json().concepto.activo, true);

    const mes = await pedir("GET", "/api/presupuesto?anio=2026&mes=8");
    assert.ok(mes.json().conceptos.some((c) => c.id === conceptoId));
  });

  it("los retirados no suman en el plan del mes", async () => {
    const antes = await pedir("GET", "/api/presupuesto?anio=2026&mes=8");
    const planAntes = antes.json().resumen.gastosPlaneados;

    await pedir("PATCH", `/api/presupuesto/${conceptoId}`, { activo: false });

    const despues = await pedir("GET", "/api/presupuesto?anio=2026&mes=8&retirados=1");
    assert.equal(despues.json().resumen.gastosPlaneados, planAntes - 12_990_000);
  });

  it("el asesor puede corregir pero no borrar", async () => {
    const cookieAsesor = (await iniciarSesion(app, "asesor@kora.test")).cookie;

    const corregir = await app.inject({
      method: "PATCH",
      url: `/api/presupuesto/${conceptoId}`,
      headers: { cookie: cookieAsesor },
      payload: { notas: "Revisado con Sela" },
    });
    assert.equal(corregir.statusCode, 200);

    const borrar = await app.inject({
      method: "DELETE",
      url: `/api/presupuesto/${conceptoId}`,
      headers: { cookie: cookieAsesor },
    });
    assert.equal(borrar.statusCode, 403);
  });

  it("deja constancia de qué cambió", async () => {
    const res = await pedir("GET", "/api/auditoria?limite=50");
    const evento = res.json().eventos.find((e) => e.accion === "presupuesto.actualizado");

    assert.ok(evento, "la edición queda auditada");
    assert.ok(Array.isArray(evento.detalles.campos));
    assert.ok(evento.detalles.antes, "guarda cómo estaba antes");
  });
});

describe("presupuesto por quincenas", () => {
  let app;
  let cookie;

  before(async () => {
    app = await crearApp();
    await crearUsuario({ email: "duena@kora.test", role: "owner" });
    cookie = (await iniciarSesion(app, "duena@kora.test")).cookie;
  });

  after(async () => {
    await cerrarApp(app);
  });

  const pedir = (method, url, payload) => app.inject({ method, url, headers: { cookie }, payload });
  const crear = (payload) =>
    pedir("POST", "/api/presupuesto", { frecuencia: "mensual", tipo: "gasto", pago: "manual", ...payload });
  const delMes = async () => (await pedir("GET", "/api/presupuesto?anio=2030&mes=1")).json();
  const enPesos = ({ quincenas }, quincena) =>
    quincenas.find((q) => q.quincena === quincena).totales.find((t) => t.moneda === "COP");

  it("reparte ingresos y gastos, y manda lo elegido sobre la fecha", async () => {
    await crear({ concepto: "Sueldo", tipo: "ingreso", frecuencia: "quincenal", importe: "2000000", dia: 15, segundoDia: 30 });
    // Vence el 5, pero sale de la quincena del 15.
    await crear({ concepto: "Arriendo", importe: "1800000", dia: 5, quincenaElegida: 1 });
    await crear({ concepto: "Arriendo anterior", importe: "200000", quincenaElegida: 1 });
    // Por fecha sería del 15; se cubre con la del 30.
    await crear({ concepto: "Gimnasio", importe: "90000", dia: 20, quincenaElegida: 2 });
    await crear({ concepto: "Internet", importe: "110000", dia: 8 });

    const mes = await delMes();
    assert.deepEqual(enPesos(mes, 1), {
      moneda: "COP", ingresos: 200_000_000, gastos: 200_000_000, porPagar: 200_000_000, libre: 0,
    });
    assert.deepEqual(enPesos(mes, 2), {
      moneda: "COP", ingresos: 200_000_000, gastos: 20_000_000, porPagar: 20_000_000, libre: 180_000_000,
    });
  });

  it("mueve un concepto de quincena y permite volver a la fecha", async () => {
    const gimnasio = async () => (await delMes()).conceptos.find((c) => c.concepto === "Gimnasio");
    const { id } = await gimnasio();

    await pedir("PATCH", `/api/presupuesto/${id}`, { quincenaElegida: 1 });
    assert.equal((await gimnasio()).quincenaDePago, 1);
    await pedir("PATCH", `/api/presupuesto/${id}`, { quincenaElegida: 2 });
    await pedir("PATCH", `/api/presupuesto/${id}`, { quincenaElegida: null });
    assert.equal((await gimnasio()).quincenaDePago, 1, "el día 20 lo cubre la del 15");
  });

  it("lo pagado sigue comprometido pero ya no está por pagar", async () => {
    const internet = (await delMes()).conceptos.find((c) => c.concepto === "Internet");
    const antes = enPesos(await delMes(), 2);
    await pedir("PUT", `/api/presupuesto/${internet.id}/2030/1`, { estado: "pagado", importe: "115000" });
    const despues = enPesos(await delMes(), 2);

    assert.equal(despues.porPagar, antes.porPagar - 11_000_000);
    assert.equal(despues.gastos, antes.gastos + 500_000, "cuenta lo que costó de verdad");
  });

  it("deja sin quincena lo que no tiene ni día ni elección, y no mezcla monedas", async () => {
    const antes = await delMes();
    await crear({ concepto: "Sin fecha", importe: "50000" });
    await crear({ concepto: "Nube", importe: "10", moneda: "USD", dia: 3 });
    const mes = await delMes();

    assert.equal(mes.conceptos.find((c) => c.concepto === "Sin fecha").quincenaDePago, null);
    assert.deepEqual(enPesos(mes, 1), enPesos(antes, 1));
    assert.deepEqual(enPesos(mes, 2), enPesos(antes, 2));
    assert.equal(mes.quincenas.find((q) => q.quincena === 2).totales.find((t) => t.moneda === "USD").gastos, 1_000);
  });

  it("cubre cada mes con el 30 del mes anterior y el 15 del propio", async () => {
    const ver = async (anio, mes) =>
      (await pedir("GET", `/api/presupuesto?anio=${anio}&mes=${mes}`)).json();
    const sueldos = async (anio, mes) =>
      (await ver(anio, mes)).conceptos.filter((c) => c.concepto === "Sueldo");

    const enero = await sueldos(2031, 1);
    assert.deepEqual(enero.map((c) => [c.dia, c.periodo]), [
      [30, { anio: 2030, mes: 12 }],
      [15, { anio: 2031, mes: 1 }],
    ]);

    // Un 30 de diciembre distinto cambia enero, y no diciembre ni febrero.
    const { id } = enero[0];
    await pedir("PUT", `/api/presupuesto/${id}/2030/12`, { estado: "pagado", importe: "2500000", quincena: 2 });
    assert.equal(enPesos(await ver(2031, 1), 2).ingresos, 250_000_000);
    assert.equal((await sueldos(2031, 1))[0].estadoDelMes, "pagado");
    assert.equal(enPesos(await ver(2030, 12), 2).ingresos, 200_000_000);
    assert.equal(enPesos(await ver(2031, 2), 2).ingresos, 200_000_000);
  });

  it("no adelanta los cobros tempranos ni los gastos hasta el 29", async () => {
    await crear({ concepto: "Prima", tipo: "ingreso", frecuencia: "anual", mesInicio: 12, importe: "900000", dia: 28 });
    await crear({ concepto: "Alquiler cobrado", tipo: "ingreso", frecuencia: "anual", mesInicio: 6, importe: "1", dia: 5 });
    await crear({ concepto: "Seguro", frecuencia: "anual", mesInicio: 12, importe: "1", dia: 29 });
    const meses = async (concepto) => {
      const hallados = [];
      for (let mes = 1; mes <= 12; mes += 1) {
        const { conceptos } = (await pedir("GET", `/api/presupuesto?anio=2032&mes=${mes}`)).json();
        if (conceptos.some((c) => c.concepto === concepto)) hallados.push(mes);
      }
      return hallados;
    };

    assert.deepEqual(await meses("Prima"), [1]);
    assert.deepEqual(await meses("Alquiler cobrado"), [6]);
    assert.deepEqual(await meses("Seguro"), [12]);
  });

  it("paga los gastos del 30 y el 31 con la quincena que llega ese día", async () => {
    await crear({ concepto: "Tarjeta", importe: "300000", dia: 30 });
    await crear({ concepto: "Colegio", importe: "100000", dia: 31 });
    await crear({ concepto: "Con la del 15", importe: "50000", dia: 30, quincenaElegida: 1 });
    const enero = (await pedir("GET", "/api/presupuesto?anio=2034&mes=1")).json();
    const ver = (concepto) => {
      const c = enero.conceptos.find((uno) => uno.concepto === concepto);
      return [c.quincenaDePago, c.periodo];
    };

    assert.deepEqual(ver("Tarjeta"), [2, { anio: 2033, mes: 12 }]);
    assert.deepEqual(ver("Colegio"), [2, { anio: 2033, mes: 12 }]);
    assert.deepEqual(ver("Con la del 15"), [1, { anio: 2034, mes: 1 }]);
    assert.equal(enero.conceptos.filter((c) => c.concepto === "Tarjeta").length, 1);
  });

  it("rechaza una quincena que no existe", async () => {
    assert.equal((await crear({ concepto: "Mal", importe: "1000", quincenaElegida: 3 })).statusCode, 400);
  });
});
