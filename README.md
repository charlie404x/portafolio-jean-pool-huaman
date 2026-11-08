# Portafolio de Jean Pool Huaman De La Cruz

Sitio personal de un estudiante de Ingeniería de Software (UPC, Lima). Presenta su perfil,
sus habilidades técnicas organizadas por capa del sistema, sus proyectos académicos con su
arquitectura, su formación y un formulario de contacto.

## Diseño

Dirección visual **neofuturista**: fondo oscuro con una aurora de luz (cian, cobalto y violeta)
en movimiento lento, rejilla técnica y grano; superficies de vidrio con bordes luminosos y un brillo
que sigue al cursor; curvas fluidas (la foto va dentro de una cápsula con arco y órbitas);
tipografía cromada para los títulos y etiquetas técnicas en monoespaciada.

Los colores se controlan desde las variables al inicio de `css/styles.css`
(`--void`, `--cyan`, `--cobalt`, `--violet`, `--text`, `--muted`).

## Tecnologías

- HTML5 semántico, CSS3 y JavaScript sin frameworks ni dependencias.
- Estructura y patrón de módulos heredados de la plantilla **Hudson** de StyleShout.
- Animaciones con **GSAP 3.13** (ScrollTrigger y SplitText), autoalojado en `js/vendor/`.
- Tipografías **Archivo** y **JetBrains Mono** (variables, licencia SIL OFL) autoalojadas en `fonts/`.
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
js/main.js                 Menú, navegación activa, filtro de habilidades, diálogos, copiar correo, formulario
js/animations.js           Animaciones de entrada y al hacer scroll (GSAP)
js/vendor/                 GSAP, ScrollTrigger y SplitText (licencia estándar gratuita de GreenSock)
fonts/                     Archivo y JetBrains Mono (woff2) y sus licencias
images/profile/            Fotografías sin fondo en PNG y WebP (900 px y 560 px)
images/brand/              Icono JP de la cabecera (PNG y WebP, 2x y 3x)
images/certificados/       Certificado sin verificación en línea (BIG school)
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
  dentro de `#proyectos` y un `<dialog class="dialog">` al final del documento. Usa un id nuevo
  (`dlg-safecore`) y apúntalo desde el botón con `data-dialog-open="dlg-safecore"`.
- **Filtro de habilidades**: cada tecnología lleva `data-used="petcare neurozen ..."` con los
  proyectos donde se usó. Para un proyecto nuevo, añade su botón en `[data-stack-filter]`, su clave
  en `data-used` y su nombre en `PROJECT_NAMES` dentro de `js/main.js`.
- **Certificaciones**: la página muestra una fila por área; cada fila abre su ventana
  (`<dialog id="dlg-cert-...">`, al final de `index.html`) con qué es, qué aprendí y la lista de
  certificados. Para agregar un certificado, copia un `<li class="cert">` dentro de la ventana de su
  área y actualiza el contador de la fila. Los certificados sin enlace oficial (como el de BIG school)
  se guardan en `images/certificados/`.
- **CV**: el PDF está en `assets/cv/`. Si lo reemplazas, mantén el mismo nombre de archivo para que
  los botones de descarga sigan funcionando.
- **Correo**: aparece en `index.html` (sección Contacto y `action` del formulario) y en
  `CONFIG` dentro de `js/main.js`. Cámbialo en los tres lugares.

## Animaciones

Todas están en `js/animations.js`, agrupadas por sección:

- **Entrada**: cabecera, expansión del nombre, texto en cascada y la foto que se revela como cortina.
- **Scroll**: títulos que emergen línea por línea, capas de habilidades que se apilan, diagramas de
  arquitectura que se ensamblan capa por capa, filas de certificaciones en cascada.
- **Ventanas**: al abrir el detalle de un proyecto o de un área de certificaciones, su contenido aparece escalonado.
- **Detalles**: barra de progreso de lectura, cabecera que se oculta al bajar y reaparece al subir,
  parallax suave en las fotos y microinteracciones al pasar el cursor.

Si el sistema del visitante tiene activado "reducir movimiento", no se ejecuta ninguna animación.
Si GSAP no llega a cargar, el contenido se muestra igual a los 3 segundos.

Para ajustar la velocidad general, cambia los valores `duration` y `stagger` del archivo; para
desactivar una animación, comenta su llamada al final, en el bloque de inicialización.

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
