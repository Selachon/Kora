// Resumen del mes en curso: lo primero que se ve al entrar.

import { useState } from "react";
import { Link } from "react-router-dom";
import { api, dinero, nombreMes } from "../api.js";
import {
  Aviso,
  BarraCategoria,
  CabeceraPagina,
  Cargando,
  Kpi,
  NumeroAnimado,
  Panel,
  SelectorMoneda,
  SelectorPeriodo,
} from "../components/comunes.jsx";
import { useDatos } from "../hooks.js";

export default function Resumen() {
  const hoy = new Date();
  const [periodo, setPeriodo] = useState({ anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 });
  const [moneda, setMoneda] = useState("COP");

  const { datos, error } = useDatos(async () => {
    const [reporte, presupuesto, deudas] = await Promise.all([
      api.get(`/api/reportes/${periodo.anio}/${periodo.mes}?moneda=${moneda}`),
      api.get(`/api/presupuesto?anio=${periodo.anio}&mes=${periodo.mes}`),
      api.get("/api/deudas"),
    ]);
    return { ...reporte, presupuesto, deudas };
  }, [periodo.anio, periodo.mes, moneda]);

  if (error) return <Aviso tipo="error">{error}</Aviso>;
  if (!datos) return <Cargando />;

  const { totales, comparativa, extractos, presupuesto, deudas } = datos;

  const variacion =
    comparativa && comparativa.totalCentavos !== 0
      ? Math.round(
          ((totales.totalCentavos - comparativa.totalCentavos) / Math.abs(comparativa.totalCentavos)) * 100,
        )
      : null;

  return (
    <>
      <CabeceraPagina
        titulo={<>{nombreMes(periodo.mes)} de <em>{periodo.anio}</em></>}
        detalle={`${totales.movimientos} movimiento(s) registrados · ${totales.periodo.dias} días`}
      >
        <div className="filtros">
          <SelectorPeriodo {...periodo} alCambiar={setPeriodo} />
          <SelectorMoneda moneda={moneda} alCambiar={setMoneda} />
        </div>
      </CabeceraPagina>

      {datos.descuadre && <Aviso tipo="atencion">{datos.descuadre.mensaje}</Aviso>}

      <div className="kpis kpis--principal aparece">
        <Kpi
          destacado
          etiqueta="Total del mes"
          centavos={totales.totalCentavos}
          moneda={moneda}
          pie={
            comparativa && variacion !== null
              ? `${variacion > 0 ? "+" : ""}${variacion}% respecto a ${nombreMes(comparativa.periodo.mes)}`
              : undefined
          }
        >
          <Flujo ingresos={totales.ingresosCentavos} gastos={totales.gastosCentavos} />
        </Kpi>
        <Kpi etiqueta="Ingresos" centavos={totales.ingresosCentavos} moneda={moneda} />
        <Kpi etiqueta="Gastos" centavos={totales.gastosCentavos} moneda={moneda} />
        <Kpi
          etiqueta="Promedio diario libre"
          centavos={totales.promedioDiarioCentavos}
          moneda={moneda}
          pie={`Total entre los ${totales.periodo.dias} días del mes`}
        />
      </div>

      <div className="rejilla aparece bloque">
        {presupuesto?.resumen && (
          <Panel
           
            titulo="Presupuesto del mes"
            extra={
              <Link to="/finanzas/presupuesto" className="enlace">
                Ver presupuesto
              </Link>
            }
          >
            <div className="kpi__etiqueta">Pendiente de pagar</div>
            <div className="kpi__valor">
              <NumeroAnimado
                valor={presupuesto.resumen.pendientesCentavos}
                formatear={(actual) => dinero(actual)}
              />
            </div>
            <p className="tenue" style={{ marginTop: 8 }}>
              {presupuesto.resumen.pendientes} concepto(s) sin marcar como pagados.
            </p>
          </Panel>
        )}

        {deudas?.resumen && (
          <Panel
           
            titulo="Deudas"
            extra={
              <Link to="/finanzas/deudas" className="enlace">
                Ver deudas
              </Link>
            }
          >
            <div className="kpi__etiqueta">Saldo pendiente</div>
            <div className="kpi__valor negativo">
              <NumeroAnimado
                valor={deudas.resumen.restanteCentavos}
                formatear={(actual) => dinero(actual)}
              />
            </div>
            <p className="tenue" style={{ marginTop: 8 }}>
              {deudas.resumen.activas} deuda(s) activas
              {/* Las deudas de abono libre no tienen cuotas, así que el conteo
                  solo se menciona cuando de verdad hay alguna pactada. */}
              {deudas.resumen.cuotasPendientes > 0 &&
                ` · ${deudas.resumen.cuotasPendientes} cuota(s) por pagar`}
              .
            </p>
          </Panel>
        )}

        <Panel
         
          titulo="Extractos del mes"
          extra={
            <Link to="/finanzas/importar" className="enlace">
              Subir extracto
            </Link>
          }
        >
          {extractos.length === 0 ? (
            <p className="tenue">Todavía no hay ningún extracto adjunto a este mes.</p>
          ) : (
            <table className="tabla-limpia">
              <tbody>
                {extractos.map((extracto) => (
                  <tr key={extracto.id}>
                    <td>
                      {extracto.archivo}
                      <div className="tenue">{extracto.cuenta}</div>
                    </td>
                    <td className="num">
                      <button
                        className="discreto"
                        onClick={() => api.descargar(`/api/extractos/${extracto.id}/archivo`)}
                      >
                        Abrir
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>

      <div className="rejilla rejilla--ancha aparece bloque">
        <PanelCategorias titulo="Gastos por categoría" filas={totales.gastos} moneda={moneda} />
        <PanelCategorias titulo="Ingresos por categoría" filas={totales.ingresos} moneda={moneda} />
      </div>
    </>
  );
}

/** Qué parte de lo que entró ya salió. */
function Flujo({ ingresos, gastos }) {
  if (ingresos <= 0) return null;
  const porcentaje = Math.round((Math.abs(gastos) / ingresos) * 100);

  return (
    <div className="flujo">
      <div className="flujo__pista">
        <span style={{ width: `${Math.min(porcentaje, 100)}%` }} />
      </div>
      <small>Los gastos son el {porcentaje}% de los ingresos</small>
    </div>
  );
}

function PanelCategorias({ titulo, filas, moneda }) {
  const total = filas.reduce((suma, fila) => suma + Math.abs(fila.centavos), 0);

  return (
    <Panel titulo={titulo} extra={<span className="apunte">{filas.length} categorías</span>}>
      {filas.length === 0 ? (
        <p className="tenue">Sin movimientos.</p>
      ) : (
        <table className="tabla-limpia">
          <tbody>
            {filas.map((fila) => {
              const porcentaje = total > 0 ? Math.round((Math.abs(fila.centavos) / total) * 100) : 0;
              return (
                <tr key={fila.categoria}>
                  <td>
                    {fila.categoria}
                    <BarraCategoria categoria={fila.categoria} porcentaje={porcentaje} />
                  </td>
                  <td className="num">
                    {dinero(fila.centavos, moneda)}
                    <div className="tenue">{porcentaje}%</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}
