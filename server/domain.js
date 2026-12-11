export function applies(record, zone = '') {
  return !zone || record.scopes?.some(code => zone.startsWith(code) || code.startsWith(zone));
}
export function status(a, now = new Date()) {
  if (a.withdrawn) return 'Retirado';
  if (!a.start || !a.end) return 'Vigencia por confirmar';
  if (+now < +new Date(a.start)) return 'Próximo';
  return +now < +new Date(a.end) ? 'Vigente' : 'Vencido';
}
export function dengueResult(rows, district = '') {
  const complete = rows.length > 0 && rows.every(r => r.cases !== null);
  const total = complete ? rows.reduce((s, r) => s + r.cases, 0) : null;
  return {
    total,
    complete,
    rows: rows.filter(r => !district || r.ubigeo === district).map(r => ({
      ...r,
      percentage: total > 0 && r.cases !== null ? 100 * r.cases / total : null
    }))
  };
}
export function renderableRoutes(layer) {
  return Boolean(layer?.type === 'evacuacion' && layer.applicabilityConfirmed === true && layer.geojson?.features?.length > 0);
}
export function publishable(r) {
  if (Array.isArray(r.source)) return r.source.length > 0 && r.source.every(source => publishable({
    source
  }));
  return Boolean(r.source?.entity && r.source?.url?.startsWith('https://') && r.source?.title && r.source?.reviewed);
}
export function mapsUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
