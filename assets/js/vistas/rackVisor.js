// rackVisor.js — El armario rack del taller (animado/rack.js) ya montado, para señalar sus elementos de uno en uno.
// Lo usa el simulacro del Tema 2: resaltar(id) lleva la cámara al elemento y le pone el contorno naranja.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { construirRack, ORDEN, VISTAS } from '../animado/rack.js';
import { alMomento, cancelarAnimaciones } from '../animado/anim.js';
import { kit, nuevaTinta, TINTA, SELECCION } from '../animado/toon.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const W = 11, Y0 = 36, FRENTE = 9.3, yU = u => Y0 + 9 - (u - 0.5);   // las mismas medidas que rack.js

export async function crearVisorRack(lienzo, marca) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true }); } catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const escena = new THREE.Scene();
  escena.background = new THREE.Color(0xe9e2d4);
  const camara = new THREE.PerspectiveCamera(36, 1, 1, 900);
  camara.position.copy(VISTAS.final.pos);
  const controles = new OrbitControls(camara, lienzo);
  controles.target.copy(VISTAS.final.obj);
  controles.enableDamping = true; controles.maxPolarAngle = 1.3; controles.minDistance = 6; controles.maxDistance = 90;
  escena.add(new THREE.AmbientLight(0xffffff, 1.2));
  const sol = new THREE.DirectionalLight(0xfff4e0, 2.2); sol.position.set(-60, 110, 70); escena.add(sol);

  // El armario completo, montado de golpe (sin cerrar la puerta ni encender)
  const { P, escenario, R } = construirRack();
  const raiz = new THREE.Group(); escena.add(raiz); raiz.add(escenario);
  for (const p of Object.values(P)) raiz.add(p.grupo, p.fijo);
  const nada = () => {};
  const ctx = { get piezas() { return P; }, enfocar: nada, burbuja: nada, chispas: nada, confeti: nada, presupuesto: nada, rotulo: nada, quitarRotulos: nada };
  await alMomento(async () => { for (const id of ORDEN) if (id !== 'encender') { await P[id].montar(ctx); P[id].montado = true; } });
  R.leds.color.set(0x3fbf6a);

  // Una tuerca enjaulada en el raíl izquierdo, en la U5 (hueco de reserva), con su tornillo
  const tintaT = nuevaTinta(), kT = kit(tintaT, [tintaT]);
  const tuerca = new THREE.Group(); tuerca.position.set(-W / 2 - 0.15, yU(5), FRENTE - 0.3);
  tuerca.add(kT.caja(0.62, 0.62, 0.28, 0xc9d0da, 0.04));
  const nucleo = kT.caja(0.36, 0.36, 0.1, 0x8a94a3, 0.02); nucleo.position.z = 0.17; tuerca.add(nucleo);
  const tornillo = kT.cil(0.13, 0.9, 0x9aa3b2, 0.02, 12); tornillo.rotation.x = Math.PI / 2; tornillo.position.z = 0.55; tuerca.add(tornillo);
  const cabeza = kT.cil(0.24, 0.12, 0x9aa3b2, 0.02, 16); cabeza.rotation.x = Math.PI / 2; cabeza.position.z = 1.02; tuerca.add(cabeza);
  raiz.add(tuerca);

  const SITIOS = {
    panel: { tintas: P.panel.tintas, marca: V(W / 2 + 0.6, yU(1), FRENTE), foco: V(0, yU(1), FRENTE), dir: V(0.15, 0.25, 1), dist: 26 },
    pasahilos: { tintas: P.pasahilos.tintas, marca: V(W / 2 + 0.6, yU(2), FRENTE - 0.2), foco: V(0, yU(2), FRENTE), dir: V(0.15, 0.25, 1), dist: 24 },
    switch: { tintas: P.switch.tintas, marca: V(W / 2 + 0.2, yU(3), FRENTE - 0.3), foco: V(0, yU(3), FRENTE), dir: V(0.15, 0.25, 1), dist: 24 },
    bandeja: { tintas: P.bandeja.tintas, marca: V(W / 2 + 0.2, yU(4) - 0.38, FRENTE - 0.5), foco: V(0, yU(4), FRENTE), dir: V(0.25, 0.45, 1), dist: 24 },
    sai: { tintas: P.sai.tintas, marca: V(W / 2 + 0.2, yU(7.5), FRENTE - 0.3), foco: V(0, yU(7.5), FRENTE), dir: V(0.25, 0.25, 1), dist: 26 },
    regleta: { tintas: P.regleta.tintas, marca: V(W / 2 + 0.6, yU(9), FRENTE - 0.2), foco: V(0, yU(9), FRENTE), dir: V(0.3, 0.3, 1), dist: 26 },
    tuerca: { tintas: [tintaT], marca: V(-W / 2 + 0.2, yU(5), FRENTE - 0.2), foco: V(-W / 2 - 0.15, yU(5), FRENTE), dir: V(0.55, 0.2, 1), dist: 9 },
  };
  const todas = Object.values(SITIOS).flatMap(s => s.tintas);
  let viaje = null, actual = null;
  function resaltar(id, ms = 700) {
    const s = SITIOS[id]; if (!s) return;
    actual = s;
    todas.forEach(t => t.color.setHex(TINTA));
    s.tintas.forEach(t => t.color.setHex(SELECCION));
    // en pantallas estrechas (móvil) se aleja y se centra un poco a la derecha, para que quepa la marca
    const k = camara.aspect < 1.4 ? 1.4 / camara.aspect : 1, foco = s.foco.clone().add(V(k > 1 ? 1.2 : 0, 0, 0));
    const c1 = foco.clone().addScaledVector(s.dir.clone().normalize(), s.dist * k);
    viaje = { t0: performance.now(), ms, a: controles.target.clone(), b: foco, ca: camara.position.clone(), cb: c1 };
  }

  const proy = new THREE.Vector3();
  function ajustar() {
    const w = lienzo.clientWidth, hh = lienzo.clientHeight;
    if (!w || !hh) return;
    renderer.setSize(w, hh, false);
    camara.aspect = w / hh; camara.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(ajustar); ro.observe(lienzo); ajustar();
  let encendido = false;
  function cuadro() {
    if (viaje) {
      const t = Math.min(1, (performance.now() - viaje.t0) / viaje.ms), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      controles.target.lerpVectors(viaje.a, viaje.b, e); camara.position.lerpVectors(viaje.ca, viaje.cb, e);
      if (t === 1) viaje = null;
    }
    // el pulso del contorno ayuda a ver el elemento en pantallas pequeñas
    if (actual) { const k = 0.5 + 0.5 * Math.sin(performance.now() / 260); actual.tintas.forEach(t => t.color.setRGB(1, 0.42 + 0.2 * k, 0.24 * (1 - k))); }
    controles.update();
    renderer.render(escena, camara);
    if (marca && actual) {
      proy.copy(actual.marca).project(camara);
      marca.style.transform = `translate(${((proy.x + 1) / 2) * lienzo.clientWidth}px, ${((1 - proy.y) / 2) * lienzo.clientHeight}px)`;
    }
  }
  return {
    resaltar,
    activo(si) { if (si === encendido) return; encendido = si; renderer.setAnimationLoop(si ? cuadro : null); if (si) ajustar(); },
    destruir() { renderer.setAnimationLoop(null); ro.disconnect(); cancelarAnimaciones(); controles.dispose(); raiz.traverse(o => { if (o.geometry) o.geometry.dispose(); }); renderer.dispose(); },
  };
}
