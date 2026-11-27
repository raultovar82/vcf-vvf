# Estadísticas privadas de VCFSTACK

ID de medición: G-YR4837JKW5. Proveedor: Google Analytics 4.

Los informes se consultan en https://analytics.google.com/analytics/web/ con una cuenta autorizada en la propiedad VCFSTACK. El acceso desde Modo Admin es un enlace al proveedor: los informes no se descargan a GitHub Pages ni se publican en el repositorio. No hay datos simulados ni un panel público de estadísticas.

## Configuración necesaria en el flujo web

En Administrar → Flujos de datos → VCFSTACK → Medición mejorada → engranaje → Vistas de página → Configuración avanzada, desactivar únicamente los cambios de página basados en eventos del historial del navegador. Guardar. La instalación usa vistas explícitas para evitar duplicados y distinguir las rutas del portal. No instalar simultáneamente el contenedor GTM-5LZKZ85D ni otra etiqueta GA4 para el mismo flujo.

## Informes

- Visitantes únicos estimados: Usuarios totales, por rango de fechas.
- Visitas: Sesiones, en Adquisición de tráfico.
- Páginas vistas: Vistas, en Páginas y pantallas.
- Artículos más consultados: filtrar la ruta /vcf-vvf/publicaciones/ y ordenar por Vistas. Las vistas no demuestran que se leyó todo el artículo.
- Origen: Fuente / medio de la sesión, en Adquisición de tráfico.

Las secciones dinámicas se reportan con rutas virtuales como /vcf-vvf/inicio y /vcf-vvf/biblioteca. El artículo conserva su ruta real. Los cambios de ancla dentro del artículo no son páginas nuevas.

## Privacidad y verificación

El sitio solicita aceptar o rechazar las estadísticas. No carga la etiqueta de Google antes de la aceptación. Guarda la preferencia por 180 días y permite cambiarla desde el pie de página. No habilita publicidad ni Google Signals. No registra las páginas de administración, búsquedas internas ni parámetros arbitrarios de URL. Los parámetros UTM se admiten para atribución; no incluir datos personales en campañas.

Verificar con una visita que acepte estadísticas y luego en el informe Tiempo real / DebugView de GA4. La recepción dentro de la cuenta solo puede confirmarse con acceso a esa propiedad. Los bloqueadores, las preferencias y los dispositivos diferentes afectan el conteo. No hay datos anteriores a la instalación.

Enlace sugerido para compartir en LinkedIn:
https://raultovar82.github.io/vcf-vvf/publicaciones/hyperarmor-vcf-9-1-2/?utm_source=linkedin&utm_medium=social&utm_campaign=hyperarmor
