// Presupuesto fijo: los conceptos recurrentes y su estado en cada mes.

import { useState } from "react";
import { Archive, ArchiveRestore, Check, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
import { api, dinero, MESES, nombreMes } from "../api.js";
import {
  Aviso,
  CabeceraPagina,
  Campo,
  Cargando,
  Kpi,
  ConfirmarBorrado,
  Modal,
  SelectorPeriodo,
  TablaVacia,
} from "../components/comunes.jsx";
import { useSesion } from "../sesion.js";
import { useDatos } from "../hooks.js";

/** Cada cuántos meses se repite lo que no toca todos los meses. */
const CICLOS = { bimestral: 2, trimestral: 3, semestral: 6, anual: 12 };

function mesesDelCiclo(frecuencia, mesInicio) {
  const paso = CICLOS[frecuencia];
  return MESES.filter((_, indice) => (indice + 1 - mesInicio + 12) % paso === 0);
}

function textoFrecuencia({ frecuencia, mesInicio, quincena }) {
  if (quincena) return `${frecuencia} · ${quincena}.ª`;
  if (!mesInicio) return frecuencia;
  return `${frecuencia} · ${frecuencia === "anual" ? "" : "desde "}${nombreMes(mesInicio)}`;
}

export default function Presupuesto() {
  const hoy = new Date();
  const [periodo, setPeriodo] = useState({ anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 });
  const [creando, setCreando] = useState(false);
  const [editando, setEditando] = useState(null);
  const [marcando, setMarcando] = useState(null);
  const [borrando, setBorrando] = useState(null);
  const [verRetirados, setVerRetirados] = useState(false);
  const [errorAccion, setErrorAccion] = useState(null);
  const { esPropietario } = useSesion();

  const { datos, error, recargar } = useDatos(
    () =>
      api.get(
        `/api/presupuesto?anio=${periodo.anio}&mes=${periodo.mes}` +
          (verRetirados ? "&retirados=1" : ""),
      ),
    [periodo.anio, periodo.mes, verRetirados],
  );

  const accion = async (ejecutar) => {
    setErrorAccion(null);
    try {
      await ejecutar();
      recargar();
    } catch (fallo) {
      setErrorAccion(fallo.message);
    }
  };

  const cambiarEstado = (concepto, estado) =>
    accion(() =>
      api.put(`/api/presupuesto/${concepto.id}/${periodo.anio}/${periodo.mes}`, {
        estado,
        quincena: concepto.quincena,
      }),
    );

  // Retirar no borra: el concepto sale del plan del mes pero se puede recuperar.
  const cambiarActivo = (concepto, activo) =>
    accion(() => api.patch(`/api/presupuesto/${concepto.id}`, { activo }));

  return (
    <>
      <CabeceraPagina
        titulo={<>Presupuesto <em>fijo</em></>}
        datos={[
          `${nombreMes(periodo.mes)} ${periodo.anio}`,
          ...(datos?.resumen ? [`${datos.resumen.pendientes} pendientes`] : []),
        ]}
        detalle="Lo que se repite cada mes, con su estado de pago."
      >
        <div className="acciones acciones--fin">
          <div className="filtros">
            <SelectorPeriodo {...periodo} alCambiar={setPeriodo} />
          </div>
          <button className="principal" onClick={() => setCreando(true)}>
            <Plus size={16} /> Nuevo concepto
          </button>
        </div>
      </CabeceraPagina>

      {(error || errorAccion) && <Aviso tipo="error">{error ?? errorAccion}</Aviso>}

      {datos?.resumen && (
        <div className="kpis kpis--principal aparece">
          <Kpi
            destacado
            etiqueta="Pendiente de pagar"
            centavos={datos.resumen.pendientesCentavos}
            pie={`${datos.resumen.pendientes} concepto(s) sin marcar`}
            tono=""
          />
          <Kpi etiqueta="Gastos planeados" centavos={-datos.resumen.gastosPlaneados} />
          <Kpi etiqueta="Ingresos planeados" centavos={datos.resumen.ingresosPlaneados} />
        </div>
      )}

      {!datos ? (
        <Cargando />
      ) : (
        <div className="tabla-envoltura aparece">
          <table className="tabla-apilable">
            <thead>
              <tr>
                <th>Concepto</th>
                <th className="num">Día</th>
                <th className="num">Valor</th>
                <th>Frecuencia</th>
                <th>Tipo</th>
                <th>Pago</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {datos.conceptos.length === 0 ? (
                <TablaVacia columnas={8} texto="Todavía no hay conceptos en el presupuesto." />
              ) : (
                datos.conceptos.map((concepto) => {
                  const pagado = concepto.estadoDelMes === "pagado";
                  const importe = concepto.centavosDelMes ?? concepto.centavos;

                  return (
                    <tr key={`${concepto.id}-${concepto.quincena ?? 0}`}>
                      <td className="celda-titulo">
                        {concepto.concepto}
                        {concepto.notas && <div className="tenue">{concepto.notas}</div>}
                      </td>
                      <td className="num celda-dato" data-etiqueta="Día">{concepto.dia ?? "—"}</td>
                      <td className={`num celda-valor ${concepto.tipo === "gasto" ? "negativo" : "positivo"}`}>
                        {dinero(importe, concepto.moneda)}
                        {concepto.centavosDelMes !== undefined &&
                          concepto.centavosDelMes !== concepto.centavos && (
                            <div className="tenue">plan: {dinero(concepto.centavos, concepto.moneda)}</div>
                          )}
                      </td>
                      <td className="tenue celda-dato">{textoFrecuencia(concepto)}</td>
                      <td className="tenue celda-dato">{concepto.tipo}</td>
                      <td className="tenue celda-dato" data-etiqueta="Pago">{concepto.pago}</td>
                      <td className="celda-dato">
                        <span className={`etiqueta ${pagado ? "etiqueta--ok" : "etiqueta--atencion"}`}>
                          {concepto.estadoDelMes}
                        </span>
                      </td>
                      <td className="celda-acciones">
                        <div className="acciones-fila">
                          {pagado ? (
                            <button
                              className="chico"
                              title="Marcar como pendiente"
                              onClick={() => cambiarEstado(concepto, "pendiente")}
                            >
                              <Undo2 size={15} /> Deshacer
                            </button>
                          ) : (
                            <button
                              className="chico chico--accion"
                              title="Marcar como pagado"
                              onClick={() => setMarcando(concepto)}
                            >
                              <Check size={15} /> Marcar pagado
                            </button>
                          )}
                          <button
                            className="icono"
                            title="Editar este concepto"
                            onClick={() => setEditando(concepto)}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            className="icono"
                            title="Retirar del presupuesto (se puede recuperar)"
                            onClick={() => cambiarActivo(concepto, false)}
                          >
                            <Archive size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="entre" style={{ marginTop: 22 }}>
        <p className="tenue" style={{ margin: 0 }}>
          Retirar un concepto lo saca del plan sin borrar su historial de pagos.
        </p>
        <button className="discreto" onClick={() => setVerRetirados((valor) => !valor)}>
          {verRetirados ? "Ocultar retirados" : "Ver conceptos retirados"}
        </button>
      </div>

      {verRetirados && datos && (
        <div className="tabla-envoltura aparece" style={{ marginTop: 10 }}>
          <table>
            <thead>
              <tr>
                <th>Concepto retirado</th>
                <th className="num">Valor</th>
                <th>Frecuencia</th>
                <th>Tipo</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {(datos.retirados ?? []).length === 0 ? (
                <TablaVacia columnas={5} texto="No has retirado ningún concepto." />
              ) : (
                datos.retirados.map((concepto) => (
                  <tr key={concepto.id} style={{ opacity: 0.6 }}>
                    <td>
                      {concepto.concepto}
                      {concepto.notas && <div className="tenue">{concepto.notas}</div>}
                    </td>
                    <td className="num">{dinero(concepto.centavos, concepto.moneda)}</td>
                    <td className="tenue">{textoFrecuencia(concepto)}</td>
                    <td className="tenue">{concepto.tipo}</td>
                    <td>
                      <div className="acciones-fila">
                        <button
                          className="icono"
                          title="Devolverlo al presupuesto"
                          onClick={() => cambiarActivo(concepto, true)}
                        >
                          <ArchiveRestore size={14} />
                        </button>
                        <button
                          className="icono"
                          title="Editar este concepto"
                          onClick={() => setEditando(concepto)}
                        >
                          <Pencil size={14} />
                        </button>
                        {esPropietario && (
                          <button
                            className="icono peligro"
                            title="Borrarlo para siempre, con su historial"
                            onClick={() => setBorrando(concepto)}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {borrando && (
        <ConfirmarBorrado
          que={`${borrando.concepto} y todo su historial de pagos`}
          alConfirmar={() =>
            accion(async () => {
              await api.delete(`/api/presupuesto/${borrando.id}`);
              setBorrando(null);
            })
          }
          alCerrar={() => setBorrando(null)}
        />
      )}

      {(creando || editando) && (
        <FormularioConcepto
          concepto={editando}
          mesVisible={periodo.mes}
          alCerrar={() => {
            setCreando(false);
            setEditando(null);
          }}
          alGuardar={() => {
            setCreando(false);
            setEditando(null);
            recargar();
          }}
        />
      )}

      {marcando && (
        <MarcarPagado
          concepto={marcando}
          periodo={periodo}
          alCerrar={() => setMarcando(null)}
          alGuardar={() => {
            setMarcando(null);
            recargar();
          }}
        />
      )}
    </>
  );
}

function MarcarPagado({ concepto, periodo, alCerrar, alGuardar }) {
  const [importe, setImporte] = useState(String(concepto.centavos / 100));
  const [pagadoEl, setPagadoEl] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState(null);

  const guardar = async (evento) => {
    evento.preventDefault();
    try {
      await api.put(`/api/presupuesto/${concepto.id}/${periodo.anio}/${periodo.mes}`, {
        estado: "pagado",
        importe,
        pagadoEl,
        quincena: concepto.quincena,
      });
      alGuardar();
    } catch (fallo) {
      setError(fallo.message);
    }
  };

  return (
    <Modal
      titulo={`Marcar "${concepto.concepto}"${concepto.quincena ? ` (${concepto.quincena}.ª quincena)` : ""} como pagado`}
      alCerrar={alCerrar}
    >
      <form onSubmit={guardar}>
        {error && <Aviso tipo="error">{error}</Aviso>}
        <p className="tenue" style={{ marginTop: 0 }}>
          Si este mes costó distinto de lo planeado, corrige el valor: el plan no se toca.
        </p>
        <div className="campos">
          <Campo etiqueta="Valor real pagado">
            <input value={importe} onChange={(e) => setImporte(e.target.value)} required />
          </Campo>
          <Campo etiqueta="Fecha de pago">
            <input type="date" value={pagadoEl} onChange={(e) => setPagadoEl(e.target.value)} />
          </Campo>
        </div>
        <div className="acciones">
          <button className="principal" type="submit">
            Guardar
          </button>
          <button type="button" onClick={alCerrar}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}

/** Sirve para crear y para editar: los campos son los mismos. */
function FormularioConcepto({ concepto, mesVisible, alCerrar, alGuardar }) {
  const editando = Boolean(concepto);
  const [valores, setValores] = useState({
    concepto: concepto?.concepto ?? "",
    // El del plan: en la segunda quincena, `dia` es el de ese pago.
    dia: String(concepto?.primerDia ?? ""),
    segundoDia: String(concepto?.segundoDia ?? ""),
    mesInicio: String(concepto?.mesInicio ?? mesVisible),
    // Al editar se muestra el importe del PLAN, no el que se pagó este mes:
    // son cosas distintas y confundirlas reescribiría el presupuesto.
    importe: concepto ? String(concepto.centavos / 100) : "",
    moneda: concepto?.moneda ?? "COP",
    frecuencia: concepto?.frecuencia ?? "mensual",
    tipo: concepto?.tipo ?? "gasto",
    pago: concepto?.pago ?? "manual",
    notas: concepto?.notas ?? "",
  });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo) => (evento) =>
    setValores((previos) => ({ ...previos, [campo]: evento.target.value }));

  const quincenal = valores.frecuencia === "quincenal";
  const porCiclos = valores.frecuencia in CICLOS;

  const cambiarFrecuencia = (evento) => {
    const frecuencia = evento.target.value;
    setValores((previos) => ({
      ...previos,
      frecuencia,
      // Lo habitual en una quincena, solo si no había ningún día puesto.
      ...(frecuencia === "quincenal" && !previos.dia && !previos.segundoDia
        ? { dia: "15", segundoDia: "30" }
        : {}),
    }));
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);

    // El día se manda como null cuando se vacía, para poder quitárselo a un
    // concepto que deja de tener fecha fija.
    const cuerpo = {
      ...valores,
      dia: valores.dia === "" ? null : valores.dia,
      segundoDia: quincenal && valores.segundoDia !== "" ? valores.segundoDia : null,
      mesInicio: porCiclos ? Number(valores.mesInicio) : null,
    };

    try {
      if (editando) {
        await api.patch(`/api/presupuesto/${concepto.id}`, cuerpo);
      } else {
        await api.post("/api/presupuesto", cuerpo);
      }
      alGuardar();
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      titulo={editando ? `Editar "${concepto.concepto}"` : "Nuevo concepto del presupuesto"}
      alCerrar={alCerrar}
    >
      <form onSubmit={enviar}>
        {error && <Aviso tipo="error">{error}</Aviso>}

        <Campo etiqueta="Concepto">
          <input value={valores.concepto} onChange={cambiar("concepto")} required autoFocus />
        </Campo>

        <div className="campos">
          <Campo etiqueta={quincenal ? "Valor de cada quincena" : "Valor (siempre positivo)"}>
            <input value={valores.importe} onChange={cambiar("importe")} placeholder="2500000" required />
          </Campo>
          <Campo etiqueta="Moneda">
            <select value={valores.moneda} onChange={cambiar("moneda")}>
              <option value="COP">COP</option>
              <option value="USD">USD</option>
            </select>
          </Campo>
        </div>

        <div className="campos">
          <Campo etiqueta="Frecuencia">
            <select value={valores.frecuencia} onChange={cambiarFrecuencia}>
              <option value="quincenal">Quincenal</option>
              <option value="mensual">Mensual</option>
              <option value="bimestral">Bimestral</option>
              <option value="trimestral">Trimestral</option>
              <option value="semestral">Semestral</option>
              <option value="anual">Anual</option>
            </select>
          </Campo>
          {porCiclos && (
            <Campo etiqueta={valores.frecuencia === "anual" ? "Mes de pago" : "Mes inicial"}>
              <select className="select-mes" value={valores.mesInicio} onChange={cambiar("mesInicio")}>
                {MESES.map((nombre, indice) => (
                  <option key={nombre} value={indice + 1}>
                    {nombre}
                  </option>
                ))}
              </select>
            </Campo>
          )}
          <Campo etiqueta={quincenal ? "Día del primer pago" : "Día del mes"}>
            <input value={valores.dia} onChange={cambiar("dia")} placeholder="13" inputMode="numeric" />
          </Campo>
          {quincenal && (
            <Campo etiqueta="Día del segundo pago">
              <input value={valores.segundoDia} onChange={cambiar("segundoDia")} placeholder="30" inputMode="numeric" />
            </Campo>
          )}
        </div>
        {porCiclos && (
          <p className="tenue" style={{ marginTop: 0 }} aria-live="polite">
            Aparecerá cada año en {mesesDelCiclo(valores.frecuencia, Number(valores.mesInicio)).join(", ")}.
          </p>
        )}

        <div className="campos">
          <Campo etiqueta="Tipo">
            <select value={valores.tipo} onChange={cambiar("tipo")}>
              <option value="gasto">Gasto</option>
              <option value="ingreso">Ingreso</option>
            </select>
          </Campo>
          <Campo etiqueta="Pago">
            <select value={valores.pago} onChange={cambiar("pago")}>
              <option value="manual">Manual</option>
              <option value="automatico">Automático</option>
            </select>
          </Campo>
        </div>

        <Campo etiqueta="Notas">
          <input value={valores.notas} onChange={cambiar("notas")} placeholder="Variable, según consumo" />
        </Campo>

        <div className="acciones">
          <button className="principal" type="submit" disabled={enviando}>
            {enviando ? "Guardando…" : editando ? "Guardar cambios" : "Guardar"}
          </button>
          <button type="button" onClick={alCerrar}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}
