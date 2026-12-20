import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';

const file = 'page-revisions.json';
const digest = value => createHash('sha256').update(value).digest('base64url').slice(0,22);

// Ignore bundle names, tracking, presentation, and the footer's copyright year.
export function revision(meta, schema, content) {
  const main = content.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  if (!main) throw Error('Missing main content: ' + meta.canonical);
  const text = main.replace(/<[^>]*>/g, ' ').replace(/\s+/g,' ').trim();
  const links = [...main.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  return digest(JSON.stringify([meta, schema, text, links]));
}

// Vercel production reads the previous deployment, never a preview's cache.
// Only public paths, content fingerprints and dates are kept in this file.
export async function readHistory() {
  if (process.env.VERCEL_ENV === 'production') {
    const response = await fetch('https://www.hometechdealer.com/' + file, {
      cache: 'no-store', signal: AbortSignal.timeout(15000), redirect: 'error'
    });
    // Before the first release Vercel can serve the SPA shell for unknown files.
    if (response.status === 404 || (response.ok && response.headers.get('content-type')?.includes('text/html'))) return null;
    if (!response.ok) throw Error('Could not load published sitemap history: ' + response.status);
    const data = await response.json();
    if (!data['/'] || !data['/sitemap-hubs.xml']) throw Error('Incomplete published sitemap history');
    return data;
  }
  try { return JSON.parse(await readFile('.seo-cache/'+file,'utf8')); }
  catch (err) { if (err.code === 'ENOENT') return null; throw err; }
}

export function dateSitemaps(maps, revisions, previous, day) {
  const history = Object.create(null);
  const output = new Map();
  const marks = new Map(revisions);
  // First use retains the source dates. After that, only real edits or new URLs advance.
  for (const [name, xml] of [...maps].sort(([a],[b]) => Number(a==='sitemap.xml')-Number(b==='sitemap.xml'))) {
    const next = xml.replace(/(<loc>https:\/\/www\.hometechdealer\.com([^<]+)<\/loc>)(\s*<lastmod>([^<]+)<\/lastmod>)?/g,
      (_, loc, path, block, original) => {
        const mark = marks.get(path);
        if (!mark || history[path]) throw Error('Missing or duplicate sitemap revision: '+path);
        const prior = previous?.[path];
        const date = !previous ? (original || day) : prior?.[0] === mark ? prior[1] : day;
        if (!/^\d{4}-\d\d-\d\d(?:T[\d:.]+Z)?$/.test(date) || !Number.isFinite(Date.parse(date)) || date.slice(0,10)>day) {
          throw Error('Invalid sitemap date: '+path);
        }
        history[path] = [mark, date];
        return loc + (block ? block.replace(original,date) : '<lastmod>'+date+'</lastmod>');
      });
    output.set(name,next);
    marks.set('/'+name,digest(next.replace(/\r\n/g,'\n')));
  }
  return {output,history};
}

export async function writeDatedSitemaps(files, revisions) {
  const maps = new Map(await Promise.all([...files,'sitemap.xml'].map(async name =>
    [name, await readFile('public/'+name,'utf8')])));
  const {output,history} = dateSitemaps(maps,revisions,await readHistory(),new Date().toISOString().slice(0,10));
  for (const [name, xml] of output) await writeFile('dist/'+name, xml);
  const manifest = JSON.stringify(history);
  await writeFile('dist/'+file,manifest);
  if (process.env.VERCEL_ENV !== 'production') {
    await mkdir('.seo-cache',{recursive:true});
    await writeFile('.seo-cache/'+file,manifest);
  }
}
