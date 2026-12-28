---
titulo: "Por qué tus correos llegan a spam y cómo evitarlo"
h1: "Por qué mis correos llegan a spam y cómo evitarlo: SPF, DKIM y DMARC explicados"
descripcion: "¿Tus presupuestos o tu newsletter acaban en spam? Te explicamos qué piden Gmail y Outlook (SPF, DKIM y DMARC) y cómo comprobar tu dominio gratis."
fecha: 2026-12-28
tipo: articulo
etiquetas: ["email marketing", "marketing automation", "SPF", "DKIM", "DMARC"]
servicio: marketing-automation
herramienta: correo
faq:
  - p: "¿Qué es SPF, DKIM y DMARC?"
    r: "Son tres registros que se configuran en el DNS de tu dominio. SPF dice qué servidores pueden enviar correos en tu nombre; DKIM firma cada correo para demostrar que es tuyo y que nadie lo ha cambiado, y DMARC dice qué hacer con los correos que no pasan esas comprobaciones y te envía informes."
  - p: "¿Tengo que configurarlos si solo envío correos normales, sin newsletter?"
    r: "Sí. Desde 2024, Gmail y Yahoo exigen SPF o DKIM a cualquiera que les envíe correo, y los tres registros a quien envía en cantidad. Además, sin DMARC cualquiera puede enviar correos haciéndose pasar por tu empresa."
  - p: "¿Configurar SPF, DKIM y DMARC garantiza que no voy a acabar en spam?"
    r: "No, pero es la condición básica. También influyen el contenido del correo, la calidad de tu lista de contactos, cuántos te marcan como spam y la reputación de la herramienta de envío."
---

Envías un presupuesto y el cliente no contesta. A la semana te dice que lo ha encontrado en la carpeta de spam. O lanzas una newsletter que te ha costado una tarde preparar y casi nadie la abre. Antes de pensar que el problema es el asunto o el contenido, conviene revisar algo mucho más básico: si tu dominio demuestra que tus correos son tuyos.

En este artículo te explicamos qué miran Gmail, Outlook y Yahoo antes de dejar pasar un correo, en lenguaje claro, y cómo comprobar tu dominio en unos segundos. En [EOS Studio](/servicios/marketing-automation/) montamos flujos de email, WhatsApp y SMS, y esta revisión es lo primero que hacemos antes de enviar nada.

## Por qué un correo acaba en spam

Cada día se envían millones de correos falsos que se hacen pasar por bancos, empresas de mensajería o proveedores. Para defenderse, los grandes proveedores de correo comprueban si quien envía un correo tiene permiso para usar ese dominio. Si no pueden comprobarlo, desconfían.

Desde febrero de 2024, Gmail y Yahoo lo exigen de forma explícita:

- **A cualquiera que les envíe correo:** SPF o DKIM configurado.
- **A quien envía en cantidad** (miles de correos al día): SPF, DKIM y DMARC, un enlace para darse de baja con un clic y pocas quejas de spam.

Microsoft aplica requisitos parecidos en Outlook para los grandes remitentes. En la práctica, si tu dominio no tiene estos tres registros, juegas con desventaja aunque envíes pocos correos.

## Los tres registros que lo deciden, explicados fácil

### SPF: la lista de quién puede enviar en tu nombre

Es una lista con los servidores autorizados a enviar correos con tu dominio: tu correo (Google Workspace, Microsoft 365, tu hosting) y cada herramienta que envía en tu nombre (newsletter, CRM, tienda online). Los fallos más habituales:

- **No tenerlo.**
- **Tener dos.** Solo puede haber uno; con dos, ninguno vale.
- **Pasarse de consultas.** Cada servicio que añades cuenta, y si la lista necesita más de 10 consultas, muchos servidores la dan por rota.
- **Terminarlo en «+all»**, que autoriza a cualquier servidor del mundo.

### DKIM: la firma de cada correo

Es una firma digital que va en cada correo y demuestra que sale de verdad de tu empresa y que nadie lo ha tocado por el camino. Se activa en el panel de tu proveedor de correo y en cada herramienta de envío: cada una te da un registro para pegar en tu dominio.

### DMARC: qué hacer con los correos falsos

DMARC le dice al resto del mundo qué hacer con los correos que dicen ser tuyos pero no pasan SPF ni DKIM: dejarlos pasar, mandarlos a spam o rechazarlos. Además, te envía informes de quién está enviando correos con tu dominio. Lo normal es empezar en modo «solo observar» (p=none), revisar los informes unas semanas y después endurecerlo.

<aside class="cta-linea cta-linea--test">
<p><strong>Compruébalo gratis en unos segundos.</strong> Escribe tu correo o tu dominio y nuestro test revisa tu servidor de correo, SPF, DKIM y DMARC, te dice quién gestiona tu correo y qué tienes que cambiar. No enviamos nada: solo consultamos datos públicos.</p>
<a href="/test-correo/">Revisar mi correo gratis →</a>
</aside>

## Cómo comprobarlo tú mismo

Si quieres verlo con tus propios ojos, hay una prueba muy sencilla:

1. Envíate un correo desde tu cuenta de empresa a una cuenta de Gmail.
2. Ábrelo en Gmail, pulsa los tres puntos y elige «Mostrar original».
3. Mira las líneas de SPF, DKIM y DMARC: deben decir «PASS».

Haz lo mismo con un correo de tu herramienta de newsletter o de tu CRM. Cada herramienta necesita su propia configuración, y es muy habitual que el correo normal esté bien y la newsletter no.

## Además de los registros

Configurar SPF, DKIM y DMARC es la base, pero no lo es todo. También cuentan:

- **Tu lista de contactos.** Enviar a direcciones compradas o que nunca te dieron permiso dispara las quejas y las direcciones que rebotan.
- **El enlace de baja.** Si darse de baja cuesta, la gente pulsa «Es spam», y eso pesa mucho.
- **El contenido.** Un correo que es solo una imagen, con muchos enlaces o con palabras de oferta agresiva tiene más papeletas de acabar en spam.
- **La constancia.** Pasar de no enviar nada a mandar miles de correos de golpe levanta sospechas.

## Conclusión

Si tus correos llegan a spam, lo primero es comprobar que tu dominio demuestra que son tuyos. Con SPF, DKIM y DMARC bien configurados, tus presupuestos, facturas y newsletters llegan a la bandeja de entrada, y nadie puede hacerse pasar por tu empresa con facilidad.

En EOS Studio dejamos tu correo bien configurado y montamos los flujos de email, WhatsApp y SMS que hacen seguimiento de cada contacto, conectados con tu CRM. [Descubre cómo trabajamos el marketing automation](/servicios/marketing-automation/).
