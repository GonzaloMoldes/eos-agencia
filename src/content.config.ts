// Colecciones de contenido. El blog vive en src/content/blog/*.md: cada archivo
// es un artículo o una guía; el nombre del archivo es la URL (/blog/<archivo>/).
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    titulo: z.string(),
    h1: z.string().optional(),         // titular visible si debe ser distinto del <title>
    descripcion: z.string(),           // meta description (≈150-160 caracteres)
    fecha: z.coerce.date(),
    actualizado: z.coerce.date().optional(),
    tipo: z.enum(['guia', 'articulo']),
    // Nombre de una persona de src/data/equipo.ts ('equipo' = sin firma personal)
    autor: z.string().default('Gonzalo Moldes'),
    etiquetas: z.array(z.string()).default([]),
    servicio: z.string().optional(),   // slug de servicio relacionado (enlaza al final)
    borrador: z.boolean().default(false),
    recurso: z.string().optional(),    // id de src/data/recursos.ts: muestra el recuadro de descarga
    herramienta: z.enum(['visibilidad-ia', 'ficha-producto', 'medicion-anuncios', 'correo']).optional(),  // CTA hacia el test (página oculta): /test-<herramienta>/ (ver CtaTest.astro)
    // Preguntas frecuentes al final del artículo (con su schema FAQPage)
    faq: z.array(z.object({ p: z.string(), r: z.string() })).default([]),
  }),
});

export const collections = { blog };
