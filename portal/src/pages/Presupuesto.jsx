// Presupuesto fijo: los conceptos recurrentes y su estado en cada mes.

import { useState } from "react";
import { Archive, ArchiveRestore, ArrowRightLeft, Check, Pencil, Plus, Trash2, Undo2 } from "lucide-react";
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

const DIA_DE_QUINCENA = { 1: 15, 2: 30 };

/** En febrero, la del 30 llega el 28 o el 29. */
function diaReal(dia, { anio, mes }) {
  return Math.min(dia, new Date(anio, mes, 0).getDate());
}

/** "30 de diciembre": la del 30 que paga un mes es la del mes anterior. */
function nombreQuincena(quincena, { anio, mes }) {
  const anterior = mes === 1 ? { anio: anio - 1, mes: 12 } : { anio, mes: mes - 1 };
  const cuando = quincena === 2 ? anterior : { anio, mes };
  return `${diaReal(DIA_DE_QUINCENA[quincena], cuando)} de ${nombreMes(cuando.mes)}`;
}

const CLAVE_VISTA = "kora.portal.presupuesto.vista";

function vistaGuardada() {
  try {
    return window.localStorage.getItem(CLAVE_VISTA) === "quincenas" ? "quincenas" : "mes";
  } catch {
    return "mes";
  }
}

