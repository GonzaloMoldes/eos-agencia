export type Bloque = 'acceso' | 'claridad' | 'confianza' | 'respuestas';
export const BLOQUES: Record<Bloque, string> = {
  acceso: '¿Puede entrar la IA?',
  claridad: '¿Entiende quién eres?',
  confianza: '¿Puede comprobarlo?',
  respuestas: '¿Respondes a lo que se pregunta?',
};
