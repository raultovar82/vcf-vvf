# VCFSTACK — portal VCF / VVF

Proyecto preparado para **https://raultovar82.github.io/vcf-vvf/**.
Nombre de cuenta: `raultovar82`. Nombre exacto del repositorio: `vcf-vvf`.
Esta dirección se activa al publicar desde esa cuenta; el paquete no reserva la cuenta ni crea el repositorio.

## Qué incluye

- Diseño adaptable con blanco, azul petróleo, turquesa y la franja verde–turquesa–violeta de la referencia.
- Inicio con presentación, soluciones, video destacado y recursos.
- Seis fichas de soluciones VCF 9.
- Webinars/videos con búsqueda, filtros, fecha, ponente, material de apoyo y reproducción a demanda.
- Biblioteca técnica con buscador y filtros.
- Modo Admin con Decap CMS y backend GitHub; edición de contenido y subida de materiales.
- Servicio OAuth preparado para Cloudflare Workers. Solo el servicio de autenticación va en Cloudflare; el portal permanece en GitHub Pages.
- Flujo GitHub Actions para publicar después de cada cambio.

La colección inicial tiene dos videos oficiales enlazados desde la página Private AI Services de VMware y diez referencias técnicas. **No hay grabaciones propias ni fechas de webinars inventadas.** Los enlaces a fabricantes pueden cambiar o requerir acceso. Los videos externos dependen de la disponibilidad y las restricciones del proveedor.

## 1. Publicar el portal

1. Entra con la cuenta **raultovar82** en GitHub.
2. Crea un repositorio llamado **vcf-vvf**. Para GitHub Free, úsalo público. No subas documentos confidenciales: el sitio y sus archivos serán públicos.
3. Sube **el contenido de esta carpeta** a la raíz del repositorio, conservando `site`, `oauth`, `tests` y `.github/workflows/pages.yml`. No subas el ZIP como un solo archivo. Si usas la carga web, verifica que `.github` se haya cargado; puede estar oculta en tu explorador de archivos.
4. En Settings → Pages → Build and deployment → Source, selecciona **GitHub Actions**.
5. En Actions ejecuta **Publicar VCFSTACK** si no se ejecutó automáticamente. Espera a que termine correctamente.
6. Abre **https://raultovar82.github.io/vcf-vvf/**.

No requiere compilar ni instalar Node en el servidor: se publica únicamente el contenido de `site/`. Los archivos OAuth y las guías no se publican con el portal.

## 2. Activar el Modo Admin

El panel requiere una configuración inicial real de autenticación. No tiene una contraseña genérica ni una simulación de acceso. Una cuenta GitHub puede editar únicamente si tiene permiso de escritura en `raultovar82/vcf-vvf`.

### A. Crear el servicio de autenticación

1. En tu cuenta Cloudflare crea un Worker, por ejemplo **vcfstack-cms-auth**.
2. Despliega el código de `oauth/worker.mjs` como módulo ES. También puedes desplegar con Wrangler desde la carpeta `oauth`, utilizando el archivo `wrangler.toml` incluido. La elección de cuenta y plan corresponde al propietario.
3. Copia la dirección HTTPS asignada al Worker, por ejemplo `https://vcfstack-cms-auth.TU-SUBDOMINIO.workers.dev`. Es un ejemplo; debes usar la dirección real que entregue Cloudflare.

### B. Crear la aplicación OAuth en GitHub

En GitHub: Settings → Developer settings → OAuth Apps → New OAuth App.

| Campo | Valor |
|---|---|
| Application name | VCFSTACK Editor |
| Homepage URL | https://raultovar82.github.io/vcf-vvf/ |
| Authorization callback URL | URL REAL DEL WORKER seguida de `/callback` |

Crea la aplicación y genera su Client Secret. Guarda Client ID y Client Secret en el servicio de autenticación, no en el repositorio ni en los archivos públicos.

### C. Configurar el Worker

En Settings → Variables and Secrets del Worker:

| Variable | Tratamiento | Valor |
|---|---|---|
| GITHUB_CLIENT_ID | Secret | Client ID de la aplicación OAuth |
| GITHUB_CLIENT_SECRET | Secret | Client Secret de la aplicación OAuth |
| STATE_SECRET | Secret | Cadena aleatoria de al menos 32 caracteres; recomendamos 64 hexadecimales |
| SITE_ORIGIN | Variable | https://raultovar82.github.io |
| GITHUB_REPO | Variable | raultovar82/vcf-vvf |

Puedes generar STATE_SECRET localmente con `openssl rand -hex 32`. No compartas el resultado en chats ni lo subas al repositorio. Publica de nuevo el Worker después de configurar sus variables.

