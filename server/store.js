import pg from 'pg';
import fs from 'node:fs/promises';
const read = async file => JSON.parse(await fs.readFile(new URL('../data/' + file, import.meta.url), 'utf8'));
export class Store {
  constructor(mode = process.env.DATA_MODE || 'postgres', url = process.env.DATABASE_URL) {
    this.mode = mode;
    this.pool = mode === 'postgres' ? new pg.Pool({
      connectionString: url,
      connectionTimeoutMillis: 5000
    }) : null;
  }
  async territories() {
    return this.pool ? (await this.pool.query('SELECT ubigeo,departamento AS department,provincia AS province,nombre AS district FROM distrito ORDER BY ubigeo')).rows : read('territorios.json');
  }
  async catalog() {
    if (!this.pool) return read('catalogo.json');
    const rows = (await this.pool.query('SELECT tipo,datos FROM contenido ORDER BY id')).rows;
    const result = {};
    for (const r of rows) {
      (result[r.tipo] ??= []).push(r.datos);
    }
    return result;
  }
  async alerts() {
    return this.pool ? (await this.pool.query('SELECT datos FROM aviso ORDER BY id DESC')).rows.map(r => r.datos) : (await read('catalogo.json')).avisos;
  }
  async syncState() {
    if (!this.pool) return {
      state: 'pending',
      lastSuccess: null,
      message: 'Modo copia de demostración. No se ha realizado una consulta en vivo.'
    };
    return (await this.pool.query("SELECT datos FROM sincronizacion WHERE id='senamhi'")).rows[0]?.datos || {
      state: 'pending',
      lastSuccess: null,
      message: 'Consulta en vivo pendiente. Se muestran referencias históricas.'
    };
  }
  async saveSync(state) {
    if (this.pool) await this.pool.query("INSERT INTO sincronizacion VALUES('senamhi',$1) ON CONFLICT(id) DO UPDATE SET datos=excluded.datos", [state]);
  }
  async upsertAlert(a, client = this.pool) {
    if (client) await client.query('INSERT INTO aviso(id,datos) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET datos=excluded.datos,updated_at=now()', [a.id, a]);
  }
  async dengue(cut, year, week, province) {
    if (!this.pool) {
      const c = (await read('catalogo.json')).cortes.find(x => x.id === cut && x.year === year && x.week === week);
      return c ? {
        cut: c,
        rows: c.rows.filter(r => r.ubigeo.startsWith(province))
      } : {
        cut: null,
        rows: []
      };
    }
    const c = (await this.pool.query('SELECT datos FROM corte_dengue WHERE id=$1', [cut])).rows[0]?.datos;
    const rows = (await this.pool.query('SELECT ubigeo,casos AS cases,motivo AS reason FROM dengue_semanal WHERE corte_id=$1 AND anio=$2 AND semana=$3 AND ubigeo LIKE $4 ORDER BY ubigeo', [cut, year, week, province + '%'])).rows;
    return {
      cut: c,
      rows
    };
  }
}
