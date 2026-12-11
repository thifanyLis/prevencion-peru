import React, { useEffect, useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { House, Bell, Map, Backpack, HeartPulse, ExternalLink, ShieldCheck, Info, MapPinOff, MapPin, ClipboardCheck, Waves, LockKeyhole, RefreshCw, Store, WifiOff, Wifi, Phone, HandHeart, Droplets, Utensils, Cross, Bath, Flashlight, Radio, Volume2, Shirt, Files, Accessibility, Circle } from 'lucide-react';
import { mapsUrl, renderableRoutes } from '../server/domain.js';
import './style.css';
const Icons = {
  House,
  Bell,
  Map,
  Backpack,
  HeartPulse,
  ExternalLink,
  ShieldCheck,
  Info,
  MapPinOff,
  MapPin,
  ClipboardCheck,
  Waves,
  LockKeyhole,
  RefreshCw,
  Store,
  WifiOff,
  Wifi,
  Phone,
  HandHeart,
  Droplets,
  Utensils,
  Cross,
  Bath,
  Flashlight,
  Radio,
  Volume2,
  Shirt,
  Files,
  Accessibility,
  Circle
};
const sections = [['preparacion', 'Preparación familiar', 'House'], ['avisos', 'Avisos oficiales', 'Bell'], ['mapas', 'Inundación y evacuación', 'Map'], ['mochila', 'Mochila de emergencia', 'Backpack'], ['salud', 'Salud', 'HeartPulse']];
const fmt = x => x ? new Intl.DateTimeFormat('es-PE', {
  timeZone: 'America/Lima',
  dateStyle: 'medium',
  timeStyle: 'short'
}).format(new Date(x)) : 'Aún no registrada';
function Icon({
  name,
  size = 22,
  ...props
}) {
  const C = Icons[name] || Icons.Circle;
  return <C size={size} strokeWidth={1.7} aria-hidden="true" {...props} />;
}
function External({
  href,
  children,
  className = ''
}) {
  return <a className={className} href={href} target="_blank" rel="noopener noreferrer">{children} <Icon name="ExternalLink" size={15} /><span className="visually-hidden"> (abre una pestaña nueva)</span></a>;
}
function Source({
  source
}) {
  if (Array.isArray(source)) return source.map(s => <Source key={s.url} source={s} />);
  return source && <div className="source"><strong>{source.entity}</strong> · {source.period}<br /><External href={source.url}>{source.title}</External><br />Revisión: {source.reviewed} · <span>enlace oficial externo</span>{source.verification === 'unavailable' && <p>Recurso no disponible en la última comprobación. Enlace pendiente de revisión.</p>}</div>;
}
function Notice({
  children,
  type = 'info'
}) {
  return <div className={`notice ${type}`} role="status"><Icon name={type === 'warn' ? 'Info' : 'ShieldCheck'} /><div>{children}</div></div>;
}
function Empty({
  children
}) {
  return <div className="empty"><Icon name="MapPinOff" size={28} /><h3>Información aún no disponible</h3><p>{children}</p><p>Las guías, el plan familiar y la mochila siguen disponibles.</p></div>;
}
function useMarks(key) {
  const [warning, setWarning] = useState(false);
  const [marks, setMarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || '{}');
    } catch {
      return {};
    }
  });
  function toggle(id) {
    setMarks(old => {
      const next = {
        ...old,
        [id]: !old[id]
      };
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        setWarning(true);
      }
      return next;
    });
  }
  return [marks, toggle, warning];
}
async function api(path) {
  const r = await fetch('/api/' + path);
  if (!r.ok) throw Error('No se pudo consultar la API');
  const data = await r.json();
  return {
    ...data,
    cached: r.headers.get('X-M2-Cache') === 'offline'
  };
}
function useData(path) {
  const [value, set] = useState({
    loading: true,
    rows: []
  });
  const [revision, refresh] = useState(0);
  useEffect(() => {
    let active = true;
    set({
      loading: true,
      rows: []
    });
    api(path).then(d => active && set(d)).catch(e => active && set({
      error: e.message,
      rows: []
    }));
    return () => {
      active = false;
    };
  }, [path, revision]);
  return [value, () => refresh(x => x + 1)];
}
function DataState({
  data
}) {
  return data.loading ? <p role="status">Consultando información…</p> : data.error ? <Notice type="warn">No se pudo consultar. Revisa tu conexión. La ausencia de resultados no está confirmada.</Notice> : data.cached ? <Notice type="warn">Copia sin conexión. La vigencia actual no pudo verificarse.</Notice> : null;
}
function Territory({
  zone,
  setZone
}) {
  const [d] = useData('territorios');
  const [p] = useData(`territorios?departamento=${zone.dep}`);
  const [t] = useData(`territorios?departamento=${zone.dep}&provincia=${zone.prov}`);
  const name = (list, id) => list?.find(x => x.code === id)?.name;
  useEffect(() => {
    const names = [name(d.departments, zone.dep), name(p.provinces, zone.prov), name(t.districts, zone.dist)].filter(Boolean);
    const next = names.length ? names.join(' / ') : 'Todo el Perú';
    if (next !== zone.label) setZone(z => ({
      ...z,
      label: next
    }));
  }, [d, p, t, zone.dep, zone.prov, zone.dist]);
  return <section className="territory" aria-label="Elige tu territorio"><div className="territory-title"><Icon name="MapPin" /><div><strong>Tu zona, tu preparación</strong><span>Consulta por nombre. No necesitas códigos.</span></div></div><div className="row g-3 align-items-end"><div className="col-12 col-md-4"><label htmlFor="department">Departamento</label><select className="form-select" id="department" value={zone.dep} onChange={e => setZone({
          dep: e.target.value,
          prov: '',
          dist: '',
          label: ''
        })}><option value="">Todo el Perú</option>{d.departments?.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div><div className="col-12 col-md-4"><label htmlFor="province">Provincia</label><select className="form-select" id="province" disabled={!zone.dep} value={zone.prov} onChange={e => setZone({
          ...zone,
          prov: e.target.value,
          dist: ''
        })}><option value="">Todas las provincias</option>{p.provinces?.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div><div className="col-12 col-md-4"><label htmlFor="district">Distrito</label><select className="form-select" id="district" disabled={!zone.prov} value={zone.dist} onChange={e => setZone({
          ...zone,
          dist: e.target.value
        })}><option value="">Todos los distritos</option>{t.districts?.map(x => <option key={x.code} value={x.code}>{x.name}</option>)}</select></div></div><div className="territory-foot"><span><strong>Zona activa:</strong> {zone.label || 'Actualizando selección…'}</span><button className="btn btn-link" onClick={() => setZone({
        dep: '13',
        prov: '1301',
        dist: '130101',
        label: 'LA LIBERTAD / TRUJILLO / TRUJILLO'
      })}>Explorar el piloto de Trujillo</button></div><small>Catálogo INEI 2022 · 1891 distritos. Los distritos creados después de este corte requieren actualizar el catálogo.</small>{(d.error || p.error || t.error) && <Notice type="warn">No se pudo actualizar el selector. Puedes continuar con las guías y la mochila.</Notice>}</section>;
}
function WeatherDrawing() {
  return <svg viewBox="0 0 420 240" role="img" aria-labelledby="weather-title"><title id="weather-title">Esquema ilustrativo: mar más cálido, humedad y lluvias en la costa</title><defs><pattern id="water" width="48" height="24" patternUnits="userSpaceOnUse"><path d="M0 12Q12 0 24 12T48 12" fill="none" stroke="#61a6ad" strokeWidth="2" /></pattern></defs><circle cx="315" cy="57" r="30" fill="#f2ce74" /><path d="M0 160L110 160L190 140L250 152L320 97L420 160V240H0Z" fill="#c1d3c8" /><path d="M0 166Q100 146 205 170L195 240H0Z" fill="#417f8a" /><path d="M0 176Q100 156 204 180L195 240H0Z" fill="url(#water)" /><path d="M250 120L320 97L420 160L420 240H195L205 170Z" fill="#9fb5a7" /><path d="M122 111C90 111 89 74 116 72C114 36 163 30 176 57C202 41 233 60 228 83C260 89 251 118 226 117Z" fill="#f3f8f7" /><g stroke="#acd7d9" strokeWidth="4"><path d="M145 130l-7 18M173 130l-7 18M202 130l-7 18" /></g><g fill="#f5ad72"><path d="M60 153q-13-19 0-38q13-19 0-38" stroke="#f5ad72" strokeWidth="4" fill="none" /><path d="M91 151q-13-17 0-32q13-18 0-32" stroke="#f5ad72" strokeWidth="4" fill="none" /></g><g fontFamily="sans-serif" fontSize="15" fill="#18343a"><text x="23" y="219" fill="white">Mar más cálido</text><text x="273" y="210">Costa peruana</text><text x="135" y="28">Humedad y lluvias</text></g></svg>;
}
function Preparation({
  navigate
}) {
  const [data] = useData('guias');
  const [context] = useData('contexto');
  const [stage, setStage] = useState('antes');
  const [marks, toggle, warn] = useMarks('m2.plan.v1');
  const guide = data.rows?.find(x => x.id === stage);
  const plan = data.rows?.find(x => x.id === 'plan');
  const ctx = context.rows?.[0];
  const count = Object.values(marks).filter(Boolean).length;
  return <><section className="hero"><div><span className="eyebrow">PREVENCIÓN QUE EMPIEZA EN CASA</span><h1>Una familia preparada<br />actúa con más calma.</h1><p>Entiende El Niño y organiza pequeños acuerdos para cuidar a quienes más quieres.</p><button className="btn btn-primary" onClick={() => document.getElementById('family-plan')?.scrollIntoView({
          behavior: 'smooth'
        })}><Icon name="ClipboardCheck" /> Preparar mi plan familiar</button><span className="hero-note"><Icon name="ShieldCheck" size={17} /> Guías para familias de todo el Perú</span></div><div className="weather-art"><WeatherDrawing /><span>Esquema ilustrativo · no es un pronóstico</span></div></section>
 <div className="section-heading"><div><span className="eyebrow">ENTENDER PARA PREPARARNOS</span><h2>¿Qué ocurre con El Niño?</h2></div><span className="label-pill">Información con respaldo oficial</span></div>
 <div className="two-col"><article className="panel"><Icon name="Waves" size={30} /><h3>El mar y la lluvia están conectados</h3><p>{ctx?.description}</p><p>En Trujillo, la preparación contempla lluvias intensas, inundaciones y posibles activaciones de quebradas. Consulta el aviso de tu zona para conocer el evento concreto.</p><Source source={data.rows?.find(x => x.id === 'antes')?.source} /></article><article className="panel context-card"><span className="label-pill">Referencia histórica · ENFEN</span><h3>Un comunicado del fenómeno tiene su propio ámbito</h3><p>{ctx?.scope}</p><p>Este comunicado de enero de 2025 se incluye para explicar la fuente. Su estado histórico no describe la situación actual ni genera un aviso distrital.</p><Source source={ctx?.source} /></article></div>
 <div className="section-heading"><div><span className="eyebrow">PASO A PASO</span><h2>Qué hacer en cada momento</h2></div></div><DataState data={data} /><div className="segmented" aria-label="Etapa de preparación">{[['antes', 'Antes'], ['durante', 'Durante'], ['despues', 'Después']].map(([id, label]) => <button key={id} className={stage === id ? 'selected' : ''} aria-pressed={stage === id} onClick={() => setStage(id)}>{label}</button>)}</div>
 {guide && <article className="panel guide"><h3>{guide.title}</h3><div className="guide-steps">{guide.items.map((text, i) => <div key={text}><span className="step-number">{i + 1}</span><p>{text}</p></div>)}</div><Source source={guide.source} /><div className="actions"><button className="btn btn-outline-primary" onClick={() => navigate('mapas')}>Consultar planos de mi zona</button>{stage === 'despues' && <button className="btn btn-outline-primary" onClick={() => navigate('salud')}>Dónde atenderme</button>}</div></article>}
 <article className="panel family-plan" id="family-plan"><div className="section-heading"><div><span className="eyebrow">TRES ACUERDOS, UN PRIMER PASO</span><h2>Mi plan familiar</h2></div><strong className="progress-count">{count} de 3 acuerdos</strong></div><p>Conversemos en casa y marquemos cada acuerdo cuando esté listo.</p><div className="progress" role="progressbar" aria-label="Acuerdos familiares" aria-valuenow={count} aria-valuemin="0" aria-valuemax="3"><div className="progress-bar" style={{
          width: count / 3 * 100 + '%'
        }} /></div>{plan?.items.map((text, i) => <label className="check-row" key={text}><input type="checkbox" checked={!!marks['agreement-' + i]} onChange={() => toggle('agreement-' + i)} /><span>{text}</span><small>{marks['agreement-' + i] ? 'Preparado' : 'Pendiente'}</small></label>)}<p className="privacy"><Icon name="LockKeyhole" size={16} /> Solo guardamos las marcas en este navegador. Sin nombres, teléfonos ni domicilios.</p>{warn && <Notice type="warn">El navegador impide guardar. Las marcas durarán durante esta sesión.</Notice>}<Source source={plan?.source} /><button className="btn btn-primary" onClick={() => navigate('mochila')}><Icon name="Backpack" /> Continuar con mi mochila</button></article></>;
}
function Alerts({
  zone
}) {
  const code = zone.dist || zone.prov || zone.dep;
  const [data, refresh] = useData(`avisos?ubigeo=${code}`);
  const [tab, setTab] = useState('actual');
  const historical = data.rows?.filter(a => a.historical || ['Vencido', 'Retirado'].includes(a.status));
  const current = data.rows?.filter(a => !a.historical && !['Vencido', 'Retirado'].includes(a.status));
  const rows = tab === 'historial' ? historical : current;
  return <><PageTitle eyebrow="CONSULTA DIRECTA DESDE ESTE MÓDULO" title="Avisos oficiales" text="Comprueba el ámbito y la vigencia antes de tomar una decisión." /><div className="panel sync-panel"><div><strong>SENAMHI · canal meteorológico</strong><p>Última consulta exitosa: {fmt(data.sync?.lastSuccess)} (hora Perú)</p><span>{data.sync?.message || 'Consultando estado del canal…'}</span></div><button className="btn btn-outline-primary" onClick={refresh}><Icon name="RefreshCw" /> Consultar actualización</button></div><DataState data={data} />{data.sync && data.sync.state !== 'success' && <Notice type="warn">{data.sync.state==='error'?'Falló la última consulta. Se conserva la copia anterior con su fecha.':data.sync.state==='stale'?'La copia necesita una actualización.':'La consulta en vivo todavía está pendiente.'} No es posible afirmar que tu zona esté sin avisos. Puedes consultar el canal oficial o el historial identificado.</Notice>}<div className="segmented"><button className={tab === 'actual' ? 'selected' : ''} aria-pressed={tab === 'actual'} onClick={() => setTab('actual')}>Vigentes y próximos</button><button className={tab === 'historial' ? 'selected' : ''} aria-pressed={tab === 'historial'} onClick={() => setTab('historial')}>Historial ({historical?.length || 0})</button></div>{!data.loading && !data.error && !rows?.length && <div className="panel"><h3>{data.sync?.state === 'success' && !data.cached ? 'Sin avisos publicados para esta zona' : 'Consulta actual no verificada'}</h3><p>Abre el canal oficial para comprobar las publicaciones actuales.</p></div>}{rows?.map(a => <article className="panel alert-card" key={a.id}><div className="badges"><span className="label-pill">{a.historical ? 'Histórico · vencido' : a.status + (data.cached || data.sync?.state!=='success'?' · según copia':'')}</span><span className={`level level-${a.level.toLowerCase()}`}>Nivel {a.level}</span></div><h2>{a.title}</h2><p><strong>Emisor:</strong> {a.issuer} · Aviso {a.number}</p><p><strong>Ámbito publicado:</strong> {a.scope}</p><div className="date-grid"><div><span>Inicio · hora Perú</span><strong>{fmt(a.start)}</strong></div><div><span>Fin · hora Perú</span><strong>{fmt(a.end)}</strong></div></div><p>{a.historical ? 'Esta ficha permite demostrar la consulta. No es un aviso vigente.' : 'Sigue las indicaciones de las autoridades y revisa el detalle del aviso.'}</p><Source source={a.source} /></article>)}<div className="two-col"><article className="panel"><h3>Avisos meteorológicos</h3><p>Lluvia, viento y otros eventos publicados por SENAMHI.</p><External href="https://www.senamhi.gob.pe/?p=aviso-meteorologico">Consultar canal oficial</External></article><article className="panel"><h3>Posible activación de quebradas</h3><p>Este canal tiene una consulta propia. Su integración automática sigue pendiente.</p><External href="https://www.senamhi.gob.pe/servicios/?p=aviso-activacion-quebrada">Consultar avisos de quebradas</External></article></div></>;
}
function PageTitle({
  eyebrow,
  title,
  text
}) {
  return <div className="page-title"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>;
}
const EMPTY_MAP_ROWS = [];
function GeoMap({
  geometry,
  rows = EMPTY_MAP_ROWS,
  district = '',
  onSelect = () => {},
  colored = false,
  vector = null
}) {
  const ref = useRef();
  const [tileError, setTileError] = useState(false);
  useEffect(() => {
    if (!ref.current || !geometry?.features?.length) return;
    const map = L.map(ref.current, {
      scrollWheelZoom: false,
      zoomAnimation: false,
      fadeAnimation: false,
      markerZoomAnimation: false
    }).setView([-8.08, -79.04], 10);
    map.attributionControl.setPrefix('Leaflet');
    const tiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
      maxZoom: 18
    }).addTo(map);
    tiles.on('tileerror', () => setTileError(true));
    const features = geometry.features.filter(f => !district || f.properties.IDDIST === district);
    const layer = L.geoJSON({
      ...geometry,
      features
    }, {
      style: f => {
        const value = rows.find(r => r.ubigeo === f.properties.IDDIST)?.cases;
        return {
          color: '#294e54',
          weight: 1.5,
          fillColor: !colored ? '#9fc2be' : value == null ? '#bfc5c9' : value === 0 ? '#ecf7f3' : value < 5 ? '#88c7b6' : value < 8 ? '#398f87' : '#145e63',
          fillOpacity: .8
        };
      },
      onEachFeature: (f, l) => {
        const r = rows.find(r => r.ubigeo === f.properties.IDDIST);
        l.bindTooltip(`${f.properties.NOMBDIST}: ${colored ? r?.cases == null ? 'Sin dato' : r.cases + ' casos de prueba' : 'límite referencial'}`);
        l.on('click', () => onSelect(f.properties.IDDIST));
      }
    }).addTo(map);
    if (layer.getBounds().isValid()) map.fitBounds(layer.getBounds(), {
      padding: [20, 20]
    });
    if (vector) {
      const v = L.geoJSON(vector, {
        style: {
          color: '#145e63',
          weight: 4
        },
        pointToLayer: (f, latlng) => L.circleMarker(latlng, {
          radius: 7,
          color: '#145e63',
          fillOpacity: 1
        })
      }).addTo(map);
      if (v.getBounds().isValid()) map.fitBounds(v.getBounds(), {
        padding: [20, 20]
      });
    }
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(ref.current);
    return () => {
      ro.disconnect();
      map.stop();
      map.remove();
    };
  }, [geometry, rows, district, colored, vector]);
  return <div><div className="leaflet-map" ref={ref} role="region" aria-label={colored ? 'Mapa de dengue con datos de prueba; valores disponibles en la tabla' : 'Mapa referencial de distritos; planos disponibles en la lista'} />{tileError && <Notice type="warn">No se pudo cargar el mapa base. Los límites disponibles y la tabla siguen siendo consultables.</Notice>}<p className="map-caption">Límites referenciales: MINAM, ServicioUbigeo · versión no declarada en el servicio; consulta 11/12/2026. El mapa base requiere conexión. <External href="https://geoservidorperu.minam.gob.pe/arcgis/rest/services/ServicioUbigeo/MapServer/0">Fuente de geometría</External></p></div>;
}
function Maps({
  zone
}) {
  const [type, setType] = useState('inundacion');
  const [view, setView] = useState('map');
  const [data] = useData(`mapas?tipo=${type}&ubigeo=${zone.dist || zone.prov || zone.dep}`);
  const [geo] = useData('geometria');
  const [selected, setSelected] = useState('');
  useEffect(() => setSelected(''), [type, zone.dist, zone.prov, zone.dep]);
  const layer = data.rows.find(x => x.id === selected) || data.rows[0];
  const pilot = !zone.dep || zone.prov === '1301' || zone.dist?.startsWith('1301');
  return <><PageTitle eyebrow="CONOCE LA COBERTURA DE TU ZONA" title="Inundación y evacuación" text="Consulta estudios y planos oficiales. Cada documento conserva su año y ámbito." /><div className="toolbar"><div className="segmented"><button aria-pressed={type === 'inundacion'} className={type === 'inundacion' ? 'selected' : ''} onClick={() => setType('inundacion')}>Inundación</button><button aria-pressed={type === 'evacuacion'} className={type === 'evacuacion' ? 'selected' : ''} onClick={() => setType('evacuacion')}>Evacuación</button></div><div className="segmented"><button className={view === 'map' ? 'selected' : ''} aria-pressed={view === 'map'} onClick={() => setView('map')}>Mapa y detalle</button><button className={view === 'list' ? 'selected' : ''} aria-pressed={view === 'list'} onClick={() => setView('list')}>Lista</button></div></div><DataState data={data} />{!data.loading && !data.error && !data.rows.length ? <Empty>Aún no contamos con un plano oficial para esta selección. Sin cartografía publicada en el catálogo de este módulo.</Empty> : <><label htmlFor="sector">Sector o estudio disponible</label><select id="sector" className="form-select mb-3" value={layer?.id || ''} onChange={e => setSelected(e.target.value)}>{data.rows.map(a => <option key={a.id} value={a.id}>{a.title} · {a.year}</option>)}</select><div className={view === 'map' ? 'map-detail' : 'list-detail'}>{view === 'map' && <div className="panel map-panel">{layer?.image ? <><img className="official-plan" src={layer.image} alt="Mapa 23 de inundación pluvial del área de influencia de Trujillo, 2017. Riesgo medio amarillo y alto naranja. Consulte el PDF para ampliar." /><External href={layer.source.url}>Ampliar plano oficial en PDF</External></> : pilot ? <><GeoMap geometry={geo} district={zone.dist} vector={renderableRoutes(layer) ? layer.geojson : null} /><Notice type="warn">{renderableRoutes(layer) ? 'Capa oficial con aplicabilidad confirmada. Consulta la autoridad y la fecha de confirmación de la ficha.' : 'Solo se muestran límites distritales referenciales. Las rutas del plano de 2015 no se dibujan como rutas actuales.'}</Notice></> : <p>Documento disponible en PDF; sin capa vectorial.</p>}</div>}{layer && <article className="panel"><span className="label-pill">Referencia histórica · {layer.year}</span><h2>{layer.title}</h2><p><strong>Fenómeno:</strong> {type === 'inundacion' ? 'Inundación pluvial' : 'Inundación y huaicos'}</p><p><strong>Ámbito:</strong> {layer.scope}</p><p><strong>Documento:</strong> {layer.documentDate} · {layer.format}</p><Notice type="warn">{layer.note} {!navigator.onLine && ' No se pudo verificar la vigencia.'}</Notice><h3>Leyenda del plano histórico</h3><ul className="legend">{layer.legend.map(x => <li key={x.label}><span style={{
                background: x.color
              }} />{x.label}</li>)}</ul><Source source={layer.source} /><External className="btn btn-primary" href={layer.source.url}>Abrir plano oficial</External><div className="mt-3"><External href="https://www.gob.pe/munitrujillo">Consultar autoridad municipal</External></div></article>}</div></>}</>;
}
function BackpackPage() {
  const [data] = useData('mochila');
  const [marks, toggle, warn] = useMarks('m2.mochila.v1');
  const [category, setCategory] = useState('');
  const [pending, setPending] = useState(false);
  const total = data.rows.length;
  const count = data.rows.filter(x => marks[x.id]).length;
  const rows = data.rows.filter(x => (!category || x.category === category) && (!pending || !marks[x.id]));
  return <><PageTitle eyebrow="LO ESENCIAL A MANO" title="Mi mochila de emergencia" text="Reúne lo necesario y adapta la mochila a las necesidades de tu familia." /><div className="panel bag-progress"><Icon name="Backpack" size={44} /><div><h2>{count} de {total} artículos preparados</h2><p>Tu avance se conserva en este navegador.</p><div className="progress" role="progressbar" aria-label="Artículos preparados" aria-valuenow={count} aria-valuemin="0" aria-valuemax={total}><div className="progress-bar" style={{
            width: (total ? count / total * 100 : 0) + '%'
          }} /></div></div></div><DataState data={data} />{warn && <Notice type="warn">No se pudo guardar en el navegador. Las marcas se conservarán solo durante esta sesión.</Notice>}<div className="toolbar bag-filters"><div><label htmlFor="category">Categoría</label><select id="category" className="form-select" value={category} onChange={e => setCategory(e.target.value)}><option value="">Todas las categorías</option>{[...new Set(data.rows.map(x => x.category))].map(x => <option key={x}>{x}</option>)}</select></div><label className="inline-check"><input type="checkbox" checked={pending} onChange={e => setPending(e.target.checked)} /> Ver solo pendientes</label></div><div className="bag-grid">{rows.map(a => <article className={'panel bag-item ' + (marks[a.id] ? 'done' : '')} key={a.id}><div className="item-art"><Icon name={a.icon} size={46} /></div><span className="eyebrow">{a.category}</span><h3>{a.title}</h3><p>{a.use}</p><p className="where"><Icon name="Store" size={17} /> Dónde conseguirlo: {a.where}. Orientativo; disponibilidad no confirmada.</p><label className="check-row"><input type="checkbox" checked={!!marks[a.id]} onChange={() => toggle(a.id)} /><span>{marks[a.id] ? 'Ya lo tenemos' : 'Marcar como preparado'}</span></label><Source source={a.source} /></article>)}</div>{!rows.length && !data.loading && <Notice>Completaste los artículos de este filtro. Puedes revisar otra categoría.</Notice>}<p className="privacy"><Icon name="WifiOff" size={17} /> Después de la primera carga completa, esta lista y las guías estarán disponibles sin conexión. Los enlaces externos requieren internet.</p></>;
}
function Health({
  zone
}) {
  const [tab, setTab] = useState('centros');
  return <><PageTitle eyebrow="CUIDARNOS TAMBIÉN ES PREVENIR" title="Salud para tu familia" text="Encuentra atención y conoce cómo prevenir el dengue." /><div className="segmented health-tabs"><button aria-pressed={tab === 'centros'} className={tab === 'centros' ? 'selected' : ''} onClick={() => setTab('centros')}>Dónde atenderme</button><button aria-pressed={tab === 'dengue'} className={tab === 'dengue' ? 'selected' : ''} onClick={() => setTab('dengue')}>Prevención y mapa de dengue</button></div>{tab === 'centros' ? <Centers zone={zone} /> : <Dengue zone={zone} attend={() => setTab('centros')} />}</>;
}
function Centers({
  zone
}) {
  const [data] = useData(`centros?ubigeo=${zone.dist || zone.prov || zone.dep}`);
  const names = zone.label.split(' / ');
  return <><div className="panel"><h2>Buscar una botica cerca de tu distrito</h2><p>Se abrirá una búsqueda externa. Google Maps presenta los resultados y sus horarios.</p>{zone.dist ? <External className="btn btn-outline-primary" href={mapsUrl(`boticas ${names.at(-1)}, ${names.at(-2)}, Perú`)}>Buscar boticas en Google Maps</External> : <Notice type="warn">Selecciona un distrito para buscar boticas por nombre y provincia.</Notice>}</div><div className="section-heading"><h2>Establecimientos con ficha oficial</h2></div><DataState data={data} />{data.rows.map(a => <article className="panel" key={a.id}><span className="label-pill">Ficha institucional</span><h2>{a.title}</h2><p><Icon name="MapPin" size={18} /> {a.address}</p><p><Icon name="Phone" size={18} /> {a.phone || 'Teléfono no publicado'}</p><p><strong>Horario publicado:</strong> {a.hours || 'Horario por confirmar'}</p><Notice type="warn">Atención reciente no confirmada. Un horario publicado no garantiza atención durante una emergencia. Comunícate con el establecimiento.</Notice><Source source={a.source} /><External className="btn btn-primary" href={mapsUrl(`${a.title}, ${a.address}, Perú`)}>Ver ubicación en Google Maps</External></article>)}{!data.loading && !data.error && !data.rows.length && <Empty>No hay fichas revisadas para esta selección.</Empty>}<div className="panel"><h3>Consultar más establecimientos</h3><p>Cobertura local de este avance: una ficha institucional de Trujillo. No se incorporaron coordenadas ni códigos RENIPRESS sin verificación.</p><External href="https://www.gob.pe/establecimientosdesalud">Directorio oficial RENIPRESS–SUSALUD</External></div></>;
}
function Dengue({
  zone,
  attend
}) {
  const [cut, setCut] = useState('prueba-2025-01');
  const [data] = useData(`dengue?provincia=${zone.prov}&ubigeo=${zone.dist}&anio=2025&semana=1&corte=${cut}`);
  const [guides] = useData('guias');
  const [geo] = useData('geometria');
  const [territories] = useData(`territorios?departamento=${zone.dep}&provincia=${zone.prov}`);
  const guide = guides.rows.find(x => x.id === 'dengue');
  const [selected, setSelected] = useState('');
  useEffect(() => setSelected(''), [zone.dist, zone.prov, cut]);
  const rows = data.rows.filter(r => !selected || r.ubigeo === selected);
  return <><article className="panel"><h2>Prevención del dengue</h2><ul className="prevention-list">{guide?.items.map(x => <li key={x}>{x}</li>)}</ul><Notice type="warn">Esta guía es informativa. Ante signos de alarma, busca atención médica inmediata.</Notice><Source source={guide?.source} /><button className="btn btn-outline-primary" onClick={attend}>Dónde atenderme</button></article><div className="section-heading"><h2>Mapa y tabla de dengue</h2><span className="label-pill test">Datos de prueba</span></div><Notice type="warn">Los conteos de este avance son sintéticos para las pruebas P01 y P02. No describen la situación epidemiológica del Perú. La importación de un corte oficial CDC sigue pendiente.</Notice><label htmlFor="cut">Periodo y cobertura de la demostración</label><select id="cut" className="form-select mb-3" value={cut} onChange={e => setCut(e.target.value)}><option value="prueba-2025-01">2025 · semana 01 · cobertura completa (prueba)</option><option value="prueba-incompleta">2025 · semana 01 · cobertura incompleta (prueba)</option></select>{!zone.prov ? <Empty>Selecciona una provincia. La demostración de dengue está disponible en Trujillo.</Empty> : <><DataState data={data} />{!data.loading && !data.error && !data.rows.length ? <Empty>Sin datos revisados de dengue para esta provincia y periodo.</Empty> : data.rows.length > 0 && <><div className="panel stats"><div><span>Total provincial · mismo periodo</span><strong>{data.total ?? 'No disponible'}</strong></div><div><span>Clasificación y fecha de corte</span><strong>C · confirmados simulados</strong><span>Semana 01 de 2025 · corte 10/01/2025</span></div></div>{!data.complete && <Notice type="warn">Porcentaje no disponible: la cobertura provincial es incompleta.</Notice>}<div className="map-detail"><article className="panel map-panel"><GeoMap geometry={geo} rows={data.rows} district={zone.dist} colored onSelect={setSelected} />{data.rows.some(r => !geo.features?.some(f => f.properties.IDDIST === r.ubigeo)) && <Notice type="warn">Hay distritos sin geometría en esta versión de límites. Sus valores están disponibles en la tabla; no se rellenan áreas inventadas.</Notice>}<h3>Leyenda · casos de prueba</h3><ul className="legend">{[['#ecf7f3', '0 casos'], ['#88c7b6', '1–4'], ['#398f87', '5–7'], ['#145e63', '8 o más'], ['#bfc5c9', 'Sin dato']].map(([color, label]) => <li key={label}><span style={{
                  background: color
                }} />{label}</li>)}</ul></article><article className="panel"><h3>Casos por distrito</h3>{selected && <button className="btn btn-link" onClick={() => setSelected('')}>Ver todos los distritos de la selección</button>}<div className="table-responsive"><table className="table"><caption>Conteos sintéticos · clasificación C · semana 01 de 2025. El porcentaje usa el total provincial antes de filtrar el distrito.</caption><thead><tr><th scope="col">Distrito</th><th scope="col">Casos</th><th scope="col">% provincial</th></tr></thead><tbody>{rows.map(r => <tr key={r.ubigeo}><th scope="row">{territories.districts?.find(x => x.code === r.ubigeo)?.name || 'Distrito del piloto'}</th><td>{r.cases === null ? 'Sin dato' : r.cases}</td><td>{r.percentage == null ? 'No disponible' : r.percentage.toFixed(1) + ' %'}</td></tr>)}</tbody></table></div><p>El porcentaje describe la distribución de casos en la provincia; no representa el riesgo individual.</p><p className="source"><strong>Origen de los valores: M2, escenario sintético P01/P02.</strong><br /><External href="https://www.datosabiertos.gob.pe/dataset/vigilancia-epidemiol%C3%B3gica-de-dengue">Conjunto oficial CDC para futura importación</External><br />Revisión: 11/12/2026 · los valores mostrados no proceden de este conjunto.</p></article></div></>}</>}</>;
}
function App() {
  const [page, setPage] = useState(() => location.pathname.split('/')[2] || 'preparacion');
  const [zone, setZone] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('m2.zone')) || {
        dep: '',
        prov: '',
        dist: '',
        label: 'Todo el Perú'
      };
    } catch {
      return {
        dep: '',
        prov: '',
        dist: '',
        label: 'Todo el Perú'
      };
    }
  });
  const [online, setOnline] = useState(navigator.onLine);
  const [offlineReady, setOfflineReady] = useState(false);
  const [config] = useData('config');
  function navigate(id) {
    setPage(id);
    history.pushState(null, '', '/prevencion/' + id);
    window.scrollTo({
      top: 0
    });
  }
  useEffect(() => {
    const f = () => setPage(location.pathname.split('/')[2] || 'preparacion');
    const on = () => setOnline(navigator.onLine);
    window.addEventListener('popstate', f);
    window.addEventListener('online', on);
    window.addEventListener('offline', on);
    return () => {
      window.removeEventListener('popstate', f);
      window.removeEventListener('online', on);
      window.removeEventListener('offline', on);
    };
  }, []);
  useEffect(() => {
    try {
      sessionStorage.setItem('m2.zone', JSON.stringify(zone));
    } catch {}
  }, [zone]);
  useEffect(() => {
    if (import.meta.env.PROD && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(async () => {
        if (!navigator.serviceWorker.controller) {
          await new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange', resolve, {once:true}));
        }
        await Promise.all(['guias', 'mochila', 'contexto', 'territorios', 'config'].map(api));
        setOfflineReady(true);
      }).catch(() => setOfflineReady(false));
    }
  }, []);
  return <><a className="skip-link" href="#main">Saltar al contenido</a><header className="site-header"><div className="shell header-inner"><a href="/prevencion" className="brand" onClick={e => {
          e.preventDefault();
          navigate('preparacion');
        }}><span className="brand-icon"><Icon name="House" size={26} /></span><span>Familias preparadas<small>PREVENCIÓN ANTE EL NIÑO</small></span></a><span className="country"><Icon name="MapPin" size={17} /> Perú <span className="header-tag">Módulo 2</span></span></div></header><nav className="main-nav" aria-label="Navegación del módulo"><div className="shell nav-inner">{sections.map(([id, title, icon]) => <a key={id} className={page === id ? 'active' : ''} aria-current={page === id ? 'page' : undefined} href={'/prevencion/' + id} onClick={e => {
          e.preventDefault();
          navigate(id);
        }}><Icon name={icon} size={20} />{title}</a>)}</div></nav><main className="shell" id="main"><div className="breadcrumb-line"><span>Inicio / Prevención e información</span><span className="connection"><Icon name={online ? 'Wifi' : 'WifiOff'} size={16} />{online ? 'Consulta pública · sin registro' : 'Sin conexión · copia local'}</span></div>{!online && <Notice type="warn">Sin conexión. Las guías y tus marcas están disponibles; no se pudo verificar la vigencia de avisos ni rutas.</Notice>}<Territory zone={zone} setZone={setZone} />{page === 'preparacion' ? <Preparation navigate={navigate} /> : page === 'avisos' ? <Alerts zone={zone} /> : page === 'mapas' ? <Maps zone={zone} /> : page === 'mochila' ? <BackpackPage /> : page === 'salud' ? <Health zone={zone} /> : <Empty>Esta sección no existe. Usa la navegación para continuar.</Empty>}<aside className="help-strip"><Icon name="HandHeart" size={28} /><div><strong>Prepararnos es una tarea compartida</strong><p>Durante una emergencia, sigue las indicaciones de la autoridad local.</p></div><div>{config.m3 ? <External href={config.m3}>Contactos de ayuda</External> : <External href="https://www.gob.pe/establecimientosdesalud">Directorio oficial de salud</External>}{config.m4 && <External href={config.m4}>Reportar incidencia</External>}</div></aside></main><footer><div className="shell footer-inner"><div><strong>Familias preparadas</strong><p>Prevención e información ante el Fenómeno El Niño</p></div><div><span>Piloto académico independiente · versión 1.0</span><br /><span>{offlineReady ? 'Guías y mochila listas para usar sin conexión' : import.meta.env.PROD ? 'Preparando la copia local de guías y mochila…' : 'La preparación sin conexión se activa en la versión de producción'}</span><br /><span>Iconos Lucide · ISC. Esquema meteorológico original M2.</span></div></div></footer></>;
}
createRoot(document.getElementById('root')).render(<App />);
