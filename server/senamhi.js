import { status } from './domain.js';
export const channel = 'https://www.senamhi.gob.pe/?p=aviso-meteorologico';
export function parseIndex(html) {
  const m = html.match(/var AVMET_FILAS\s*=\s*(\[[\s\S]*?\]);/);
  if (!m) throw Error('El canal cambió de formato; requiere revisión.');
  const rows = JSON.parse(m[1]);
  if (!Array.isArray(rows) || rows.some(r => r.length !== 10)) throw Error('Estructura oficial no reconocida');
  return rows;
}
export function parseDetail(html, row) {
  const start = html.indexOf(`id="tabs-${row[1]}"`);
  if (start < 0) throw Error('Identificador no coincide con la ficha solicitada');
  const tail = html.slice(start);
  const next = tail.slice(20).search(/id="tabs-\d+"/);
  const part = next >= 0 ? tail.slice(0, next + 20) : tail;
  const months = {
    enero: '01',
    febrero: '02',
    marzo: '03',
    abril: '04',
    mayo: '05',
    junio: '06',
    julio: '07',
    agosto: '08',
    septiembre: '09',
    setiembre: '09',
    octubre: '10',
    noviembre: '11',
    diciembre: '12'
  };
  const dates = [...part.matchAll(/(\d{1,2}) de (\w+) de (\d{4}) a las (\d{2}:\d{2}) horas/g)].slice(0, 2).map(m => `${m[3]}-${months[m[2]]}-${m[1].padStart(2, '0')}T${m[4]}:00-05:00`);
  if (dates.length !== 2 || dates[0].slice(0, 10) !== row[6] || dates[1].slice(0, 10) !== row[7] || +new Date(dates[1]) <= +new Date(dates[0])) throw Error('Vigencia incoherente o incompleta');
  const config = part.match(/class="avmet-config">([^<]+)<\/script>/);
  if (!config) throw Error('Ámbito estructurado ausente');
  const geo = JSON.parse(config[1]).geo;
  const scopes = Object.keys(geo).filter(k => k.includes('-')).map(k => k.replace('-', ''));
  if (!scopes.length) throw Error('Sin ámbito provincial verificable');
  return {
    id: `senamhi-${row[2]}-${row[4]}`,
    title: row[3],
    number: row[4],
    issuer: 'SENAMHI',
    start: dates[0],
    end: dates[1],
    issued: row[5],
    scopes,
    scope: `Sectores indicados por SENAMHI en ${[...new Set(scopes.map(k => geo[k.slice(0, 2) + '-' + k.slice(2)]?.n))].join(', ')}. Ver mapa del aviso; no implica afectación de todo el distrito.`,
    level: {
      2: 'Amarillo',
      3: 'Naranja',
      4: 'Rojo'
    }[row[9]] || 'Sin nivel',
    withdrawn: /CANCELADO|RETIRADO/.test(row[3]),
    historical: false,
    source: {
      entity: 'SENAMHI',
      title: `Aviso meteorológico ${row[4]}-${row[2]}`,
      url: `https://www.senamhi.gob.pe/?p=aviso-meteorologico-detalle&a=${row[2]}&b=${row[1]}&c=00&d=SENA`,
      reviewed: new Date().toISOString().slice(0, 10),
      period: row[5]
    }
  };
}
async function get(url) {
  const r = await fetch(url, {
    signal: AbortSignal.timeout(15000),
    headers: {
      'User-Agent': 'PrevencionPeru-M2/1.0 (academic read-only pilot)'
    }
  });
  if (!r.ok) throw Error(`SENAMHI HTTP ${r.status}`);
  return r.text();
}
export async function synchronize(store) {
  const previous = await store.syncState();
  try {
    const rows = parseIndex(await get(channel));
    const candidates = rows.filter(r => r[0]);
    if (candidates.length > 30) throw Error('Volumen de avisos inesperado: requiere revisión');
    const alerts = [];
    for (const row of candidates) {
      const url = `https://www.senamhi.gob.pe/?p=aviso-meteorologico-detalle&a=${row[2]}&b=${row[1]}&c=00&d=SENA`;
      alerts.push(parseDetail(await get(url), row));
    }
    // Una consulta parcial nunca se anuncia como actualización exitosa.
    const client = await store.pool?.connect();
    try {
      if (client) await client.query('BEGIN');
      for (const a of alerts) await store.upsertAlert(a, client);
      if (client) {
        for (const old of await store.alerts()) {
          if (!old.historical && !alerts.some(a => a.id === old.id) && status(old) !== 'Vencido') await store.upsertAlert({
            ...old,
            withdrawn: true
          }, client);
        }
        await client.query('COMMIT');
      }
    } catch (e) {
      if (client) await client.query('ROLLBACK');
      throw e;
    } finally {
      client?.release();
    }
    await store.saveSync({
      state: 'success',
      lastSuccess: new Date().toISOString(),
      message: 'Consulta oficial completa. Ámbito original conservado.',
      channel
    });
  } catch (e) {
    await store.saveSync({
      ...previous,
      state: 'error',
      lastAttempt: new Date().toISOString(),
      message: `No se pudo actualizar: ${e.message}`,
      channel
    });
  }
}
