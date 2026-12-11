# Prevención e información ante el Fenómeno El Niño

Primer avance independiente del módulo 2. React con JavaScript, Bootstrap 5, Leaflet, Node.js/Express y PostgreSQL. Versión 1.0, 11 de diciembre de 2026.

## Abrir y ejecutar en Visual Studio Code (Windows)

### 1. Instalar los requisitos

Antes de iniciar, instala:

- [Visual Studio Code](https://code.visualstudio.com/).
- [Git para Windows](https://git-scm.com/downloads/win), necesario para clonar y recibir actualizaciones. Después de instalarlo, cierra y vuelve a abrir VS Code.
- [Node.js](https://nodejs.org/) 22.12 o superior, que incluye npm. El proyecto se probó con Node.js 24.19.
- [PostgreSQL](https://www.postgresql.org/download/windows/) 18 o 19. El script busca su instalación en `C:\Program Files\PostgreSQL\18\bin` o `C:\Program Files\PostgreSQL\19\bin`.

La primera instalación necesita internet. El script prepara una base local propia para la demostración; no necesitas crearla desde pgAdmin ni configurar una contraseña para ese arranque.

### 2. Clonar el repositorio (recomendado para el equipo)

Clonar crea una copia del proyecto conectada a GitHub. Se hace una sola vez; después puedes recibir los cambios publicados con `git pull`, sin descargar otro ZIP.

**Desde Visual Studio Code:**

1. Abre **Visual Studio Code**.
2. Presiona **Ctrl + Shift + P** para abrir la paleta de comandos.
3. Escribe **Git: Clone** (o **Git: Clonar**) y selecciona ese comando.
4. Pega la URL del repositorio y presiona **Enter**:

   ```text
   https://github.com/thifanyLis/prevencion-peru.git
   ```

5. Elige una carpeta donde guardar el proyecto, por ejemplo **Documentos**. Git creará dentro una carpeta llamada `prevencion-peru`.
6. Cuando VS Code pregunte si deseas abrir el repositorio clonado, selecciona **Abrir** (**Open**).
7. Continúa con el paso 3 para comprobar la carpeta y luego inicia la aplicación con el paso 4.

**Alternativa desde PowerShell:** abre una terminal en la carpeta donde quieres guardar el proyecto y ejecuta:

```powershell
git clone https://github.com/thifanyLis/prevencion-peru.git
cd prevencion-peru
```

Después abre esa carpeta mediante **Archivo → Abrir carpeta…** en VS Code. Si el comando `code` está disponible en tu terminal, también puedes ejecutar `code .` desde `prevencion-peru`.

**Si ya clonaste el proyecto**, abre esa misma carpeta. Para recibir cambios posteriores, sigue la sección **7. Actualizar el proyecto cuando haya cambios en GitHub**.

#### Alternativa: descargar el ZIP

También puedes abrir este repositorio en GitHub, seleccionar **Code → Download ZIP**, extraerlo con **Extraer todo** y abrir la carpeta resultante en VS Code. Una descarga ZIP no queda conectada a GitHub: para trabajar en equipo y actualizar con `git pull`, utiliza la clonación.

### 3. Abrir la carpeta correcta en VS Code

1. Abre **Visual Studio Code**.
2. Selecciona **Archivo → Abrir carpeta…** (**File → Open Folder…**).
3. Busca la carpeta clonada o extraída y abre la que contiene estos archivos:

   ```text
   README.md
   package.json
   INICIAR-DEMO.ps1
   src/
   server/
   ```

   Según cómo descargaste el proyecto, puede llamarse `prevencion-peru`, `prevencion-peru-main` o estar dentro de otra carpeta. Lo importante es que `INICIAR-DEMO.ps1` y `package.json` aparezcan directamente en el explorador lateral de VS Code.

### 4. Iniciar la aplicación desde la terminal

1. En VS Code, selecciona **Terminal → Nueva terminal** (**Terminal → New Terminal**).
2. Comprueba que la terminal seleccionada sea **PowerShell**. Puedes elegirla desde la flecha junto al botón **+** del panel de terminal.
3. Copia este comando, pégalo en la terminal y presiona **Enter**:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\INICIAR-DEMO.ps1
   ```

4. Espera mientras se instalan las dependencias, se prepara PostgreSQL, se cargan los datos del piloto y se compila la interfaz. La primera ejecución puede tardar varios minutos.
5. Cuando aparezca este mensaje, la aplicación estará lista:

   ```text
   M2 listo: http://localhost:3000/prevencion (postgres)
   ```

Mantén esa terminal abierta mientras uses la aplicación.

### 5. Abrir la página en el navegador

Abre Chrome, Edge u otro navegador y entra en:

**http://localhost:3000/prevencion**

También puedes mantener presionada la tecla **Ctrl** y hacer clic en el enlace que aparece en la terminal de VS Code.

Al entrar, pulsa **Explorar el piloto de Trujillo** para recorrer la demostración. `localhost` corresponde a la computadora donde ejecutaste el proyecto: subir el código a GitHub no inicia un servidor público.

### 6. Detenerla y volver a abrirla

Para detener la web, selecciona su terminal y presiona **Ctrl + C**. Después, ejecuta este comando para detener la base local de la demostración:

```powershell
powershell -ExecutionPolicy Bypass -File .\DETENER-DEMO.ps1
```

Para usarla otro día, abre la misma carpeta en VS Code y repite el comando de inicio del paso 4. Los datos locales permanecen en `.runtime/pgdata`; los acuerdos y la mochila se conservan en el navegador donde los marcaste.

### 7. Actualizar el proyecto cuando haya cambios en GitHub

Cuando se publiquen nuevos cambios en la rama `main`, cada compañero puede actualizar su copia clonada así:

1. Abre en VS Code la misma carpeta `prevencion-peru` que clonaste.
2. Si la aplicación está ejecutándose, detén la web con **Ctrl + C** en su terminal.
3. En la terminal PowerShell de esa carpeta, descarga los cambios:

   ```powershell
   git pull --ff-only origin main
   ```

   Si aparece `Already up to date`, ya tienes los cambios publicados. Si Git muestra un error por cambios locales o ramas divergentes, resuélvelo con el equipo antes de continuar; conserva tus modificaciones.

4. Cuando la actualización termine sin errores, instala las dependencias indicadas por la nueva versión:

   ```powershell
   npm.cmd ci
   ```

5. Cuando termine la instalación, vuelve a iniciar la aplicación:

   ```powershell
   powershell -ExecutionPolicy Bypass -File .\INICIAR-DEMO.ps1
   ```

6. Espera el mensaje `M2 listo` y abre o recarga **http://localhost:3000/prevencion**. Si usabas puertos alternativos, conserva esos mismos parámetros y abre su enlace correspondiente.

El script vuelve a aplicar las migraciones, cargar los catálogos del piloto y compilar la interfaz. La base de datos de cada compañero sigue siendo local; las marcas personales de mochila y acuerdos permanecen en su navegador.

Los cambios deben estar **guardados en un commit y subidos a GitHub** para que los demás puedan recibirlos. Guardar un archivo en la computadora de una persona no actualiza automáticamente las copias del resto del equipo. Quien solo quiera consultar la demostración puede limitarse a clonar, actualizar e iniciar; no necesita subir cambios.

### Si aparece un problema al iniciar

| Mensaje o situación | Qué hacer |
|---|---|
| No se encuentra `INICIAR-DEMO.ps1` | Abre la carpeta que contiene ese archivo. Si la terminal quedó en otra ubicación, abre una nueva terminal desde la carpeta del proyecto. |
| No aparece **Git: Clone** o no se reconoce `git` | Instala Git para Windows y cierra y vuelve a abrir VS Code. |
| No se reconoce `node` o `npm` | Instala Node.js y cierra y vuelve a abrir VS Code para que reconozca la instalación. |
| No se encuentra PostgreSQL | Instala PostgreSQL 18 o 19 en la ruta habitual, o usa la instalación manual explicada más abajo. |
| El puerto está ocupado | Si ya tenías abierta la aplicación, usa esa terminal o detenla antes de volver a iniciar. Para otra instancia, consulta el comando de puertos alternativos de abajo. |
| La página no abre | Revisa que la terminal haya mostrado `M2 listo`, que siga ejecutándose y que estés usando el puerto indicado en su enlace. |

Para usar puertos alternativos:

```powershell
powershell -ExecutionPolicy Bypass -File .\INICIAR-DEMO.ps1 -DatabasePort 55434 -WebPort 3001
```

En ese caso abre **http://localhost:3001/prevencion**. Conserva los mismos puertos en los siguientes arranques. Si la base local ya estaba ejecutándose, detén primero la web y ejecuta `DETENER-DEMO.ps1` antes de cambiar de puerto.

### Dónde editar el código

- `src/main.jsx`: pantallas e interacciones de React.
- `src/style.css`: diseño y estilos.
- `server/`: API de Express y acceso a los datos.
- `data/`: catálogos y datos del piloto.

Para ver cambios con el arranque de demostración, guarda los archivos, detén la aplicación y vuelve a ejecutar `INICIAR-DEMO.ps1`; el script recompila la interfaz. El procedimiento manual siguiente también permite usar el servidor de desarrollo con recarga automática.

## Instalación manual desde cero

En Windows, añade temporalmente los ejecutables de tu instalación de PostgreSQL al PATH:

```powershell
$env:Path = 'C:\Program Files\PostgreSQL\18\bin;' + $env:Path
npm.cmd ci
createdb -h localhost -p 5432 -U postgres prevencion
Copy-Item .env.example .env
notepad .env
```

Configura en `.env` la contraseña real de tu usuario PostgreSQL. Codifica los caracteres especiales de la contraseña como componente de URL. Ejemplo:

```dotenv
DATABASE_URL=postgresql://postgres:TU_CLAVE@localhost:5432/prevencion
PORT=3000
DATA_MODE=postgres
SENAMHI_SYNC=true
SYNC_INTERVAL_MS=1800000
M3_URL=
M4_URL=
```

Con el servidor PostgreSQL en ejecución:

```powershell
npm.cmd run db:migrate
npm.cmd run db:seed
npm.cmd run build
npm.cmd start
```

Abre http://localhost:3000/prevencion. Las migraciones y la carga se pueden repetir. No borran la base ni las marcas del navegador. Para editar con recarga automática, detén `start` y usa `npm.cmd run dev`. El modo sin conexión se prueba con `build` y `start`, porque el service worker no se registra en desarrollo.

Alternativa con Docker Desktop instalado: `docker compose up -d --wait`, copia `.env.example` a `.env` y conserva `postgres:postgres@localhost:5432/prevencion`. Después ejecuta migración, carga y arranque como arriba. Docker Compose se entrega como opción; no se ejecutó en esta computadora.

Para una demostración sin servidor de base de datos, usa `DATA_MODE=snapshot`. La interfaz y la API leen los JSON fechados; se identifica la copia en avisos y no se presenta una consulta en vivo. El modo PostgreSQL es el normal y fue probado con una base real.

## Qué demostrar en 5 minutos

1. Entra en Preparación familiar. La selección inicial es Todo el Perú. Abre el piloto de Trujillo y recorre Antes, Durante y Después. Marca un acuerdo y recarga: conserva el avance.
2. En Avisos oficiales, revisa los vigentes y próximos, emisor, ámbito, inicio/fin y última consulta exitosa en hora Perú. Abre el aviso exacto en SENAMHI. El Historial contiene el aviso 004-2025, claramente vencido.
3. Abre Inundación y evacuación. En Trujillo aparece el mapa 23 del plan provincial, página 69 del PDF, con riesgo medio y alto, año 2017. Cambia a El Porvenir y a Evacuación: el plano ANA de 2015 es una referencia histórica y no ofrece navegación actual. Prueba Mapa y detalle y Lista. Cambia a Lima: no conserva planos de Trujillo.
4. En Mochila, marca dos artículos, recarga y desmarca uno. Filtra por categoría y pendientes. Las marcas no modifican los acuerdos familiares.
5. En Salud aparece primero Dónde atenderme. En Trujillo abre la ficha institucional del Hospital Belén. Horario por confirmar y atención reciente no confirmada son estados distintos. En El Porvenir abre Buscar boticas: el enlace contiene distrito, provincia y Perú.
6. En Prevención y mapa de dengue, elige Trujillo y semana 01/2025 de prueba. El distrito Trujillo tiene 5 de 20 casos sintéticos: 25 %. Cambiar de distrito mantiene el total provincial. Florencia de Mora muestra cero; el corte incompleto muestra Sin dato y retira los porcentajes. Los valores del mapa y la tabla usan la misma respuesta.
7. Para offline: espera el mensaje del pie «Guías y mochila listas para usar sin conexión», visita Avisos y Mochila una vez, desconecta la red y recarga. Guías, marcas y mochila siguen disponibles. Los avisos indican copia sin conexión y vigencia sin verificar. El mapa base, Google Maps, fuentes y documentos externos requieren internet.

## Fuentes y cobertura

- **Territorio nacional:** catálogo oficial INEI **2022, 1891 distritos**. Se incluye el XLSX original y su transformación a JSON. Es una versión territorial fechada, no una lista administrativa actualizada a 2026. Los nuevos distritos requieren actualizar el catálogo. Todos los nombres se muestran en listas dependientes; UBIGEO solo se usa en contratos internos.
- **ENFEN:** comunicado 01-2025, 17/01/2025, región Niño 1+2. Referencia histórica para explicar el fenómeno; no se infiere un estado actual ni una alerta distrital.
- **SENAMHI:** consulta automatizada comprobada el 11/12/2026, canal HTML público con `AVMET_FILAS` (JSON) y configuración `avmet-config` en las fichas. No se encontró ni se presume una API pública documentada de avisos. Se consulta desde Express; no necesita CORS del proveedor en el navegador. `robots.txt` devolvió 404 durante la comprobación: esto no es una garantía contractual de estabilidad ni un límite oficial de frecuencia. Se eligió 30 minutos como frecuencia conservadora del piloto. Revalidar condiciones con SENAMHI antes de desplegar masivamente.
- **Cartografía de inundación:** CENEPRED, julio de 2017. Mapa 23 en el plan provincial; el plano incorporado se identifica a sí mismo como 09. Se conserva el PDF exacto y su leyenda. No se inventaron polígonos de riesgo.
- **Evacuación:** ANA, San Idelfonso, setiembre de 2015. Aplicabilidad actual no confirmada. Solo PDF y referencia de cobertura. No se calculan trayectos ni se declaran vías transitables.
- **Límites distritales:** servicio oficial MINAM `ServicioUbigeo/MapServer/0`; consulta en WGS84, filtro `IDPROV='1301'`. Son límites referenciales, distintos de una capa de peligro. Versión no declarada en el servicio. El mapa base es OpenStreetMap, con atribución visible.
- **Preparación y mochila:** INDECI y PCM. Fuentes específicas junto a cada bloque/artículo. Los lugares de obtención son orientativos; no se anuncia stock ni un comercio verificado.
- **Salud:** ficha oficial del Hospital Belén. No se inventan coordenadas, códigos RENIPRESS ni horarios. Cobertura inicial de una ficha; enlace al directorio nacional para ampliar la consulta.
- **Dengue:** **datos sintéticos explícitos para P01/P02**. No se ha importado ni certificado un corte oficial del CDC. El enlace al conjunto del CDC se identifica como recurso para futura importación, no como origen de las cifras mostradas.

En [FUENTES.md](docs/FUENTES.md) están los recursos exactos, atribuciones y licencias. Los enlaces externos abren otra pestaña. Las fechas de publicación, revisión del recurso y sincronización tienen significados separados.

## Sincronización de avisos desde M2

`SENAMHI_SYNC=true` consulta al arrancar y cada 30 minutos, evitando ejecuciones simultáneas. No depende de otro integrante. Para consultar manualmente desde el servidor:

```powershell
npm.cmd run sync:avisos
```

El botón ciudadano vuelve a leer el estado y las fichas de M2. La tarea del servidor controla las consultas al proveedor. No expone una ruta pública de escritura ni permite publicar avisos.

Se valida identificador, emisor, periodo, ámbito provincial estructurado y fuente exacta. No se ejecuta JavaScript del proveedor: se usa `JSON.parse`. Se comprueba la coincidencia entre índice y ficha. Cualquier cambio de formato o consulta parcial impide declarar éxito y conserva la última consulta exitosa. Las correcciones actualizan la misma clave. Los retiros se reconocen por cancelación explícita o desaparición del conjunto activo de una consulta completa. Una copia de más de una hora se identifica como pendiente de actualización. Consultar el detalle sectorial oficial sigue siendo necesario: una provincia en el aviso no implica que todos sus distritos estén afectados.

Pendiente: canal automático de activación de quebradas, avisos hidrológicos y un acuerdo formal de servicio/frecuencia con el proveedor. Hay enlaces oficiales para la consulta externa.

## Pruebas

Con PostgreSQL configurado, la web detenida o en otra terminal:

```powershell
npm.cmd test
```

Con la web de producción ejecutándose en puerto 3000 y Google Chrome instalado:

```powershell
node scripts/browser-checks.js
node scripts/reflow-checks.js
node scripts/edge-checks.js
node scripts/map-fallback-check.js
```

Las pruebas del navegador usan un perfil temporal y datos locales. El informe se guarda en `docs/evidencia/resultados-browser.json`; las capturas en la misma carpeta. No es necesario descargar Chromium si tienes Chrome instalado. Repite con la web de prueba: P06 realiza inserciones y elimina su propia ficha de prueba en esa base.

Resultado y límites de cada P01–P14: [PRUEBAS.md](docs/PRUEBAS.md). Se ejecutaron pruebas de dominio, PostgreSQL real, navegador, redimensionado y offline. El documento adjunto era una especificación de referencia, no autorización para publicar avisos o alterar otros módulos. Se respetó el orden de navegación solicitado en el chat.

## Integración posterior

Entrada estable `/prevencion`; rutas `/prevencion/preparacion`, `/avisos`, `/mapas`, `/mochila`, `/salud` bajo ese prefijo. La API independiente comparte el origen de la web y puede montarse en el servidor grupal. Reubicar solo este módulo conserva los identificadores de artículos y las claves de guardado.

| Ruta GET | Datos / filtros |
|---|---|
| `/api/health` | Estado PostgreSQL y modo |
| `/api/territorios?departamento=13&provincia=1301` | Nombres y códigos internos de listas dependientes |
| `/api/guias`, `/api/mochila`, `/api/contexto` | Catálogos con fuente y periodo |
| `/api/avisos?ubigeo=130101` | Avisos, ámbito original y estado de consulta |
| `/api/mapas?tipo=inundacion&ubigeo=130101` | Cobertura y planos históricos |
| `/api/mapas/:id` | Ficha y leyenda completas |
| `/api/centros?ubigeo=130101` | Fichas de establecimientos |
| `/api/cortes` | Periodos disponibles y etiqueta de prueba |
| `/api/dengue?anio=2025&semana=1&provincia=1301&ubigeo=130101&corte=prueba-2025-01` | Total provincial previo al filtro, filas y cobertura |
| `/api/geometria` | GeoJSON oficial referencial del piloto |

M1 puede enlazar la entrada. M3 y M4 se conectan mediante `M3_URL` y `M4_URL`; mientras estén vacíos se ofrece el directorio oficial de salud. M5 puede enlazar las rutas estables. No se fingen módulos de compañeros.

Persistencia: `distrito`, `fuente`, `aviso`, `corte_dengue`, `dengue_semanal`, `capa_mapa`, relaciones territoriales y catálogos JSONB versionables en `contenido`. SQL parametrizado, claves únicas y conteos no negativos. Credenciales solo en servidor. Las marcas permanecen en `m2.plan.v1` y `m2.mochila.v1` de localStorage. Los filtros territoriales se conservan en sessionStorage. Sin geolocalización, cuentas, analítica ni datos personales.

## Pendientes declarados

Importación y conciliación de un corte oficial CDC; actualización del UBIGEO posterior a 2022; verificación de una versión territorial compatible más reciente; más establecimientos oficiales; confirmación municipal de planes operativos; capas vectoriales oficiales de riesgo y evacuación; integración con M3/M4/M5; alojamiento final y pruebas de carga. El comportamiento de error y la cobertura ausente están implementados para esas conexiones pendientes.

Código generado con asistencia de IA. Revisar estas limitaciones y citar herramientas, bibliotecas y fuentes al presentar el avance.
