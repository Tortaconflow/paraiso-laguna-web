# CÍDIKS — Conversión turística | Paraíso Laguna
Fecha: 18 de diciembre de 2026. Base: 170153b628b473a4c4823d0883ec26149ae0960f (v2.8.5). Rama aislada: feat/conversion-turistica-20261218. No publicar ni fusionar sin aprobación.

## Investigación aplicada
La investigación de mercado del 18/12 recoge prácticas de Baymard sobre fichas de experiencias, Arival sobre planificación y descubrimiento, referentes de tours y conversaciones públicas de viajeros. La muestra de comentarios es cualitativa; no demuestra el origen de la caída de reservas.
- [Baymard: Tours & Experience Booking](https://baymard.com/research/travel-tours-experience-booking)
- [Arival: descubrimiento y planeación de viajes](https://arival.travel/article/how-latam-travelers-plan-trips/)
- [Viajeros: bioluminiscencia en Puerto Escondido](https://www.reddit.com/r/PuertoEscondido/comments/1kqfxyo/bioluminescence_tour/)

## Registro de cambios
- Inicio ES/EN/FR: nuevos caminos según persona en destino o planeando un viaje; acceso a opiniones existentes y catálogo; CTA de consulta sin prometer reserva. Filtros abarcan 11 experiencias, cuentan resultados y ocultan grupos vacíos, con estados aria-pressed, hidden e inert. Categorías por interés, no por disponibilidad.
- 33 fichas: consulta de precio y disponibilidad; acceso a fecha y personas opcionales con mensaje localizado, enlace de opiniones, alternativa de WhatsApp. No se añaden nuevos precios, horarios, políticas ni inclusiones. Se mantiene catálogo original de 11 experiencias.
- Tres directorios: acceso contextual a consulta directa. Cotizador de inicio: nombre, notas, fecha y grupo no obligatorios; etiquetas para grupos 6–10 y más de 10; fecha mínima de Oaxaca.
- Calendario: iluminación lunar estimada, no estado en vivo ni predicción de brillo. Enlaces a la consulta y advertencia explícita de variabilidad; fecha destino como referencia.
- Conversión: teléfono original, mensajes naturales ES/EN/FR, origen legible de idioma/página/botón. GA4: whatsapp_click registra intención, no reserva; elimina datos del mensaje de los parámetros de eventos y deja de emitir generate_lead desde una apertura. No se verifica recepción de eventos. Revisar seguimiento automático de enlaces salientes en la configuración real de GA4 antes de publicar, para evitar URL con mensaje. No se enviaron mensajes.
- SEO: canonical, hreflang, metadescripción, idioma, robots, sitemap, enlaces y estructura existentes conservados. Se omitió el correo personal presente en pie y JSON-LD de las tres portadas para evitar exponerlo; confirmar correo comercial autorizado. Mismo número de WhatsApp. Cache-busting 2.9.0 en las 51 páginas. Se conserva el diseño costero, efectos navideños y el límite de 7/1/2027 00:00 hora de Oaxaca, sin nuevas dependencias.
- Accesibilidad: controles táctiles, opciones no obligatorias, ocultación real de tarjetas filtradas, foco visible, layout flexible y compatibilidad declarada con movimiento reducido; requiere revisión visual y tecnologías de asistencia.

## Auditoría y pruebas
Ejecutadas:
- node --check app.js y sintaxis de tests modificados.
- node --test tests/conversion-unit.cjs: 8/8. Ejecuta lógica real dentro de VM simulada: consultas ES/EN/FR, número, fecha localizada, privacidad de parámetros, estimación lunar y filtros.
- Validación estática de 51 HTML, 33 formularios de ficha, 2075 referencias internas (sin faltantes en snapshot), 44 imágenes únicas referenciadas por HTML verificadas con PIL, JSON-LD válido y comparación canonical/hreflang/lang/meta description con la base. No sustituye la validación de render ni todos los recursos dinámicos.
- git diff --check.

Pendientes (no declarar aprobadas): Playwright no pudo lanzar el navegador porque no existe su ejecutable Chromium en este entorno; Chrome remoto tampoco pudo conectar al servidor local. Se preparó tests/conversion.spec.js para 30 combinaciones de portada de 10 tamaños x 3 idiomas, pruebas de filtros/cotizador por idioma, 33 fichas a 390px y tres fechas de cierre de temporada. Ejecutar todas las pruebas históricas y nuevas. Verificar menú, galería, modales, sticky, consola, teclado, lector de pantalla, contraste, carga y métricas de rendimiento, Safari móvil real, los 10 tamaños, WhatsApp sin envío y activación navideña. Capturas antes/después: no generadas por falta de navegador. 
- Confirmado: filtros anteriores no cubrían las 11 experiencias como conjunto; cotizador exigía más campos; el widget se presentaba como estado vivo aunque era estimación. Diferencias cotejadas en código base.
- Pendiente: condiciones reales de operación, inclusiones, transporte, tarifas, precios totales, disponibilidad, políticas, edades, seguridad, idiomas de guías y punto de encuentro; revisar afirmaciones comerciales preexistentes y oferta InStock en schema. No modificar sin Juan.
- No determinada la causa de la reducción de reservas.

## Validación y reversión
En una copia de esta rama: npm ci, npx playwright install chromium (instalar Google Chrome estable si el config solicita channel chrome), node --test tests/conversion-unit.cjs, npm test. Para revisar archivo local: node tests/server.js y abrir http://127.0.0.1:3100. Capturar comparativa y probar en iPhone antes de producción; usar un entorno de previsualización separado con acceso acordado, nunca apuntar el dominio real antes de aprobar. Revertir los commits de esta rama en orden inverso, o descartar la rama sin tocar master. Si en futuro se fusiona, revertir en una rama de corrección (no reset/force).
## Medición y oportunidades
Medir sesiones relevantes, clics WhatsApp, consultas recibidas, cotizaciones, reservas confirmadas y tiempo de respuesta. Medir reservas por 100 sesiones relevantes y comparar periodos equivalentes; no confundir clic con consulta recibida. Registro operativo manual. MAREA, CRM, comparador avanzado, comisiones, audiovisual, redes sociales, pagos, disponibilidad sincronizada y GEO avanzado quedan fuera de esta intervención.
