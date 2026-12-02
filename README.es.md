# Tizen Home Launcher

Una pantalla de inicio tranquila para teles Samsung (Tizen): una bienvenida corta, el reloj, el tiempo, fichas grandes
para las apps que usas, una fila para el resto, tus entradas y siempre una vuelta al inicio de Samsung. Opcional:
fondos que van cambiando con tu propio servidor de Jellyfin, y un salvapantallas con ellos.

> **¿Buscas algo más completo?** [free-my-tv](https://github.com/simbasjungles/free-my-tv) es una pantalla de inicio
> madura para Google TV, LG y Samsung, con recomendaciones, salvapantallas, muchas teles probadas y una comunidad
> activa. Este repo es un launcher pequeño y unas notas sacadas de una tele de 2024 con Tizen 9.

[English](README.md) · [Para agentes de IA](AGENTS.md) · [Lo aprendido en Tizen 9](docs/tizen9-lessons.md) (en inglés)

![La pantalla de inicio, con ajustes de ejemplo](docs/img/home.jpg)

## Qué hace

- **Bienvenida** solo al encender. Al volver de una app va directa al inicio.
- **Reloj y tiempo** de tu ciudad ([Open-Meteo](https://open-meteo.com), gratis, sin clave).
- **Fichas**:
  - Cada app enseña el icono que tiene la tele para ella; el paquete no trae logos de marcas.
  - Una app que no está instalada sale atenuada.
  - Las apps se buscan por el id de la tele, luego por el de la tienda y luego por el nombre.
- **Apps que dicen «abierta» sin abrirse.** Algunas apps en Tizen 9 responden «lanzada» y no se abre nada. El launcher
  comprueba que de verdad pasó a segundo plano; si no, prueba la forma siguiente y recuerda la que funcionó.
- **TV en directo y HDMI** a pantalla completa dentro del launcher, con el privilegio público `tv.window`. Volver
  regresa a él.
- **Inicio Samsung**: cierra el launcher, así el inicio de Samsung siempre está a una pulsación.
- **Fondos de Jellyfin** (opcional, solo lectura): lo nuevo de tu biblioteca, con un fundido cada 30 s y un zoom lento.
- **Salvapantallas**: tras 45 s sin tocar el mando, solo los fondos en movimiento (o un degradado). La protección del
  panel de la tele sigue funcionando.
- **Botones de color**:
  - **rojo**: lista las apps de la tele con sus ids, el último intento de abrir una app y las entradas (sirve para
    corregir un id);
  - **amarillo**: una carta de color, para distinguir los colores de la tele de los de la cámara del móvil;
  - **verde**: activa o quita el «modo grupo».
- Inglés y español.

Solo APIs y privilegios públicos: sin certificado de partner, nada nativo y sin cambiar ajustes de la tele.

## Requisitos

- Una tele Samsung con Tizen (probado en un modelo de 2024 con Tizen 9.0) y su mando.
- Un ordenador en la misma red, con Python 3.
- La CLI de [Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung) (o Tizen Studio de Samsung) para firmar e instalar.
- Una cuenta Samsung, para el certificado que exigen las teles de 2023 en adelante.

## Instalación, paso a paso

1. **Modo desarrollador en la tele.** Abre *Apps*, teclea `1 2 3 4 5` en el mando, activa *Developer mode* y pon en
   *Host PC IP* la dirección de tu ordenador. Reinicia la tele.
2. **Tus ajustes.** Copia `src/js/config.example.js` a `src/js/config.local.js` y cambia allí la ciudad, el idioma y
   las fichas. Para Jellyfin, mira [Configuración](#configuración).
3. **Empaqueta.** `python3 tools/package.py` crea `dist/TizenHomeLauncher-unsigned.wgt` y enseña su SHA-256.
4. **Comprueba la tele** (solo lectura): `apps2samsung-cli tv <IP de la tele>` enseña el modo desarrollador, la versión
   de Tizen y el DUID.
5. **Certificado, una vez.** `apps2samsung-cli cert --tv <IP de la tele> --prepare` abre el inicio de sesión de Samsung
   en un navegador de tu ordenador y crea un certificado para esa tele. Guárdalo: las actualizaciones tienen que ir
   firmadas con el mismo.
6. **Instala.** `apps2samsung-cli install dist/TizenHomeLauncher-unsigned.wgt --tv <IP de la tele>` lo firma y lo instala.
7. **Ábrelo.** `apps2samsung-cli launch TizHomeLn1.Launcher --tv <IP de la tele>`, o desde la lista de apps de la tele.
8. **Compruébalo.** Pulsa el botón rojo: las apps de tus fichas tienen que estar en la lista. Si una ficha dice «No
   está instalada», copia el id de esa lista a tu `config.local.js`, empaqueta e instala otra vez.

Para que se abra al encender la tele, pueden ayudar los ajustes de la propia tele: *Opciones de la pantalla de inicio*
→ *Ejecutar automáticamente la última app*, con el launcher como última app (dónde está depende del modelo). Ponlo el
primero en la fila del Smart Hub, y con Home y OK se abre.

### Actualizar

Empaqueta otra vez y repite el mismo `install`: actualiza encima y conserva los datos del launcher. Usa el mismo
certificado. La tele rechaza una actualización firmada con otro, y desinstalar borra lo guardado.

### Desinstalar

`apps2samsung-cli uninstall TizHomeLn1.Launcher --tv <IP de la tele>`, o en la tele: *Apps* → el launcher → *Eliminar*.

## Configuración

Todo está en `src/js/config.local.js`, una copia de `config.example.js` que nunca se sube al repositorio:

| Ajuste | Qué hace |
| --- | --- |
| `language` | `'en'` o `'es'` |
| `city` | `{name, latitude, longitude}`, para el tiempo |
| `main` | Las 5 fichas grandes: `{name, hint, color, glow, type: 'app', ids, match}` o `{type: 'source', source: 'TV'}` |
| `more` | La fila de abajo: apps, `{type: 'source', source: 'HDMI', number: 1}`, `{type: 'home'}`, `{type: 'settings'}` |
| `settingsIds` | Qué apps puede abrir la ficha de Ajustes (nunca las de red) |
| `jellyfin` | `{server, user, token}`, o `null` |
| `screensaverAfter`, `backdropEvery` | Segundos |

**Jellyfin.**
- Crea un usuario de Jellyfin sin administrador, sin permiso para borrar y con lectura de tus bibliotecas. Entra con
  él y saca su token de acceso y su id de usuario.
- Ponlos en `config.local.js`.
- Permite el servidor en `src/config.xml` con una línea `<access origin="http://<servidor>:8096" subdomains="false"/>`.
- El token acaba dentro del `.wgt` que crees, así que no compartas el paquete.
- El launcher solo lee: la lista de títulos y los fondos, que Jellyfin sirve sin token.

![La bienvenida](docs/img/welcome.jpg)

## Privacidad

Sin cuentas ni analíticas. El launcher habla con Open-Meteo (las coordenadas de tu ciudad) y, si lo pones, con tu
propio servidor de Jellyfin. Nada más sale de la tele.

## Licencia

MIT, mira [LICENSE](LICENSE). La fuente Outfit va con la SIL Open Font License 1.1 (`src/fonts/OFL.txt`).
