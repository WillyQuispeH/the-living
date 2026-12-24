# Servidor y despliegue

Todo lo que hay en el servidor sale de esta carpeta. Para mudarse a otro proveedor basta con repetir los pasos de «Servidor nuevo».

## Cómo está armado

```
Internet ──443/80──> Caddy (HTTPS automático) ──> 127.0.0.1:4300  www (sitio)
                                              └─> 127.0.0.1:4301  app-sanity (panel del blog)
```

| Archivo | Qué hace |
|---|---|
| `setup.sh` | Prepara un Ubuntu 24.04 limpio: actualizaciones, Git, Docker, Caddy, firewall, fail2ban, swap y SSH solo con clave |
| `Caddyfile` | Proxy y dominios. En el servidor: `/etc/caddy/Caddyfile` |
| `../docker-compose.yml` | Une los de `www/` y `app-sanity/`: los contenedores, sus puertos y sus límites |

En el servidor:

| Ruta | Contenido |
|---|---|
| `/home/theliving` | Copia del repositorio (git). No editar ahí: los cambios llegan con `git pull` |
| `/home/theliving/www/.env` · `/home/theliving/app-sanity/.env` | Copia del `.env.prod` de cada aplicación. No está en git: se copia a mano |
| volumen Docker `theliving_forms-data` | Formularios recibidos |

## Acceso

Solo con clave SSH: no hay contraseña ni acceso de `root`. Hay dos usuarios:

| Alias | Usuario | Para qué |
|---|---|---|
| `ssh theliving` | `theliving` | Desplegar y manejar los contenedores. No tiene `sudo`, pero manejar Docker equivale a ser administrador: dar acceso solo a gente de confianza |
| `ssh theliving-admin` | `ubuntu` | Administrar el servidor (Caddy, firewall, actualizaciones), con `sudo` |

La IP y el nombre del servidor están en el panel del proveedor (OVH). En `~/.ssh/config` de tu equipo:

```
Host theliving
    HostName <servidor>
    User theliving
    IdentityFile ~/.ssh/theliving_vps_ed25519
    IdentitiesOnly yes

Host theliving-admin
    HostName <servidor>
    User ubuntu
    IdentityFile ~/.ssh/theliving_vps_ed25519
    IdentitiesOnly yes
```

- **Dar acceso a otra persona:** que genere su clave (`ssh-keygen -t ed25519`) y agregar su `.pub` como una línea más en `~/.ssh/authorized_keys` del usuario que corresponda. No compartir la clave privada.
- **Quitarlo:** borrar esa línea.
- **Si se pierden todas las claves:** arrancar en modo rescate desde el panel del proveedor y agregar una nueva a `authorized_keys`. OVH envía las credenciales de rescate al correo del titular de la cuenta.

## Desplegar

Todo pasa por git. En tu equipo, commit y push. En el servidor, con `ssh theliving`:

```bash
git pull
docker compose build
docker compose up -d --wait
docker compose ps          # los dos deben decir (healthy)
```

Si el build falla, lo publicado sigue funcionando: los contenedores se cambian recién con `up`.

- **Desplegar otra rama:** `git fetch && git switch <rama>` y construir.
- **Volver atrás:** `git switch --detach <commit>` y construir. Para retomar, `git switch <rama>`.
- **No usar `git clean -x`:** borra los `.env`.

**Si cambian las variables**, copiar el archivo desde tu equipo y volver a construir:

```powershell
scp www/.env.prod theliving:www/.env
scp app-sanity/.env.prod theliving:app-sanity/.env
```

## Operación diaria

Con `ssh theliving`, que entra directo a la carpeta del proyecto:

```bash
docker compose ps                     # estado
docker compose logs -f --tail 100 www # registros
docker compose restart www            # reiniciar
df -h / && docker system df           # espacio
docker compose logs www | grep catalogo # de dónde salen las propiedades (Asset o respaldo)
docker image prune -f                 # borrar imágenes sin uso
```

Con `ssh theliving-admin`:

```bash
sudo journalctl -u caddy -n 50             # registros del proxy
sudo fail2ban-client status sshd           # IPs bloqueadas
```

