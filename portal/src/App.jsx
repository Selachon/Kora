import { Component, lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes, useLocation } from "react-router-dom";
import {
  AlertTriangle,
  Activity,
  ArrowLeftRight,
  Boxes,
  ChartNoAxesCombined,
  Database,
  FileText,
  Grid2X2,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  RefreshCw,
  Settings,
  Sun,
  Upload,
  Wallet,
  X,
  Landmark,
  ServerCog,
} from "lucide-react";
import { useSesion } from "./sesion.js";
import { aplicarTema, temaInicial } from "./tema.js";
import { Cargando } from "./components/comunes.jsx";
import Logo from "./components/Logo.jsx";
import Login from "./pages/Login.jsx";
import CambiarContrasena from "./pages/CambiarContrasena.jsx";
import Resumen from "./pages/Resumen.jsx";
import Movimientos from "./pages/Movimientos.jsx";
import Importar from "./pages/Importar.jsx";
import Reportes from "./pages/Reportes.jsx";
import Presupuesto from "./pages/Presupuesto.jsx";
import Deudas from "./pages/Deudas.jsx";
import Ajustes from "./pages/Ajustes.jsx";
import Portales from "./pages/Portales.jsx";

const CLAVE_RECARGA_MODULO = "kora:recarga-modulo:analitica";

async function cargarAnalitica() {
  try {
    const modulo = await import("./pages/Analitica.jsx");
    sessionStorage.removeItem(CLAVE_RECARGA_MODULO);
    return modulo;
  } catch (error) {
    if (!sessionStorage.getItem(CLAVE_RECARGA_MODULO)) {
      sessionStorage.setItem(CLAVE_RECARGA_MODULO, "1");
      window.location.reload();
      return new Promise(() => {});
    }

    sessionStorage.removeItem(CLAVE_RECARGA_MODULO);
    throw error;
  }
}

const Analitica = lazy(cargarAnalitica);
const Infraestructura = lazy(() => import("./pages/Infraestructura.jsx"));

// El menú se agrupa por lo que se viene a hacer. `barra` marca las secciones que
// en el teléfono quedan siempre a la vista, en la barra inferior.
const MENU_FINANZAS = [
  { opciones: [{ a: "/finanzas", texto: "Resumen", Icono: LayoutDashboard, barra: true }] },
  {
    grupo: "Día a día",
    opciones: [
      { a: "/finanzas/movimientos", texto: "Movimientos", Icono: ArrowLeftRight, barra: true },
      { a: "/finanzas/importar", texto: "Importar", Icono: Upload },
    ],
  },
  {
    grupo: "Compromisos",
    opciones: [
      { a: "/finanzas/presupuesto", texto: "Presupuesto", Icono: Wallet, barra: true },
      { a: "/finanzas/deudas", texto: "Deudas", Icono: Landmark, barra: true },
    ],
  },
  {
    grupo: "Análisis",
    opciones: [
      { a: "/finanzas/analitica", texto: "Analítica", Icono: ChartNoAxesCombined },
      { a: "/finanzas/reportes", texto: "Reportes", Icono: FileText },
    ],
  },
  {
    grupo: "Configuración",
    opciones: [{ a: "/finanzas/ajustes", texto: "Ajustes", Icono: Settings }],
  },
];

const MENU_INFRAESTRUCTURA = [
  {
    opciones: [
      { a: "/infraestructura", texto: "Estado general", corto: "Estado", Icono: ServerCog, barra: true },
      { a: "/infraestructura/invitados", texto: "CT y VMs", Icono: Boxes, barra: true },
      { a: "/infraestructura/almacenamiento", texto: "Almacenamiento", corto: "Discos", Icono: Database, barra: true },
      { a: "/infraestructura/actividad", texto: "Actividad", Icono: Activity, barra: true },
    ],
  },
];