El proveedor usa cookies HttpOnly/Secure, PKCE, verificación del estado OAuth, validación del permiso de escritura en el repositorio y un destino exacto para postMessage. No acepta un dominio arbitrario indicado por el navegador.

La aplicación OAuth solicita **public_repo**, el scope usado aquí para publicar en un repositorio público. GitHub OAuth no limita ese scope a un único repositorio: revisa los permisos al autorizar y utiliza una cuenta editora con acceso limitado a los repositorios necesarios. Las restricciones de la organización pueden exigir aprobación del propietario. Este flujo no está configurado para repositorios privados ni para renovar tokens OAuth con expiración obligatoria.

### D. Conectar el editor

Edita `site/admin/settings.json` y coloca la URL real del Worker:

```json
{
  "authBaseUrl": "https://TU-WORKER-REAL.workers.dev"
}
```

Guarda el cambio. GitHub Actions actualizará el sitio. Abre **https://raultovar82.github.io/vcf-vvf/admin/** → **Iniciar sesión con GitHub**. Si el navegador bloquea la ventana emergente, permítela para ese sitio. En organizaciones, comprueba también la autorización OAuth/SSO de la aplicación.

## 3. Editar desde la página

1. Entra a Modo Admin e inicia sesión con una cuenta editora.
2. Abre **Contenido del portal → Inicio, soluciones, webinars y biblioteca**.
3. Cambia los textos o agrega elementos en sus listas.
4. Para un webinar agrega un identificador único sin espacios, título, descripción, solución, tipo, fecha, ponente, idioma, URL de video y material de apoyo opcional. Activa **Visible en el portal**.
5. Para un recurso agrega el enlace o sube un archivo; puedes marcarlo como destacado en Inicio y como descargable.
6. Publica. Se guarda un commit en GitHub y se ejecuta el flujo de Pages. Espera al despliegue antes de comprobar el cambio público.

La categoría debe coincidir con los nombres cortos de las soluciones. Conserva identificadores únicos. Para videos se admiten URL HTTPS de YouTube y Brightcove; otras plataformas abren el enlace externo sin iframe. Para archivos, mantén tamaños moderados y usa únicamente material autorizado para publicación pública.

Los archivos JSON pueden editarse también directamente en GitHub si el servicio OAuth no está disponible. Los visitantes seguirán viendo el último contenido publicado.

## 4. Alcance y requisitos externos

- El login protege **la edición**, no la lectura de las páginas o los documentos públicos.
- GitHub administra las contraseñas y el MFA de los editores. El portal no almacena contraseñas.
- El editor usa Decap CMS 3.15.1 y js-yaml 4.1.0 desde sus CDN. Actualiza y prueba estas dependencias de forma controlada.
- El navegador del editor recibe el token GitHub durante la sesión del CMS; no debe usarse en equipos no confiables. Revoca la autorización de la aplicación desde GitHub cuando ya no sea necesaria.
- No se usa una base de datos de usuarios, formulario de registro público ni contraseña compartida.
- Las tipografías de Google Fonts tienen alternativas locales si no hay conectividad.
- No se carga el reproductor externo hasta seleccionar un video.
- Sin acceso autenticado del propietario no se puede completar ni verificar el despliegue real de GitHub/OAuth. El paquete se entrega preparado para esa activación.

## 5. Verificación y mantenimiento

Con Node 20 o posterior: `npm run check` y `npm test` (sin instalar dependencias).

Lista de aceptación después de publicar:

- Cargar las cuatro secciones en escritorio y teléfono.
- Buscar un recurso, combinar filtros y verificar un resultado vacío.
- Abrir la ficha de una solución y sus recursos relacionados.
- Verificar reproducción de cada video en la red del cliente y los enlaces de material.
- Confirmar que una cuenta sin permisos no pueda publicar.
- Publicar un pequeño cambio desde el CMS y verificar el commit, el despliegue y el contenido final.
- Subir y abrir un PDF de prueba público.
- Cerrar sesión y revocar autorizaciones que no deban persistir.

El repositorio conserva el historial. Para revertir contenido, restaura el commit pertinente y deja que el flujo publique la versión corregida.

## Referencias

- https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site
- https://decapcms.org/docs/github-backend/
- https://decapcms.org/docs/external-oauth-clients/
- https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
- https://www.vmware.com/products/cloud-infrastructure/vcf-private-ai-services

Diseño independiente basado en la paleta de referencia. Los nombres VMware y Broadcom se usan para identificar tecnologías y fuentes, no para afirmar afiliación oficial.
