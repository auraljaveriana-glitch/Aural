"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import styles from "./Intro.module.css";

/* Pantalla de entrada del inicio (Jean, 9-dic-2026): su video del logo, con sonido.
   Primero una ventana de bienvenida con "Entrar" (14-dic): ese toque permite que el video suene.
   - Termina cuando acaba el video (7 s); un clic o una tecla lo salta.
   - Una vez por sesión del navegador; con "reducir movimiento" no se muestra. */

const CLAVE = "aural-intro-vista";
const DURACION = 9000; // por si el video no termina de cargar

export default function Intro() {
  const [estado, setEstado] = useState<"visible" | "saliendo" | "fuera">("visible");
  // ventana de bienvenida (Jean, 14-dic-2026): el video arranca con sonido al tocar "Entrar",
  // porque los navegadores solo dejan sonar un video después de que la persona toca algo
  const [bienvenida, setBienvenida] = useState(true);
  const video = useRef<HTMLVideoElement>(null);

  // cerrar la ventana (X, fuera de ella o "Agenda tu cita aquí", que abre la agenda en otra pestaña)
  const entrar = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = video.current;
    setBienvenida(false);
    if (!v) return;
    v.muted = false;
    v.currentTime = 0;
    v.play().catch(() => {
      v.muted = true;
      v.play().catch(() => setEstado("saliendo"));
    });
  };

  useEffect(() => {
    let vista = false;
    try {
      vista = sessionStorage.getItem(CLAVE) === "1";
    } catch {}
    if (vista || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setEstado("fuera");
      return;
    }
    try {
      sessionStorage.setItem(CLAVE, "1");
    } catch {}

    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, []);

  // ya dentro: una tecla salta el video y, si no termina de cargar, se cierra solo
  useEffect(() => {
    if (bienvenida || estado !== "visible") return;
    const salir = () => setEstado((e) => (e === "visible" ? "saliendo" : e));
    window.addEventListener("keydown", salir);
    const limite = window.setTimeout(salir, DURACION);
    return () => {
      window.removeEventListener("keydown", salir);
      window.clearTimeout(limite);
    };
  }, [bienvenida, estado]);

  useEffect(() => {
    if (estado === "visible") return;
    document.documentElement.style.overflow = "";
    // avisa que ya se ve la página (el contador de pacientes empieza a contar)
    (window as Window & { auralIntroFin?: boolean }).auralIntroFin = true;
    window.dispatchEvent(new Event("aural-intro-fin"));
    if (estado === "saliendo") {
      const t = window.setTimeout(() => setEstado("fuera"), 450);
      return () => window.clearTimeout(t);
    }
  }, [estado]);

  if (estado === "fuera") return null;

  return (
    <div
      data-intro=""
      className={`${styles.intro} ${estado === "saliendo" ? styles.saliendo : ""}`}
      onClick={() => !bienvenida && setEstado("saliendo")}
    >
      {/* sin JavaScript no se muestra */}
      <noscript>
        <style>{`.${styles.intro} { display: none !important; }`}</style>
      </noscript>
      <video
        ref={video}
        className={styles.video}
        src="/video/intro-aural.mp4"
        poster="/video/intro-aural.jpg"
        playsInline
        preload="auto"
        onEnded={() => setEstado("saliendo")}
      />
      {bienvenida && (
        <div className={styles.fondoVentana} onClick={entrar}>
          {/* ventana de Jean (14-dic-2026): evaluación auditiva para enero → agenda */}
          <div className={styles.ventana} role="dialog" aria-modal="true" aria-labelledby="ventana-titulo" onClick={(e) => e.stopPropagation()}>
            <div className={styles.ventanaTexto}>
              <h2 id="ventana-titulo">
                Agenda tu evaluación auditiva para <b>enero</b>
              </h2>
              <p>
                Estamos preparando todo para recibirte en el nuevo año.{" "}
                <b>Reserva desde ahora tu cita y comienza el 2027 cuidando tu audición.</b>
              </p>
              <a href={site.agendarUrl} target="_blank" rel="noopener noreferrer" className={styles.ventanaBoton} onClick={entrar}>
                Agenda tu cita aquí
              </a>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/popup-enero.webp" alt="Una audióloga de Aural ajusta el audífono de un paciente" className={styles.ventanaFoto} />
            <button type="button" className={styles.cerrar} onClick={entrar} aria-label="Cerrar">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
