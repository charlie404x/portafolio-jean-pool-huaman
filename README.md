# Portafolio de Jean Pool Huaman De La Cruz

Sitio personal de un estudiante de Ingeniería de Software (UPC, Lima). Presenta su perfil,
sus habilidades técnicas organizadas por capa del sistema, sus proyectos académicos con su
arquitectura, su formación y un formulario de contacto.

## Diseño

Dirección visual **editorial técnica**: fondo oscuro neutro con rejilla de puntos y una luz ambiental
suave; composición en **bento grid**; títulos en Archivo expandida con acentos en *Instrument Serif*
itálica; etiquetas técnicas en monoespaciada; un único color de acción (lima) y dos tonos de apoyo
(lavanda y ámbar) que solo distinguen los proyectos. Vidrio moderado únicamente en la cabecera,
los chips de la foto y los diálogos.

Sistema de diseño en tres capas, al inicio de `css/styles.css`:

- **Primitivos**: `--ink-*` (fondos), `--bone-*` (textos), `--lime`, `--iris`, `--amber`.
- **Semánticos**: `--bg`, `--card`, `--text`, `--text-2`, `--text-3`, `--line`, `--primary`, `--secondary`, `--accent`.
- **Componentes**: `--btn-h`, `--card-bg`, `--glass-bg`, `--tone` (color de cada proyecto).

Escala tipográfica fluida (`--fs-display` … `--fs-label`), espaciado de 4 px (`--space-*`) y radios
(`--radius-*`). Para cambiar el color de acción basta con editar `--lime`.

## Tecnologías

- HTML5 semántico, CSS3 y JavaScript sin frameworks ni dependencias.
- Estructura y patrón de módulos heredados de la plantilla **Hudson** de StyleShout.
- Animaciones con **GSAP 3.13** (ScrollTrigger y SplitText), autoalojado en `js/vendor/`.
- Tipografías **Archivo**, **Instrument Serif** (itálica) y **JetBrains Mono** (licencia SIL OFL) autoalojadas en `fonts/`.
- Logotipos de tecnologías de **Simple Icons** (CC0), incluidos como sprite SVG en `index.html`.
- Node.js solo para el servidor local y la verificación de enlaces (opcional).

## Ejecutar en local

Requisito: Node.js 16 o superior. No hay que instalar paquetes.

```bash
npm install      # no descarga nada: el proyecto no tiene dependencias
npm start        # abre http://localhost:5173
npm run check    # verifica que existan todos los archivos y anclas referenciados
```

Sin Node también funciona:

```bash
python -m http.server 5173
```

Abrir `index.html` con doble clic funciona casi por completo, pero conviene un servidor local
para probar el formulario y la copia del correo.

## Estructura

```
index.html                 Página única con todas las secciones y los diálogos de proyectos
css/styles.css             Tokens de diseño, componentes y secciones (índice al inicio)
js/main.js                 Cabecera, menú móvil, navegación activa, filtro, diálogos, copiar correo, formulario
js/animations.js           Animaciones de entrada y al hacer scroll (GSAP)
js/vendor/                 GSAP, ScrollTrigger y SplitText (licencia estándar gratuita de GreenSock)
fonts/                     Archivo y JetBrains Mono (woff2) y sus licencias
images/profile/            Fotografías sin fondo en PNG y WebP (900 px y 560 px)
images/brand/              Icono JP de la cabecera (PNG y WebP, 2x y 3x)
images/certificados/       Certificado sin verificación en línea (BIG school) y su miniatura WebP
images/og/og-image.png     Vista previa al compartir el enlace en redes
assets/cv/                 CV en PDF
scripts/serve.js           Servidor estático local sin dependencias
scripts/check.js           Verificación de recursos, anclas e ids
favicon.ico, favicon-*.png, apple-touch-icon.png, android-chrome-*.png: icono JP en la pestaña y en celulares
site.webmanifest, robots.txt
```

## Editar el contenido

Todo el texto está en `index.html`, agrupado por secciones con comentarios.

