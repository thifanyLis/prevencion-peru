import 'dotenv/config';
import fs from 'node:fs/promises';
import pg from 'pg';
export async function seed(pool) {
  const cat = JSON.parse(await fs.readFile(new URL('../data/catalogo.json', import.meta.url), 'utf8'));
  const zones = JSON.parse(await fs.readFile(new URL('../data/territorios.json', import.meta.url), 'utf8'));
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    for (const z of zones) await c.query('INSERT INTO distrito VALUES($1,$2,$3,$4) ON CONFLICT(ubigeo) DO UPDATE SET departamento=excluded.departamento,provincia=excluded.provincia,nombre=excluded.nombre', [z.ubigeo, z.department, z.province, z.district]);
    for (const [type, items] of Object.entries(cat)) for (const a of items) {
      await c.query('INSERT INTO contenido VALUES($1,$2,$3) ON CONFLICT(tipo,id) DO UPDATE SET datos=excluded.datos', [type, a.id, a]);
      if (a.source) await c.query('INSERT INTO fuente VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(id) DO UPDATE SET titulo=excluded.titulo,url=excluded.url,fecha_revision=excluded.fecha_revision', [a.id, a.source.entity, a.source.title, a.source.url, a.source.reviewed, a.source.period || null]);
      if (type === 'avisos') await c.query('INSERT INTO aviso(id,datos) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET datos=excluded.datos', [a.id, a]);
      if (type === 'mapas') {
        await c.query('INSERT INTO capa_mapa VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET datos=excluded.datos', [a.id, a]);
        for (const u of a.scopes.filter(s => s.length === 6)) await c.query('INSERT INTO capa_distrito VALUES($1,$2) ON CONFLICT DO NOTHING', [a.id, u]);
      }
      if (type === 'cortes') {
        const {
          rows,
          ...metadata
        } = a;
        await c.query('INSERT INTO corte_dengue VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET datos=excluded.datos', [a.id, metadata]);
        for (const r of rows) await c.query('INSERT INTO dengue_semanal VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(corte_id,ubigeo,anio,semana) DO UPDATE SET casos=excluded.casos,motivo=excluded.motivo', [a.id, r.ubigeo, a.year, a.week, r.cases, r.reason || null]);
      }
    }
    await c.query('COMMIT');
    console.log(`Piloto cargado: ${zones.length} distritos; carga idempotente.`);
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}
if (process.argv[1]?.endsWith('database.js')) {
  const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL
  });
  try {
    if (process.argv[2] === 'migrate') {
      await pool.query(await fs.readFile(new URL('../db/001_initial.sql', import.meta.url), 'utf8'));
      console.log('Migración aplicada.');
    } else if (process.argv[2] === 'seed') await seed(pool);else throw Error('Usa migrate o seed');
  } finally {
    await pool.end();
  }
}
