// Lector de robots.txt según el RFC 9309: gana el grupo que nombra al bot (o «*»
// si ninguno lo nombra) y, dentro de él, la regla más larga; en empate, Allow.
interface Regla { permite: boolean; ruta: string }
interface Grupo { agentes: string[]; reglas: Regla[] }
export interface Robots { grupos: Grupo[]; sitemaps: string[] }

export function leerRobots(txt: string): Robots {
  const grupos: Grupo[] = [];
  const sitemaps: string[] = [];
  let actual: Grupo | null = null;
  let enAgentes = false;
  for (const cruda of txt.replace(/^﻿/, '').split(/\r\n|\r|\n/)) {
    const linea = cruda.split('#', 1)[0];
    const i = linea.indexOf(':');
    if (i < 0) continue;
    const campo = linea.slice(0, i).trim().toLowerCase();
    const valor = linea.slice(i + 1).trim();
    if (campo === 'sitemap') { if (valor) sitemaps.push(valor); continue; }
    if (campo === 'user-agent') {
      if (!enAgentes || !actual) { actual = { agentes: [], reglas: [] }; grupos.push(actual); }
      actual.agentes.push(valor === '*' ? '*' : (/^[a-z_-]+/i.exec(valor)?.[0] ?? valor).toLowerCase());
      enAgentes = true;
    } else if (campo === 'allow' || campo === 'disallow') {
      enAgentes = false;
      if (actual && valor) actual.reglas.push({ permite: campo === 'allow', ruta: valor });
    }
  }
  return { grupos, sitemaps };
}

/** Compara con * y $ sin expresiones regulares (un patrón hostil no nos bloquea). */
export function encaja(patron: string, ruta: string): boolean {
  const ancla = patron.endsWith('$');
  const partes = (ancla ? patron.slice(0, -1) : patron).split('*');
  if (!ruta.startsWith(partes[0])) return false;
  let pos = partes[0].length;
  for (let i = 1; i < partes.length; i++) {
    if (ancla && i === partes.length - 1) return ruta.length - partes[i].length >= pos && ruta.endsWith(partes[i]);
    const j = ruta.indexOf(partes[i], pos);
    if (j < 0) return false;
    pos = j + partes[i].length;
  }
  return !ancla || pos === ruta.length;
}

export function permitido(r: Robots, bot: string, ruta = '/'): boolean {
  const b = bot.toLowerCase();
  let grupos = r.grupos.filter((g) => g.agentes.includes(b));
  if (!grupos.length) grupos = r.grupos.filter((g) => g.agentes.includes('*'));
  let mejor: Regla | null = null;
  for (const regla of grupos.flatMap((g) => g.reglas)) {
    if (!encaja(regla.ruta, ruta)) continue;
    if (!mejor || regla.ruta.length > mejor.ruta.length || (regla.ruta.length === mejor.ruta.length && regla.permite)) mejor = regla;
  }
  return mejor ? mejor.permite : true;
}