**Ver el sitio sin dominio**, desde tu equipo y con `start-dev.ps1` detenido, porque usa los mismos puertos:

```powershell
ssh -N -L 4300:127.0.0.1:4300 -L 4301:127.0.0.1:4301 theliving
# http://localhost:4300 y http://localhost:4301
```

## Conectar los dominios

1. En el DNS, crear registros `A` hacia la IPv4 del servidor (y `AAAA` hacia la IPv6, si se usa).
2. Editar `servidor/Caddyfile`: agregar o descomentar el bloque del dominio (activo hoy: `sanity.theliving.cl`). Copiarlo y recargar:
   ```powershell
   scp servidor/Caddyfile theliving-admin:/tmp/Caddyfile
   ssh theliving-admin "sudo install -m 644 /tmp/Caddyfile /etc/caddy/Caddyfile && sudo caddy validate --config /etc/caddy/Caddyfile && sudo systemctl reload caddy"
   ```
3. Para el sitio: en `www/.env.prod` de tu equipo, poner la URL final en `NEXT_PUBLIC_SITE_URL`, copiarlo y construir (ver «Desplegar»): el valor queda dentro de la imagen, así que hay que reconstruir.
4. Para el panel: en sanity.io/manage → API → CORS origins, agregar la URL del panel con «Allow credentials».

## Servidor nuevo

1. Crear un Ubuntu 24.04 con tu clave pública. En OVH: *Reinstall my VPS*, pegar la clave y marcar «I do not wish to receive my VPS authentication codes by email»; si no se marca, Ubuntu exige cambiar una contraseña que llega al correo del titular. **Reinstalar borra el disco.**
2. Apuntar los alias `theliving` y `theliving-admin` de `~/.ssh/config` al servidor nuevo.
3. Preparar el servidor:
   ```powershell
   scp servidor/setup.sh servidor/Caddyfile theliving-admin:/tmp/
   ssh theliving-admin "sudo bash /tmp/setup.sh && sudo install -m 644 /tmp/Caddyfile /etc/caddy/Caddyfile && sudo systemctl reload caddy"
   ```
   `setup.sh` crea el usuario `theliving` con tus mismas claves. Comprobar que `ssh theliving` y `ssh theliving-admin` entran y reiniciar para cargar el kernel nuevo: `ssh theliving-admin "sudo reboot"`.
4. Tener `www/.env.prod` y `app-sanity/.env.prod`. Si se perdieron, recuperarlos del `.env` de cada carpeta en el servidor anterior.
5. Traer el código. La carpeta ya existe (es el home), así que no se usa `git clone`. Con `ssh theliving`:
   ```bash
   git init -b main && git remote add origin https://github.com/WillyQuispeH/the-living.git
   printf '/.*\n!/.dockerignore\n!/.gitignore\n!/.gitattributes\n' >> .git/info/exclude
   git fetch origin && git switch <rama>
   ```
   Si el repositorio es privado, agregar antes una *deploy key* de solo lectura en GitHub y usar la URL `git@github.com:…`.
   Copiar los `.env`, construir como en «Desplegar» y revisar el sitio por el túnel.
6. Copiar los formularios recibidos, si los hay (y `leads-pendientes.jsonl`, de la misma forma, si tiene contenido). En el servidor anterior:
   ```bash
   docker compose cp www:/app/data/forms.jsonl ~/forms.jsonl
   ```
   Pasar el archivo al nuevo y, ahí:
   ```bash
   docker compose exec -T www sh -c 'cat >> /app/data/forms.jsonl' < ~/forms.jsonl
   rm ~/forms.jsonl
   ```
   Contiene datos personales: borrar también las copias intermedias.
7. Cambiar el DNS y, cuando todo funcione, dar de baja el anterior.

## Respaldos

El código está en git y el blog en Sanity. Lo único que vive solo en el servidor es el volumen `forms-data`; los `.env.prod` están solo en tu equipo y en el servidor: guardar una copia en un gestor de contraseñas. OVH hace una copia automática diaria del VPS; para otro proveedor, confirmar que exista algo equivalente.
