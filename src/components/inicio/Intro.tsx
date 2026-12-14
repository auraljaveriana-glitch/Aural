"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import styles from "./Intro.module.css";

/* Entrada del inicio (Jean, 14-dic-2026): primero el video del logo y después la ventana
   "Agenda tu evaluación auditiva para enero".
   - El video intenta sonar; los navegadores no dejan sonar un video si la persona no ha tocado nada,
     así que si lo bloquean se ve sin sonido con un botón "Activar sonido".
   - Termina cuando acaba el video (7 s); un clic o una tecla lo salta.
   - Luego la ventana sobre la página: "Agenda tu cita aquí" abre la agenda en otra pestaña; la X o un
     toque fuera la cierran.
   - Una vez por sesión del navegador; con "reducir movimiento" no hay video, solo la ventana. */

const CLAVE = "aural-intro-vista";
const LIMITE_VIDEO = 9000; // por si el video no termina de cargar

type Fase = "video" | "saliendo" | "ventana" | "fuera";

export default function Intro() {
  const [fase, setFase] = useState<Fase>("video");
  const [silenciado, setSilenciado] = useState(false);
  const video = useRef<HTMLVideoElement>(null);

  // ¿ya se vio en esta sesión?
  useEffect(() => {
    let vista = false;
    try {
      vista = sessionStorage.getItem(CLAVE) === "1";
    } catch {}
    if (vista) {
      setFase("fuera");
      return;
    }
    try {
      sessionStorage.setItem(CLAVE, "1");
    } catch {}
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setFase("ventana");
  }, []);

  // video: con sonido si se puede
  useEffect(() => {
    if (fase !== "video") return;
    const v = video.current;
    document.documentElement.style.overflow = "hidden";
    if (v) {
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        setSilenciado(true);
        v.play().catch(() => setFase("saliendo"));
      });
    }
    const saltar = () => setFase((f) => (f === "video" ? "saliendo" : f));
    window.addEventListener("keydown", saltar);
    const limite = window.setTimeout(saltar, LIMITE_VIDEO);
    return () => {
      window.removeEventListener("keydown", saltar);
      window.clearTimeout(limite);
    };
  }, [fase]);

  // el video se desvanece y aparece la ventana
  useEffect(() => {
    if (fase !== "saliendo") return;
    const t = window.setTimeout(() => setFase("ventana"), 450);
    return () => window.clearTimeout(t);
  }, [fase]);

  // al cerrar la ventana: se libera la página y arranca el contador de pacientes
  useEffect(() => {
    if (fase === "video" || fase === "saliendo") return;
    if (fase === "ventana") {
      document.documentElement.style.overflow = "hidden";
      const esc = (e: KeyboardEvent) => e.key === "Escape" && setFase("fuera");
      window.addEventListener("keydown", esc);
      return () => window.removeEventListener("keydown", esc);
    }
    document.documentElement.style.overflow = "";
    (window as Window & { auralIntroFin?: boolean }).auralIntroFin = true;
    window.dispatchEvent(new Event("aural-intro-fin"));
  }, [fase]);

  const activarSonido = (e: React.MouseEvent) => {
    e.stopPropagation();
    const v = video.current;
    if (!v) return;
    v.muted = false;
    v.currentTime = 0;
    v.play().catch(() => {});
    setSilenciado(false);
  };

  if (fase === "fuera") return null;
  const cerrar = () => setFase("fuera");

  return (
    <>
      {/* sin JavaScript no se muestra nada de esto */}
      <noscript>
        <style>{`.${styles.intro}, .${styles.fondoVentana} { display: none !important; }`}</style>
      </noscript>

      {(fase === "video" || fase === "saliendo") && (
        <div
          data-intro=""
          className={`${styles.intro} ${fase === "saliendo" ? styles.saliendo : ""}`}
          onClick={() => setFase("saliendo")}
        >
          <video
            ref={video}
            className={styles.video}
            src="/video/intro-aural.mp4"
            poster="/video/intro-aural.jpg"
            playsInline
            preload="auto"
            onEnded={() => setFase("saliendo")}
          />
          {silenciado && (
            <button type="button" className={styles.sonido} onClick={activarSonido} aria-label="Activar sonido">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" />
                <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
              Activar sonido
            </button>
          )}
        </div>
      )}

      {fase === "ventana" && (
        <div data-intro="" className={styles.fondoVentana} onClick={cerrar}>
          <div className={styles.ventana} role="dialog" aria-modal="true" aria-labelledby="ventana-titulo" onClick={(e) => e.stopPropagation()}>
            <div className={styles.ventanaTexto}>
              <h2 id="ventana-titulo">
                Agenda tu evaluación auditiva para <b>enero</b>
              </h2>
              <p>
                Estamos preparando todo para recibirte en el nuevo año.{" "}
                <b>Reserva desde ahora tu cita y comienza el 2027 cuidando tu audición.</b>
              </p>
              <p className={styles.ventanaNota}>
                *Información dirigida a <b>pacientes particulares</b>. Para pacientes de compensar, consulta los canales de
                atención correspondientes.
              </p>
              <a href={site.agendarUrl} target="_blank" rel="noopener noreferrer" className={styles.ventanaBoton} onClick={cerrar}>
                Agenda tu cita aquí
              </a>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/img/popup-enero.webp" alt="Una audióloga de Aural ajusta el audífono de un paciente" className={styles.ventanaFoto} />
            <button type="button" className={styles.cerrar} onClick={cerrar} aria-label="Cerrar">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}
