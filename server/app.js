import express from 'express';
import fs from 'node:fs/promises';
import { applies, status, dengueResult, publishable } from './domain.js';
export function createApp(store) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({
    limit: '32kb'
  }));
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (req.method !== 'GET') return res.status(405).json({
      error: 'API pública de solo lectura'
    });
    next();
  });
  app.get('/api/health', async (req, res) => {
    try {
      if (store.pool) await store.pool.query('SELECT 1');
      res.json({
        ok: true,
        mode: store.mode,
        module: 'M2',
        version: '1.0.0'
      });
    } catch {
      res.status(503).json({
        error: 'PostgreSQL no disponible. Revisa DATABASE_URL, migración y carga.'
      });
    }
  });
  app.get('/api/territorios', async (req, res) => {
    const all = await store.territories();
    const {
      departamento = '',
      provincia = ''
    } = req.query;
    if (departamento && !/^\d{2}$/.test(departamento) || provincia && !/^\d{4}$/.test(provincia)) return res.status(400).json({
      error: 'Filtro territorial inválido'
    });
    const rows = all.filter(r => (!departamento || r.ubigeo.startsWith(departamento)) && (!provincia || r.ubigeo.startsWith(provincia)));
    const unique = (key, len) => [...new Map(rows.map(r => [r.ubigeo.slice(0, len), {
      code: r.ubigeo.slice(0, len),
      name: r[key]
    }])).values()];
    res.json({
      departments: unique('department', 2),
      provinces: departamento ? unique('province', 4) : [],
      districts: provincia ? rows.map(r => ({
        code: r.ubigeo,
        name: r.district
      })) : [],
      source: 'INEI · catálogo 2022 · 1891 distritos',
      version: '2022'
    });
  });
  app.get('/api/avisos', async (req, res) => {
    let state = await store.syncState();
    if (state.state === 'success' && Date.now() - Date.parse(state.lastSuccess) > 3600000) state = {
      ...state,
      state: 'stale',
      message: 'La copia tiene más de una hora. Actualización pendiente; consulta el canal oficial.'
    };
    const zone = req.query.ubigeo || req.query.provincia || req.query.departamento || '';
    res.json({
      sync: state,
      rows: (await store.alerts()).filter(publishable).filter(a => applies(a, zone)).map(a => ({
        ...a,
        status: status(a)
      }))
    });
  });
  app.get('/api/mapas', async (req, res) => {
    const cat = await store.catalog();
    res.json({
      rows: (cat.mapas || []).filter(publishable).filter(a => (!req.query.tipo || a.type === req.query.tipo) && applies(a, req.query.ubigeo || ''))
    });
  });
  app.get('/api/mapas/:id', async (req, res) => {
    const a = (await store.catalog()).mapas.find(x => x.id === req.params.id && publishable(x));
    a ? res.json(a) : res.status(404).json({
      error: 'Plano no publicado'
    });
  });
  for (const type of ['guias', 'mochila', 'centros', 'contexto']) app.get('/api/' + type, async (req, res) => {
    const cat = await store.catalog();
    res.json({
      rows: (cat[type] || []).filter(publishable).filter(a => type !== 'centros' || applies(a, req.query.ubigeo || ''))
    });
  });
  app.get('/api/dengue', async (req, res) => {
    const year = Number(req.query.anio || 2025),
      week = Number(req.query.semana || 1),
      province = req.query.provincia || '',
      district = req.query.ubigeo || '';
    if (!/^\d{4}$/.test(province) || !Number.isInteger(year) || !Number.isInteger(week) || week < 1 || week > 53 || district && !district.startsWith(province)) return res.status(400).json({
      error: 'Selecciona provincia y periodo válidos'
    });
    const {
      cut,
      rows
    } = await store.dengue(req.query.corte || 'prueba-2025-01', year, week, province);
    res.json({
      cut,
      ...dengueResult(rows, district)
    });
  });
  app.get('/api/cortes', async (req, res) => {
    res.json({
      rows: (await store.catalog()).cortes.map(({
        rows,
        ...c
      }) => c)
    });
  });
  app.get('/api/config', (req, res) => res.json({
    m3: process.env.M3_URL || null,
    m4: process.env.M4_URL || null
  }));
  app.get('/api/geometria', async (req, res) => res.json(JSON.parse(await fs.readFile(new URL('../data/trujillo.geojson', import.meta.url), 'utf8'))));
  app.use('/api', (req, res) => res.status(404).json({
    error: 'Ruta no encontrada'
  }));
  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(503).json({
      error: 'No se pudo consultar. Revisa la conexión con PostgreSQL.'
    });
  });
  return app;
}