/** El resaltado del menú viaja de una sección a otra en vez de saltar. */
function useIndicador(ruta) {
  const menuRef = useRef(null);
  const [marca, setMarca] = useState(null);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu) return undefined;

    const medir = () => {
      const activo = menu.querySelector(".nav-enlace.activo");
      const top = activo?.offsetTop;
      const height = activo?.offsetHeight;
      // Sin cambios no se redibuja: abrir el teclado del teléfono también
      // redimensiona el menú.
      setMarca((previa) =>
        !activo ? null : previa?.top === top && previa.height === height ? previa : { top, height },
      );
    };

    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(menu);
    return () => observador.disconnect();
  }, [ruta]);

  return [menuRef, marca];
}

function EnlaceMenu({ opcion, className, texto, tamano, alPulsar }) {
  return (
    <NavLink
      to={opcion.a}
      end={opcion.a === "/finanzas" || opcion.a === "/infraestructura"}
      className={({ isActive }) => `${className} ${isActive ? "activo" : ""}`}
      onClick={alPulsar}
    >
      <opcion.Icono size={tamano} />
      <span>{texto}</span>
    </NavLink>
  );
}

const RUTAS_ANTERIORES = [
  ["/analitica", "/finanzas/analitica"],
  ["/movimientos", "/finanzas/movimientos"],
  ["/importar", "/finanzas/importar"],
  ["/reportes", "/finanzas/reportes"],
  ["/presupuesto", "/finanzas/presupuesto"],
  ["/deudas", "/finanzas/deudas"],
  ["/ajustes", "/finanzas/ajustes"],
];

class LimiteVista extends Component {
  state = { fallo: null };

  static getDerivedStateFromError(fallo) {
    return { fallo };
  }

  componentDidCatch(fallo, informacion) {
    console.error("No se pudo abrir la vista", fallo, informacion);
  }

  render() {
    if (!this.state.fallo) return this.props.children;

    return (
      <section className="fallo-vista" role="alert">
        <AlertTriangle size={24} />
        <h2>No se pudo abrir esta sección</h2>
        <p>La versión del portal pudo cambiar mientras estaba abierta.</p>
        <button className="principal" onClick={() => window.location.reload()}>
          <RefreshCw size={14} /> Recargar portal
        </button>
      </section>
    );
  }
}

function Vistas() {
  const ubicacion = useLocation();

  return (
    <LimiteVista key={ubicacion.pathname}>
      <Routes>
        <Route path="/finanzas" element={<Resumen />} />
        <Route
          path="/finanzas/analitica"
          element={
            <Suspense fallback={<Cargando texto="Abriendo analítica" />}>
              <Analitica />
            </Suspense>
          }
        />
        <Route path="/finanzas/movimientos" element={<Movimientos />} />
        <Route path="/finanzas/importar" element={<Importar />} />
        <Route path="/finanzas/reportes" element={<Reportes />} />
        <Route path="/finanzas/presupuesto" element={<Presupuesto />} />
        <Route path="/finanzas/deudas" element={<Deudas />} />
        <Route path="/finanzas/ajustes" element={<Ajustes />} />
        <Route
          path="/infraestructura"
          element={
            <Suspense fallback={<Cargando texto="Abriendo infraestructura" />}>
              <Infraestructura vista="resumen" />
            </Suspense>
          }
        />
        <Route
          path="/infraestructura/invitados"
          element={
            <Suspense fallback={<Cargando texto="Cargando inventario" />}>
              <Infraestructura vista="invitados" />
            </Suspense>
          }
        />
        <Route
          path="/infraestructura/almacenamiento"
          element={
            <Suspense fallback={<Cargando texto="Leyendo almacenamiento" />}>
              <Infraestructura vista="almacenamiento" />
            </Suspense>
          }
        />
        <Route
          path="/infraestructura/actividad"
          element={
            <Suspense fallback={<Cargando texto="Leyendo actividad" />}>
              <Infraestructura vista="actividad" />
            </Suspense>
          }
        />
        {RUTAS_ANTERIORES.map(([anterior, nueva]) => (
          <Route key={anterior} path={anterior} element={<Navigate to={nueva} replace />} />
        ))}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </LimiteVista>
  );
}

