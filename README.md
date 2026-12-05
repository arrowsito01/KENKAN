# Tenkan ♡ — catálogo de anime con intros animadas

Página web estática (HTML + JS, sin instalar nada). Cada anime tiene su portada, banner,
música, una intro de entrada y una transición propia al darle "Ver episodio".

## Probarla en tu computadora
Abre una terminal en esta carpeta y ejecuta:

    python -m http.server 8000

y entra a http://localhost:8000
(También funciona abriendo `index.html` con doble clic, pero algunos navegadores bloquean
la descarga de la música; el sonido se activa con un modo alternativo.)

## Subirla a GitHub Pages
1. Crea un repositorio nuevo en GitHub (público).
2. Sube **el contenido** de esta carpeta (`index.html`, `app.js`, `sfx.js`, `animes.js`, `assets/`, `anime/`, `.nojekyll`).
   Puedes arrastrarlos a la página del repositorio ("Add file → Upload files").
3. En el repositorio: **Settings → Pages → Build and deployment**:
   Source: *Deploy from a branch*, Branch: *main*, carpeta */ (root)* → **Save**.
4. En uno o dos minutos tu página queda en `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.

## Los videos de los episodios
- GitHub no acepta archivos de más de 100 MB y Pages tiene un límite de ~1 GB en total.
- Opciones:
  - Pon el video en `anime/<id>/ep01.mp4` (si pesa menos de 100 MB; quita la línea del `.gitignore`).
  - O pon un enlace directo en `animes.js`: `{ n: 1, title: 'Episodio 1', src: 'https://...' }`.
  - O deja que cada visitante pulse **"Elegir archivo"** y reproduzca un video de su propia computadora
    (no se sube a ningún lado).
- Los videos y la música de las series tienen derechos de autor: si el repositorio es público,
  conviene no subirlos y usar la tercera opción.

## Agregar otro anime
En `animes.js` copia un bloque, cambia sus datos, pon su portada/banner/logo/música en `assets/`
y listo. Los campos `enterFx` y `playFx` eligen sus animaciones
(`pop`, `logo`, `calm`, `dark`, `paint` para la entrada; `workshop`, `notebook`, `vectors`, `heart`, `splat` para "Ver episodio").

## Notas
- Pensada para pantallas de escritorio. El sonido empieza con el primer clic (regla de los navegadores).
- El Rich Presence de Discord solo existe en la versión de escritorio (la app .exe).
