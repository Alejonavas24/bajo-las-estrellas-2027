# Bajo las estrellas

Una cuenta regresiva de Año Nuevo, una historia por capítulos y una canción para compartir. La portada y la interfaz se publican en GitHub Pages. El contenido de cada capítulo vive en Supabase.

## Preparar la sorpresa

1. Abre una sola vez tu acceso privado de activación y elige un usuario y una contraseña. Vuelve a entrar desde el [panel](https://alejonavas24.github.io/bajo-las-estrellas-2027/#admin).
2. Añade capítulos, títulos, fotos y cartas. Usa **Guardar** después de editar. Las fotos se optimizan antes de subirlas. Puedes reorganizarlas y verlas completas al tocarlas.
3. Abre **Canción y cupón**. Pega el enlace HTTPS de una pista de Spotify o un video de YouTube, indica tu número de WhatsApp con el código de país y escribe el mensaje.
4. Prueba **Vista previa** para recorrer toda la historia. En **Canción y cupón**, pulsa **Ver el final** para revisar la última pantalla directamente. También puedes abrir [la vista privada del final](https://alejonavas24.github.io/bajo-las-estrellas-2027/#admin=final) con tu sesión del panel para ver la versión guardada.
5. Guarda los cambios y usa **Copiar invitación**. Comparte ese enlace completo solo con la persona elegida. Cualquiera que lo tenga podrá leer la carta y ver las fotos desde ahora. Al final de la historia, el contador reserva la canción y el bono hasta el 1 de enero de 2027 a las 00:00 de Colombia.

Para mostrar el reproductor, en Spotify elige **Compartir → Copiar enlace de la canción** y pega el enlace de `open.spotify.com/track/…` en el panel. Los enlaces regionales como `open.spotify.com/intl-es/track/…` también sirven. Spotify decide cuánto audio puede escuchar cada persona. El botón **Abrir en Spotify** permite ir a la canción si solo suena una muestra. Los enlaces cortos y los de YouTube conservan el botón externo. El reproductor se carga al ver el final desbloqueado o en la vista previa privada.

El enlace de WhatsApp solo prepara el mensaje. El cupón puede volver a usarse todas las veces que se quiera. Los datos guardados se actualizan sin publicar otra versión del código.

## Desarrollo y publicación

Usa Node.js 22.12 o posterior. Ejecuta `npm ci`. Copia `.env.example` en `.env.local` y asigna la clave publicable correspondiente. Nunca incluyas claves de servicio en Vite. El dominio del proyecto está en main.js y la política de seguridad de index.html. Para cambiar la base pública de las invitaciones, define VITE_PUBLIC_URL con la barra final.

- `npm run dev` inicia el sitio en el equipo.
- `npm test` comprueba la fecha, el contador y los enlaces.
- `npm run build` genera la carpeta dist y `npm run preview` sirve esa versión.
- Para actualizar GitHub Pages tras revisar los cambios, confirma el código fuente en main, envíalo a origin y ejecuta `npm run deploy`. Solo se publica el contenido generado en gh-pages. Pages debe apuntar a la raíz de esa rama.

## Backend

Los archivos de supabase/ describen la tabla, sus políticas, el depósito privado de fotos y la función regalo-2027. En el proyecto en uso ya están instalados. La función valida la invitación antes de entregar los capítulos y firmar enlaces temporales de las fotos. Solo entrega la canción, el teléfono y el mensaje de WhatsApp cuando la hora del servidor alcanza las 05:00 UTC del 1 de enero de 2027. El acceso administrativo utiliza Supabase Auth con un alias interno de usuario. La activación de un solo uso se invalida al elegir la contraseña. Por seguridad, el enlace de activación, la invitación y las fotos personales deben quedar fuera del repositorio, de incidencias y de capturas públicas.

La prueba de medianoche se puede hacer en un navegador aislado simulando las respuestas de reloj y lectura. No adelantes la fecha de la función en producción. El panel cuenta con vista previa privada para recorrer los capítulos sin cambiarla.