export default function App() {
  const { usuario, cargando, salir } = useSesion();
  const ubicacion = useLocation();
  const [tema, setTema] = useState(temaInicial);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const [menuRef, marca] = useIndicador(usuario ? ubicacion.pathname : null);

  useEffect(() => {
    aplicarTema(tema);
  }, [tema]);

  useEffect(() => {
    if (!menuAbierto) return undefined;
    const alPulsar = (evento) => evento.key === "Escape" && setMenuAbierto(false);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [menuAbierto]);

  if (cargando) return <Cargando texto="Abriendo el portal" />;
  if (!usuario) return <Login />;
  if (usuario.debeCambiarContrasena) return <CambiarContrasena />;

  const cambiarTema = () => setTema(tema === "claro" ? "oscuro" : "claro");

  if (ubicacion.pathname === "/" || ubicacion.pathname === "/portales") {
    return (
      <LimiteVista key={ubicacion.pathname}>
        <Portales
          usuario={usuario}
          tema={tema}
          alCambiarTema={cambiarTema}
          alSalir={salir}
        />
      </LimiteVista>
    );
  }

  const esInfraestructura = ubicacion.pathname.startsWith("/infraestructura");
  const menu = esInfraestructura ? MENU_INFRAESTRUCTURA : MENU_FINANZAS;

  const espacio = esInfraestructura ? "Infraestructura" : "Finanzas";
  const cerrarMenu = () => setMenuAbierto(false);

  return (
    <div className={`app ${esInfraestructura ? "app--infra" : ""}`}>
      <a className="saltar" href="#contenido">Saltar al contenido</a>

      <header className="barra-superior">
        <Logo />
        <span>{espacio}</span>
      </header>

      <nav id="menu" ref={menuRef} className={`lateral ${menuAbierto ? "lateral--abierto" : ""}`} aria-label={espacio}>
        <div className="marca">
          <Logo />
          <button className="icono marca__cerrar" onClick={cerrarMenu} aria-label="Cerrar el menú">
            <X size={20} />
          </button>
        </div>

        <Link to="/" className="cambiar-portal" onClick={cerrarMenu}>
          <span>
            <small>Estás en</small>
            {espacio}
          </span>
          <span className="cambiar-portal__accion">
            <Grid2X2 size={15} /> Cambiar
          </span>
        </Link>

        {marca && (
          <span
            className="nav-indicador"
            style={{ height: marca.height, transform: `translateY(${marca.top}px)` }}
            aria-hidden="true"
          />
        )}

        {menu.map(({ grupo, opciones }) => (
          <div className="nav-grupo" key={grupo ?? "inicio"}>
            {grupo && <span className="nav-grupo__titulo">{grupo}</span>}
            {opciones.map((opcion) => (
              <EnlaceMenu
                key={opcion.a}
                opcion={opcion}
                texto={opcion.texto}
                tamano={18}
                className="nav-enlace"
                alPulsar={cerrarMenu}
              />
            ))}
          </div>
        ))}

        <div className="lateral-pie">
          <div className="lateral-pie__quien">
            {usuario.nombre}
            <small>{usuario.rol === "owner" ? "Propietario" : "Asesor"}</small>
          </div>
          <button className="discreto" onClick={cambiarTema}>
            {tema === "claro" ? <Moon size={16} /> : <Sun size={16} />}
            {tema === "claro" ? "Tema oscuro" : "Tema claro"}
          </button>
          <button className="discreto" onClick={salir}>
            <LogOut size={16} /> Salir
          </button>
        </div>
      </nav>

      {menuAbierto && <div className="lateral-fondo" onClick={cerrarMenu} aria-hidden="true" />}

      <main id="contenido" className="contenido" tabIndex={-1}>
        <Vistas />
      </main>

      <nav className="barra-inferior" aria-label="Accesos principales">
        {menu
          .flatMap(({ opciones }) => opciones)
          .filter((opcion) => opcion.barra)
          .map((opcion) => (
            <EnlaceMenu
              key={opcion.a}
              opcion={opcion}
              texto={opcion.corto ?? opcion.texto}
              tamano={20}
              className="barra-inferior__enlace"
              alPulsar={cerrarMenu}
            />
          ))}
        <button
          type="button"
          className="barra-inferior__enlace"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-expanded={menuAbierto}
          aria-controls="menu"
        >
          <Menu size={20} />
          <span>Menú</span>
        </button>
      </nav>
    </div>
  );
}
