// Pure logic, no DOM: tested by test.mjs (node test.mjs)

// YouTube video id from any common URL shape, else null
export function ytId(url) {
  let u;
  try { u = new URL(url.trim()); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1);
  else if (/^youtube(-nocookie)?\.com$/.test(host))
    id = u.searchParams.get('v') || u.pathname.match(/^\/(shorts|embed|live|v)\/([^/?]+)/)?.[2];
  return /^[\w-]{11}$/.test(id || '') ? id : null;
}

// Turn a pasted URL into a song, or null if it isn't a usable http(s) URL
export function toSong(url) {
  const id = ytId(url);
  if (id) return { type: 'yt', src: id, title: 'YouTube video', author: 'YouTube',
    thumb: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` };
  let u;
  try { u = new URL(url.trim()); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const file = decodeURIComponent(u.pathname.split('/').pop() || '') || u.hostname;
  return { type: 'audio', src: u.href, title: file.replace(/\.\w{2,4}$/, ''), author: u.hostname, thumb: '' };
}

// Next song to play. played = Set of ids already heard this shuffle round (mutated).
// auto = track ended by itself (repeat rules apply); manual next always moves on.
export function pickNext(songs, nowId, { shuffle, repeat, auto }, played, rand = Math.random) {
  if (!songs.length) return null;
  const cur = songs.find(s => s.id === nowId);
  if (auto && repeat === 'one' && cur) return cur;
  if (shuffle) {
    played.add(nowId);
    let left = songs.filter(s => !played.has(s.id));
    if (!left.length) {
      if (auto && repeat !== 'all') return null;
      played.clear();
      left = songs.length > 1 ? songs.filter(s => s.id !== nowId) : songs;
    }
    return left[Math.floor(rand() * left.length)];
  }
  const i = songs.indexOf(cur);
  return songs[i + 1] || (!auto || repeat === 'all' ? songs[0] : null);
}

// Display-friendly YouTube title: drop "(Official Video)"-style noise and "| credits" tails,
// and split "Artist - Song" only when the left side is the channel itself.
const NOISE = /\s*[([【][^)\]】]*(official|video|lyric|audio|visuali[sz]er|4k|\bhd\b|\bhq\b|remaster|m\/v|\bmv\b)[^)\]】]*[)\]】]/gi;
const norm = s => s.toLowerCase().replace(/vevo$|\s*-\s*topic$/, '').replace(/[^\p{L}\p{N}]/gu, '');
export function niceTitle(title, author = '') {
  let t = title.split(' | ')[0].replace(NOISE, '').replace(/\s{2,}/g, ' ').trim() || title;
  let a = author.replace(/\s*-\s*Topic$|VEVO$/i, '').trim();
  const m = t.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (m && norm(m[1]) && (norm(author).includes(norm(m[1])) || norm(m[1]).includes(norm(author) || '\0'))) { a = m[1]; t = m[2]; }
  return { title: t, artist: a };
}

// Accept an imported backup only if it has the shape we write
export function validBackup(d) {
  return !!d && Array.isArray(d.playlists) && d.playlists.every(p =>
    typeof p.id === 'string' && typeof p.name === 'string' && Array.isArray(p.songs) &&
    p.songs.every(s => typeof s.id === 'string' && ['yt', 'audio', 'file'].includes(s.type) && typeof s.src === 'string'));
}