- **Agregar un proyecto** (por ejemplo, SafeCore): copia un bloque `<article class="project">`
  dentro de `.projects__grid` (ajusta su `--tone`, su índice `P/04` y el diagrama `.schema`) y un
  `<dialog class="dialog">` al final del documento. Usa un id nuevo (`dlg-safecore`) y apúntalo desde
  el botón con `data-dialog-open="dlg-safecore"`.
- **Tecnologías**: cada una es un `<li class="tech">` con su icono (`#t-…` del sprite) y su color de
  marca en `style="--brand:#…"`, que aparece al pasar el cursor.
- **Filtro de habilidades**: cada tecnología lleva `data-used="petcare neurozen ..."` con los
  proyectos donde se usó. Para un proyecto nuevo, añade su botón en `[data-stack-filter]`, su clave
  en `data-used` y su nombre en `PROJECT_NAMES` dentro de `js/main.js`.
- **Certificaciones**: la página muestra una tarjeta por área; cada tarjeta abre su ventana
  (`<dialog id="dlg-cert-...">`, al final de `index.html`) con qué es, qué aprendí y la lista de
  certificados. Para agregar un certificado, copia un `<li class="cert">` dentro de la ventana de su
  área y actualiza el contador de la tarjeta (`.area__count-num`) y el total del hero. Los certificados sin enlace oficial (como el de BIG school)
  se guardan en `images/certificados/`.
- **CV**: el PDF está en `assets/cv/`. Si lo reemplazas, mantén el mismo nombre de archivo para que
  los botones de descarga sigan funcionando.
- **Correo**: aparece en `index.html` (sección Contacto y `action` del formulario) y en
  `CONFIG` dentro de `js/main.js`. Cámbialo en los tres lugares.

## Animaciones

Todas están en `js/animations.js`:

- **Entrada**: cabecera, el nombre que emerge línea por línea, el retrato que se revela como cortina
  y los chips que aparecen al final.
- **Scroll**: títulos línea por línea (SplitText), tarjetas en cascada, tecnologías escalonadas,
  diagramas de arquitectura que se ensamblan, capas y cursos que entran desde la izquierda.
- **Interacción**: brillo que sigue al cursor en las tarjetas, inclinación sutil del retrato,
  indicador deslizante en la navegación, un pulso que recorre el diagrama de un proyecto al pasar
  el cursor y diálogos con contenido escalonado.
- **Detalles**: barra de progreso de lectura y cabecera que se oculta al bajar y reaparece al subir.

Si el sistema tiene activado "reducir movimiento", no se ejecuta ninguna animación. Si GSAP no carga,
el contenido se muestra igual. Ninguna animación queda en bucle permanente.

## Formulario de contacto

Usa [FormSubmit](https://formsubmit.co), que reenvía los mensajes al correo sin servidor propio.

1. Publica el sitio y envía un mensaje de prueba desde el formulario.
2. FormSubmit enviará un correo de activación a `jeanpool192021@gmail.com`. Confírmalo.
3. Desde ese momento los mensajes llegan a tu bandeja.

Si el envío falla, el formulario muestra un enlace que abre el cliente de correo del visitante con
el mensaje ya escrito.

## Desplegar

Es un sitio estático: se publica subiendo la carpeta tal cual.

- **GitHub Pages**: sube el contenido a un repositorio, ve a *Settings → Pages*, elige la rama
  `main` y la carpeta `/ (root)`.
- **Netlify** o **Vercel**: importa el repositorio. No hay comando de build y el directorio de
  publicación es la raíz.

Después de publicar, conviene cambiar `og:image` en `index.html` por la URL absoluta
(por ejemplo `https://tu-dominio/images/og/og-image.png`) para que LinkedIn y WhatsApp muestren la
vista previa en todos los casos.

## Créditos

- Plantilla base: [Hudson de StyleShout](https://styleshout.com). Su licencia exige mantener el
  enlace de crédito, que está en el pie de página.
- Animaciones: [GSAP](https://gsap.com) de GreenSock, bajo su licencia estándar gratuita.
- Tipografías: Archivo, de Omnibus-Type, y JetBrains Mono, de JetBrains (SIL Open Font License, ver `fonts/`).
