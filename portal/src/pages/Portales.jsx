import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, FileText, LogOut, Moon, ServerCog, Sun, Users, Wallet } from "lucide-react";
import Logo from "../components/Logo.jsx";

const PORTALES = [
  {
    id: "finanzas",
    nombre: "Finanzas",
    area: "Control financiero",
    descripcion: "Movimientos, presupuesto, deudas y lectura financiera.",
    ruta: "/finanzas",
    Icono: Wallet,
  },
  {
    id: "infraestructura",
    nombre: "Infraestructura",
    area: "Proxmox · Iroha",
    descripcion: "Estado, capacidad, CT, VMs, discos, alertas y actividad.",
    ruta: "/infraestructura",
    Icono: ServerCog,
  },
  {
    id: "documentos",
    nombre: "Documentos",
    area: "Archivo y memoria",
    descripcion: "Un lugar común para documentos, acuerdos y referencias.",
    Icono: FileText,
  },
  {
    id: "relaciones",
    nombre: "Relaciones",
    area: "Personas y aliados",
    descripcion: "Contactos, conversaciones y seguimiento de relaciones.",
    Icono: Users,
  },
];

const DISPONIBLES = PORTALES.filter((portal) => portal.ruta);
const EN_PREPARACION = PORTALES.filter((portal) => !portal.ruta);

function movimientoReducido() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function inclinar(evento) {
  if (evento.pointerType === "touch" || movimientoReducido()) return;
  const tarjeta = evento.currentTarget;
  const limites = tarjeta.getBoundingClientRect();
  const x = (evento.clientX - limites.left) / limites.width - 0.5;
  const y = (evento.clientY - limites.top) / limites.height - 0.5;
  tarjeta.style.setProperty("--giro-x", `${y * -7}deg`);
  tarjeta.style.setProperty("--giro-y", `${x * 9}deg`);
}

function enderezar(evento) {
  evento.currentTarget.style.setProperty("--giro-x", "0deg");
  evento.currentTarget.style.setProperty("--giro-y", "0deg");
}

export default function Portales({ usuario, tema, alCambiarTema, alSalir }) {
  const navegar = useNavigate();
  const espera = useRef(null);
  const [abriendo, setAbriendo] = useState(null);

  useEffect(() => () => window.clearTimeout(espera.current), []);

  // La tarjeta elegida avanza y el resto se aparta. Con Ctrl, rueda o sin
  // animaciones, el enlace se comporta como cualquier otro.
  const abrir = (evento, portal) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey || movimientoReducido()) return;
    evento.preventDefault();
    if (abriendo) return;
    setAbriendo(portal.id);
    espera.current = window.setTimeout(() => navegar(portal.ruta), 420);
  };

  return (
    <div className={`portales ${abriendo ? "portales--saliendo" : ""}`}>
      <header className="portales__cabecera">
        <Logo className="portales__logo" />
        <div className="portales__sesion">
          <span className="portales__usuario">
            {usuario.nombre}
            <small>{usuario.rol === "owner" ? "Propietario" : "Asesor"}</small>
          </span>
          <button
            className="icono"
            onClick={alCambiarTema}
            aria-label={tema === "claro" ? "Cambiar a tema oscuro" : "Cambiar a tema claro"}
            title="Cambiar tema"
          >
            {tema === "claro" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button className="discreto" onClick={alSalir}>
            <LogOut size={16} /> Salir
          </button>
        </div>
      </header>

      <main className="portales__contenido">
        <h1>
          <span><b>Elige</b></span> <span><b>tu</b></span> <span><b><em>espacio.</em></b></span>
        </h1>

        <nav className="portales__menu" aria-label="Portales de Kora">
          {DISPONIBLES.map((portal) => (
            <Link
              key={portal.id}
              to={portal.ruta}
              className={`portal-card portal-card--${portal.id} ${abriendo === portal.id ? "portal-card--abriendo" : ""}`}
              onClick={(evento) => abrir(evento, portal)}
              onPointerMove={inclinar}
              onPointerLeave={enderezar}
            >
              <portal.Icono className="portal-card__fondo" strokeWidth={0.6} aria-hidden="true" />
              <span className="portal-card__icono">
                <portal.Icono size={28} strokeWidth={1.6} aria-hidden="true" />
              </span>
              <h2>{portal.nombre}</h2>
              <span className="portal-card__area">{portal.area}</span>
              <p>{portal.descripcion}</p>
              <span className="portal-card__abrir">
                Abrir portal <ArrowRight size={18} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </nav>

        <section className="portales__proximos" aria-labelledby="proximos">
          <h2 id="proximos">En preparación</h2>
          <ul>
            {EN_PREPARACION.map((portal) => (
              <li key={portal.id}>
                <portal.Icono size={20} strokeWidth={1.6} aria-hidden="true" />
                <div>
                  <strong>{portal.nombre}</strong>
                  <span>{portal.descripcion}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
}
