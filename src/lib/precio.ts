// Todos los precios de la web van sin IVA: se añade al pintarlos, en un solo sitio.
/** Periodo de un plan: «/mes» → «/mes + IVA»; «pago único» → «+ IVA · pago único». */
export const periodoIva = (p: string) => (p.startsWith('/') ? `${p} + IVA` : `+ IVA · ${p}`);
/** Precio de un extra: «desde 290 € · pago único» → «desde 290 € + IVA · pago único». */
export const precioIva = (p: string) => (p.includes(' · ') ? p.replace(' · ', ' + IVA · ') : `${p} + IVA`);
