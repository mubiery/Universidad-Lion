# Universidad Authenticator — Formulario para Render

Proyecto Node.js listo para GitHub + Render.

## Ejecutar local

```bash
npm install
npm start
```

Abre: http://localhost:3000

## Admin

Usuario: `admin`  
Clave: `admin`

## Cambiar respuestas correctas

En Render puedes agregar variables de entorno:

- `RESPUESTA_CORRECTA_1`
- `RESPUESTA_CORRECTA_2`

También puedes editarlas en `server.js`.

## Render

Build Command:

```bash
npm install
```

Start Command:

```bash
npm start
```

Para que `respuestas.json` no se pierda al redeploy, usa Persistent Disk y define:

```bash
DATA_DIR=/var/data
```
