// Panel de registros: consultar, filtrar, crear, corregir y exportar.

import { useState } from "react";
import { ArrowDownLeft, ArrowUpRight, Download, Pencil, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import { api, dinero, fechaLegible, MESES } from "../api.js";
import { useSesion } from "../sesion.js";
import {
  Aviso,
  CabeceraPagina,
  Campo,
  Cargando,
  Categoria,
  ConfirmarBorrado,
  Kpi,
  Modal,
  SelectorEquivalencia,
  TablaVacia,
} from "../components/comunes.jsx";
import { useDatos } from "../hooks.js";

const FILTROS_VACIOS = { cuenta: "", anio: "", mes: "", sentido: "", categoria: "", texto: "" };

export default function Movimientos() {
  const { esPropietario } = useSesion();
  const [filtros, setFiltros] = useState(FILTROS_VACIOS);
  const [verFiltros, setVerFiltros] = useState(false);
  const [convertirA, setConvertirA] = useState(null);
  const [editando, setEditando] = useState(null);
  const [creando, setCreando] = useState(false);
  const [borrando, setBorrando] = useState(null);

  const consulta = new URLSearchParams(
    Object.entries(filtros).filter(([, valor]) => valor !== ""),
  );
  consulta.set("limite", "300");
  if (convertirA) consulta.set("convertirA", convertirA);

  const { datos: todo, error, recargar } = useDatos(async () => {
    const [movimientos, cuentas, categorias] = await Promise.all([
      api.get(`/api/movimientos?${consulta}`),
      api.get("/api/cuentas"),
      api.get("/api/movimientos/categorias"),
    ]);
    return { ...movimientos, cuentas: cuentas.cuentas, categorias: categorias.categorias };
  }, [consulta.toString()]);

  const datos = todo;
  const cuentas = todo?.cuentas ?? [];
  const categorias = todo?.categorias ?? [];

  // En el teléfono los filtros se pliegan: hay que avisar si alguno sigue puesto.
  const filtrosOcultos = Object.entries(filtros).filter(
    ([campo, valor]) => campo !== "texto" && valor !== "",
  ).length;

  const cambiarFiltro = (campo) => (evento) =>
    setFiltros((previos) => ({ ...previos, [campo]: evento.target.value }));

  const borrar = async () => {
    await api.delete(`/api/movimientos/${borrando.id}`);
    setBorrando(null);
    recargar();
  };

  return (
    <>
      <CabeceraPagina
        titulo="Movimientos"
        datos={datos ? [`${datos.total} registros`] : []}
        detalle="Todo lo que entra y sale, con su origen."
      >
        <div className="acciones">
          <button className="principal" onClick={() => setCreando(true)}>
            <Plus size={14} /> Nuevo movimiento
          </button>
          <button onClick={() => api.descargar(`/api/movimientos/export.csv?${consulta}`)}>
            <Download size={16} /> Descargar CSV
          </button>
        </div>
      </CabeceraPagina>

      <div className={`panel filtros-panel aparece ${verFiltros ? "filtros-panel--abierto" : ""}`}>
        <Campo etiqueta="Buscar en la descripción" className="filtro-busqueda">
          <input value={filtros.texto} onChange={cambiarFiltro("texto")} placeholder="p. ej. Bre-B" />
        </Campo>
        <button
          type="button"
          className="filtros-panel__mas"
          aria-expanded={verFiltros}
          onClick={() => setVerFiltros((abiertos) => !abiertos)}
        >
          <SlidersHorizontal size={16} />
          {verFiltros ? "Menos filtros" : "Más filtros"}
          {!verFiltros && filtrosOcultos > 0 && ` (${filtrosOcultos} activos)`}
        </button>
        <Campo etiqueta="Cuenta">
          <select value={filtros.cuenta} onChange={cambiarFiltro("cuenta")}>
            <option value="">Todas</option>
            {cuentas.map((cuenta) => (
              <option key={cuenta.id} value={cuenta.id}>
                {cuenta.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Año">
          <input value={filtros.anio} onChange={cambiarFiltro("anio")} placeholder="Todos" inputMode="numeric" />
        </Campo>
        <Campo etiqueta="Mes">
          <select className="select-mes" value={filtros.mes} onChange={cambiarFiltro("mes")}>
            <option value="">Todos</option>
            {MESES.map((nombre, indice) => (
              <option key={nombre} value={String(indice + 1)}>
                {nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="Sentido">
          <select value={filtros.sentido} onChange={cambiarFiltro("sentido")}>
            <option value="">Todos</option>
            <option value="ingreso">Ingresos</option>
            <option value="gasto">Gastos</option>
          </select>
        </Campo>
        <Campo etiqueta="Categoría">
          <select value={filtros.categoria} onChange={cambiarFiltro("categoria")}>
            <option value="">Todas</option>
            {categorias.map((fila) => (
              <option key={fila.categoria} value={fila.categoria}>
                {fila.categoria} ({fila.total})
              </option>
            ))}
          </select>
        </Campo>
        <SelectorEquivalencia
          moneda={cuentas.find((c) => c.id === filtros.cuenta)?.moneda ?? "COP"}
          convertirA={convertirA}
          alCambiar={setConvertirA}
        />
        <button
          onClick={() => setFiltros(FILTROS_VACIOS)}
          disabled={Object.values(filtros).every((valor) => valor === "")}
        >
          Quitar filtros
        </button>
      </div>

      {error && <Aviso tipo="error">{error}</Aviso>}

      {datos && (
        <>
          <div className="kpis aparece">
            <Kpi etiqueta="Ingresos de esta vista" centavos={datos.totales.ingresos} />
            <Kpi etiqueta="Gastos de esta vista" centavos={datos.totales.gastos} />
            <Kpi etiqueta="Neto de esta vista" centavos={datos.totales.neto} />
          </div>

          {!filtros.cuenta && (
            <p className="tenue">
              Los totales suman todas las cuentas visibles. Filtra por una cuenta si mezclas
              pesos y dólares.
            </p>
          )}
          {datos.convertidoA && (
            <p className="tenue">
              La columna «En {datos.convertidoA}» es una equivalencia calculada con la TRM oficial
              del día de cada movimiento. Lo registrado no cambia de moneda.
            </p>
          )}
        </>
      )}

      {!datos ? (
        <Cargando />
      ) : (
        <div className="tabla-envoltura aparece">
          <table className="tabla-apilable">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Descripción</th>
                <th>Categoría</th>
                <th>Cuenta</th>
                <th className="num">Valor</th>
                {datos.convertidoA && <th className="num">En {datos.convertidoA}</th>}
                <th>Origen</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {datos.movimientos.length === 0 ? (
                <TablaVacia columnas={datos.convertidoA ? 8 : 7} texto="No hay movimientos con estos filtros." />
              ) : (
                datos.movimientos.map((movimiento) => (
                  <tr key={movimiento.id}>
                    <td className="cifra celda-dato">{fechaLegible(movimiento.fecha)}</td>
                    <td className="celda-titulo">
                      <div className="movimiento">
                        <span
                          className={`movimiento__sentido ${movimiento.centavos < 0 ? "negativo" : "positivo"}`}
                          aria-hidden="true"
                        >
                          {movimiento.centavos < 0 ? <ArrowUpRight size={17} /> : <ArrowDownLeft size={17} />}
                        </span>
                        <div>
                          {movimiento.descripcion}
                          {movimiento.notas && <div className="tenue">{movimiento.notas}</div>}
                        </div>
                      </div>
                    </td>
                    <td className="celda-dato">
                      {movimiento.categoria ? (
                        <Categoria nombre={movimiento.categoria} />
                      ) : (
                        <span className="tenue">sin categoría</span>
                      )}
                    </td>
                    <td className="tenue celda-dato">{movimiento.cuenta}</td>
                    <td className={`num celda-valor ${movimiento.centavos < 0 ? "negativo" : "positivo"}`}>
                      {dinero(movimiento.centavos, movimiento.moneda)}
                    </td>
                    {datos.convertidoA && (
                      <td className="num tenue celda-dato" data-etiqueta={`En ${datos.convertidoA}`}>
                        {movimiento.centavosConvertidos === undefined ||
                        movimiento.centavosConvertidos === null ? (
                          "—"
                        ) : (
                          <>
                            {dinero(movimiento.centavosConvertidos, datos.convertidoA)}
                            {movimiento.tasaUsada && (
                              <div className="tenue">
                                a {new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(movimiento.tasaUsada)}
                              </div>
                            )}
                          </>
                        )}
                      </td>
                    )}
                    <td className="tenue celda-dato">{movimiento.origen}</td>
                    <td className="celda-acciones celda-acciones--breve">
                      <div className="acciones-fila">
                        <button
                          className="icono"
                          onClick={() => setEditando(movimiento)}
                          title="Editar"
                          aria-label="Editar"
                        >
                          <Pencil size={13} />
                        </button>
                        {esPropietario && (
                          <button
                            className="icono"
                            onClick={() => setBorrando(movimiento)}
                            title="Borrar"
                            aria-label="Borrar"
                          >
                            <Trash2 size={13} />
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

      {creando && (
        <FormularioMovimiento
          cuentas={cuentas}
          alCerrar={() => setCreando(false)}
          alGuardar={() => {
            setCreando(false);
            recargar();
          }}
        />
      )}

      {editando && (
        <FormularioMovimiento
          movimiento={editando}
          cuentas={cuentas}
          categorias={categorias}
          alCerrar={() => setEditando(null)}
          alGuardar={() => {
            setEditando(null);
            recargar();
          }}
        />
      )}

      {borrando && (
        <ConfirmarBorrado
          que={`${borrando.descripcion} · ${dinero(borrando.centavos, borrando.moneda)}`}
          alConfirmar={borrar}
          alCerrar={() => setBorrando(null)}
        />
      )}
    </>
  );
}

function FormularioMovimiento({ movimiento, cuentas, categorias = [], alCerrar, alGuardar }) {
  const editando = Boolean(movimiento);
  const [valores, setValores] = useState({
    cuentaId: movimiento?.cuentaId ?? cuentas[0]?.id ?? "",
    fecha: movimiento?.fecha ?? new Date().toISOString().slice(0, 10),
    descripcion: movimiento?.descripcion ?? "",
    importe: movimiento ? String(movimiento.centavos / 100) : "",
    categoria: movimiento?.categoria ?? "",
    notas: movimiento?.notas ?? "",
  });
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo) => (evento) =>
    setValores((previos) => ({ ...previos, [campo]: evento.target.value }));

  const enviar = async (evento) => {
    evento.preventDefault();
    setError(null);
    setEnviando(true);

    try {
      if (editando) {
        await api.patch(`/api/movimientos/${movimiento.id}`, valores);
      } else {
        await api.post("/api/movimientos", valores);
      }
      alGuardar();
    } catch (fallo) {
      setError(fallo.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal titulo={editando ? "Editar movimiento" : "Nuevo movimiento"} alCerrar={alCerrar}>
      <form onSubmit={enviar}>
        {error && <Aviso tipo="error">{error}</Aviso>}

        {!editando && (
          <Campo etiqueta="Cuenta">
            <select value={valores.cuentaId} onChange={cambiar("cuentaId")} required>
              {cuentas.map((cuenta) => (
                <option key={cuenta.id} value={cuenta.id}>
                  {cuenta.nombre} ({cuenta.moneda})
                </option>
              ))}
            </select>
          </Campo>
        )}

        <div className="campos">
          <Campo etiqueta="Fecha">
            <input type="date" value={valores.fecha} onChange={cambiar("fecha")} required />
          </Campo>
          <Campo etiqueta="Valor (negativo si es gasto)">
            <input
              value={valores.importe}
              onChange={cambiar("importe")}
              placeholder="-35700"
              required
            />
          </Campo>
        </div>

        <Campo etiqueta="Descripción">
          <input value={valores.descripcion} onChange={cambiar("descripcion")} required />
        </Campo>

        <Campo etiqueta="Categoría (si la dejas vacía, la asignan las reglas)">
          <input
            value={valores.categoria}
            onChange={cambiar("categoria")}
            list="categorias-conocidas"
          />
          <datalist id="categorias-conocidas">
            {categorias.map((fila) => (
              <option key={fila.categoria} value={fila.categoria} />
            ))}
          </datalist>
        </Campo>

        <Campo etiqueta="Notas">
          <input value={valores.notas} onChange={cambiar("notas")} />
        </Campo>

        <div className="acciones">
          <button className="principal" type="submit" disabled={enviando}>
            {enviando ? "Guardando…" : "Guardar"}
          </button>
          <button type="button" onClick={alCerrar}>
            Cancelar
          </button>
        </div>
      </form>
    </Modal>
  );
}