export default function Presupuesto() {
  const hoy = new Date();
  const [periodo, setPeriodo] = useState({ anio: hoy.getFullYear(), mes: hoy.getMonth() + 1 });
  const [vista, setVista] = useState(vistaGuardada);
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
      api.put(`/api/presupuesto/${concepto.id}/${concepto.periodo.anio}/${concepto.periodo.mes}`, {
        estado,
        quincena: concepto.quincena,
      }),
    );

  // Retirar no borra: el concepto sale del plan del mes pero se puede recuperar.
  const cambiarActivo = (concepto, activo) =>
    accion(() => api.patch(`/api/presupuesto/${concepto.id}`, { activo }));

  const mover = (concepto, quincenaElegida) =>
    accion(() => api.patch(`/api/presupuesto/${concepto.id}`, { quincenaElegida }));

  const cambiarVista = (nueva) => {
    setVista(nueva);
    try {
      window.localStorage.setItem(CLAVE_VISTA, nueva);
    } catch {
      // Sin almacenamiento la vista solo dura lo que dure la pestaña.
    }
  };

  const porQuincenas = vista === "quincenas";
  const acciones = {
    alMarcar: setMarcando,
    alDeshacer: (concepto) => cambiarEstado(concepto, "pendiente"),
    alEditar: setEditando,
    alRetirar: (concepto) => cambiarActivo(concepto, false),
  };

  return (
    <>
      <CabeceraPagina
        titulo={<>Presupuesto <em>fijo</em></>}
        datos={[
          `${nombreMes(periodo.mes)} ${periodo.anio}`,
          ...(datos?.resumen ? [`${datos.resumen.pendientes} pendientes`] : []),
        ]}
        detalle={`Se cubre con lo que llega el ${nombreQuincena(2, periodo)} y el ${nombreQuincena(1, periodo)}.`}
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

      <div className="segmentado segmentado--opciones" role="group" aria-label="Cómo ver el presupuesto">
        <button type="button" aria-pressed={!porQuincenas} onClick={() => cambiarVista("mes")}>
          Mes completo
        </button>
        <button type="button" aria-pressed={porQuincenas} onClick={() => cambiarVista("quincenas")}>
          Por quincenas
        </button>
      </div>

      {datos?.resumen && !porQuincenas && (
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
      ) : porQuincenas ? (
        <Quincenas
          conceptos={datos.conceptos}
          quincenas={datos.quincenas}
          periodo={periodo}
          alMover={mover}
          {...acciones}
        />
      ) : (
        <TablaConceptos
          conceptos={datos.conceptos}
          periodo={periodo}
          vacio="Todavía no hay conceptos en el presupuesto."
          {...acciones}
        />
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

function TablaConceptos({ conceptos, periodo, vacio, alMarcar, alDeshacer, alEditar, alRetirar, alMover }) {
  // Lo quincenal ya trae un pago en cada quincena: no hay a dónde moverlo.
  const destinos = (concepto) =>
    !alMover || concepto.quincena ? [] : [1, 2].filter((quincena) => quincena !== concepto.quincenaDePago);

  // Al repartir hacen falta los botones de mover; tipo y pago ceden su sitio.
  return (
    <div className="tabla-envoltura aparece">
      <table className="tabla-apilable">
        <thead>
          <tr>
            <th>Concepto</th>
            <th className="num">Día</th>
            <th className="num">Valor</th>
            <th>Frecuencia</th>
            {!alMover && <th>Tipo</th>}
            {!alMover && <th>Pago</th>}
            <th>Estado</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {conceptos.length === 0 ? (
            <TablaVacia columnas={alMover ? 6 : 8} texto={vacio} />
          ) : (
            conceptos.map((concepto) => {
              const pagado = concepto.estadoDelMes === "pagado";
              const importe = concepto.centavosDelMes ?? concepto.centavos;

              return (
                <tr key={`${concepto.id}-${concepto.quincena ?? 0}`}>
                  <td className="celda-titulo">
                    {concepto.concepto}
                    {concepto.notas && <div className="tenue">{concepto.notas}</div>}
                  </td>
                  <td className="num celda-dato" data-etiqueta="Día">
                    {concepto.dia ? diaReal(concepto.dia, concepto.periodo) : "—"}
                    {concepto.periodo.mes !== periodo.mes && ` ${nombreMes(concepto.periodo.mes).slice(0, 3)}`}
                  </td>
                  <td className={`num celda-valor ${concepto.tipo === "gasto" ? "negativo" : "positivo"}`}>
                    {dinero(importe, concepto.moneda)}
                    {concepto.centavosDelMes !== undefined &&
                      concepto.centavosDelMes !== concepto.centavos && (
                        <div className="tenue">plan: {dinero(concepto.centavos, concepto.moneda)}</div>
                      )}
                  </td>
                  <td className="tenue celda-dato">{textoFrecuencia(concepto)}</td>
                  {!alMover && <td className="tenue celda-dato">{concepto.tipo}</td>}
                  {!alMover && <td className="tenue celda-dato" data-etiqueta="Pago">{concepto.pago}</td>}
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
                          onClick={() => alDeshacer(concepto)}
                        >
                          <Undo2 size={15} /> Deshacer
                        </button>
                      ) : (
                        <button
                          className="chico chico--accion"
                          title="Marcar como pagado"
                          onClick={() => alMarcar(concepto)}
                        >
                          <Check size={15} /> Marcar pagado
                        </button>
                      )}
                      {destinos(concepto).map((quincena) => (
                        <button
                          key={quincena}
                          className="chico"
                          title={`Pasar a la quincena del ${DIA_DE_QUINCENA[quincena]}`}
                          onClick={() => alMover(concepto, quincena)}
                        >
                          <ArrowRightLeft size={14} /> Al {DIA_DE_QUINCENA[quincena]}
                        </button>
                      ))}
                      <button
                        className="icono"
                        title="Editar este concepto"
                        onClick={() => alEditar(concepto)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        className="icono"
                        title="Retirar del presupuesto (se puede recuperar)"
                        onClick={() => alRetirar(concepto)}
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
  );
}

/** El mes repartido entre las dos quincenas que lo pagan. */
function Quincenas({ conceptos, quincenas, periodo, ...acciones }) {
  const sinAsignar = conceptos.filter((concepto) => !concepto.quincenaDePago);

  return (
    <>
      <div className="kpis aparece">
        {quincenas.map((quincena) => (
          <ResumenQuincena key={quincena.quincena} {...quincena} nombre={nombreQuincena(quincena.quincena, periodo)} />
        ))}
      </div>

      {sinAsignar.length > 0 && (
        <>
          <div className="seccion-cabeza">
            <h2>Sin quincena</h2>
            <span>No tienen día ni quincena elegida, así que todavía no se descuentan de ninguna.</span>
          </div>
          <TablaConceptos conceptos={sinAsignar} periodo={periodo} {...acciones} />
        </>
      )}

      {quincenas.map(({ quincena }) => (
        <section key={quincena}>
          <div className="seccion-cabeza">
            <h2>Quincena del {nombreQuincena(quincena, periodo)}</h2>
          </div>
          <TablaConceptos
            conceptos={conceptos.filter((concepto) => concepto.quincenaDePago === quincena)}
            periodo={periodo}
            vacio="Nada asignado a esta quincena."
            {...acciones}
          />
        </section>
      ))}
    </>
  );
}

function ResumenQuincena({ nombre, totales }) {
  const [pesos, ...otras] = totales;
  const usado = pesos.ingresos > 0 ? Math.round((pesos.gastos / pesos.ingresos) * 100) : null;

  return (
    <Kpi
      destacado
      etiqueta={`${pesos.libre < 0 ? "Te falta en" : "Te queda de"} la quincena del ${nombre}`}
      centavos={Math.abs(pesos.libre)}
      tono={pesos.libre < 0 ? "negativo" : "positivo"}
      pie={`Entran ${dinero(pesos.ingresos)} · comprometido ${dinero(pesos.gastos)}`}
    >
      <div className="flujo">
        {usado === null ? (
          <small>No hay ningún ingreso en esta quincena.</small>
        ) : (
          <>
            <div className="flujo__pista">
              <span style={{ width: `${Math.min(usado, 100)}%` }} />
            </div>
            <small>
              {usado}% comprometido · falta pagar {dinero(pesos.porPagar)}
            </small>
          </>
        )}
        {otras.map(({ moneda, ingresos, gastos }) => (
          <small key={moneda}>
            Aparte, sin convertir: entran {dinero(ingresos, moneda)} y salen {dinero(gastos, moneda)}
          </small>
        ))}
      </div>
    </Kpi>
  );
}

function MarcarPagado({ concepto, alCerrar, alGuardar }) {
  const [importe, setImporte] = useState(String(concepto.centavos / 100));
  const [pagadoEl, setPagadoEl] = useState(new Date().toISOString().slice(0, 10));
  const [error, setError] = useState(null);

  const guardar = async (evento) => {
    evento.preventDefault();
    try {
      await api.put(`/api/presupuesto/${concepto.id}/${concepto.periodo.anio}/${concepto.periodo.mes}`, {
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
    quincenaElegida: String(concepto?.quincenaElegida ?? ""),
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

  // Misma regla que el servidor: la quincena del 30 abre el mes siguiente.
  const dia = Number(valores.dia);
  const elegida = valores.quincenaElegida;
  const cuentaParaElSiguiente =
    valores.tipo === "ingreso"
      ? quincenal || (elegida === "2" ? !dia || dia >= 15 : !elegida && dia >= 25)
      : elegida !== "1" && Number(quincenal ? valores.segundoDia : valores.dia) >= 30;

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
      quincenaElegida: quincenal || !valores.quincenaElegida ? null : Number(valores.quincenaElegida),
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
            {!cuentaParaElSiguiente ? "Aparecerá" : valores.tipo === "ingreso" ? "Se recibe" : "Se paga"} cada año en {mesesDelCiclo(valores.frecuencia, Number(valores.mesInicio)).join(", ")}.
          </p>
        )}

        <div className="campos">
          <Campo etiqueta="Tipo">
            <select value={valores.tipo} onChange={cambiar("tipo")}>
              <option value="gasto">Gasto</option>
              <option value="ingreso">Ingreso</option>
            </select>
          </Campo>
          {!quincenal && (
            <Campo etiqueta={valores.tipo === "gasto" ? "Se paga con" : "Cuenta para"}>
              <select value={valores.quincenaElegida} onChange={cambiar("quincenaElegida")}>
                <option value="">Según el día</option>
                <option value="1">Quincena del 15</option>
                <option value="2">Quincena del 30</option>
              </select>
            </Campo>
          )}
          <Campo etiqueta="Pago">
            <select value={valores.pago} onChange={cambiar("pago")}>
              <option value="manual">Manual</option>
              <option value="automatico">Automático</option>
            </select>
          </Campo>
        </div>

        {cuentaParaElSiguiente && (
          <p className="tenue" style={{ marginTop: 0 }} aria-live="polite">
            {valores.tipo === "ingreso"
              ? "Lo que llega a fin de mes cuenta para el presupuesto del mes siguiente."
              : "Lo del 30 y el 31 sale de la quincena del 30, así que cuenta para el presupuesto del mes siguiente."}
          </p>
        )}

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
