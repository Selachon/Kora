// Fondo vivo: halos de color que derivan despacio tras una retícula fina.
//
// También guarda dónde está el puntero sobre cada superficie, para que la luz
// de los paneles lo siga. Un solo oyente para todo el portal.

import { useEffect } from "react";

const SUPERFICIES = ".panel, .kpi, .saldo, .portal-card, .infra-storage-card";

export default function Fondo() {
  useEffect(() => {
    const seguir = (evento) => {
      if (evento.pointerType === "touch") return;
      const superficie = evento.target.closest?.(SUPERFICIES);
      if (!superficie) return;
      const limites = superficie.getBoundingClientRect();
      superficie.style.setProperty("--luz-x", `${evento.clientX - limites.left}px`);
      superficie.style.setProperty("--luz-y", `${evento.clientY - limites.top}px`);
    };

    document.addEventListener("pointermove", seguir, { passive: true });
    return () => document.removeEventListener("pointermove", seguir);
  }, []);

  return (
    <div className="fondo" aria-hidden="true">
      <i className="fondo__halo fondo__halo--a" />
      <i className="fondo__halo fondo__halo--b" />
      <i className="fondo__halo fondo__halo--c" />
      <i className="fondo__reticula" />
    </div>
  );
}
