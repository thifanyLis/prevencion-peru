# Prevención e información ante el Fenómeno El Niño

Primer avance independiente del módulo 2. React con JavaScript, Bootstrap 5, Leaflet, Node.js/Express y PostgreSQL. Versión 1.0, 11 de diciembre de 2026.

## Ejecutar en Windows con PostgreSQL instalado

Requisitos: Node.js 22.12 o superior (probado con 24.19), npm y PostgreSQL 18 o 19 instalado en su ruta habitual. No requiere pgAdmin, una cuenta de usuario ni una clave de Google Maps. La primera instalación necesita internet.

Abre PowerShell en esta carpeta y ejecuta:

```powershell
powershell -ExecutionPolicy Bypass -File .\INICIAR-DEMO.ps1
```

El script instala las dependencias, crea un clúster local propio en `.runtime/pgdata`, crea la base `prevencion`, aplica la migración, carga el piloto, compila e inicia la aplicación. La base escucha únicamente en `127.0.0.1:55433`, con autenticación local de confianza para esta demostración. No modifica tu servicio PostgreSQL existente. La web abre en **http://localhost:3000/prevencion**.

Si esos puertos ya están ocupados, usa:

```powershell
powershell -ExecutionPolicy Bypass -File .\INICIAR-DEMO.ps1 -DatabasePort 55434 -WebPort 3001
```

Conserva el mismo puerto de base en siguientes arranques. Detén primero la web con Ctrl+C y luego la base con:

```powershell
powershell -ExecutionPolicy Bypass -File .\DETENER-DEMO.ps1
```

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
