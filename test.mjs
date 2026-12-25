import assert from 'node:assert/strict';
import { ytId, toSong, pickNext, validBackup, niceTitle } from './core.js';

assert.deepEqual(niceTitle('Rick Astley - Never Gonna Give You Up (Official Video) (4K Remaster)', 'Rick Astley'),
  { title: 'Never Gonna Give You Up', artist: 'Rick Astley' });
assert.deepEqual(niceTitle('Kesariya - Brahmāstra | Ranbir Kapoor | Alia Bhatt', 'T-Series'),
  { title: 'Kesariya - Brahmāstra', artist: 'T-Series' });            // channel isn't the artist: no split
assert.deepEqual(niceTitle('Heeriye [Official Music Video]', 'Jasleen Royal - Topic'), { title: 'Heeriye', artist: 'Jasleen Royal' });
assert.deepEqual(niceTitle('Song (feat. X)', 'Y'), { title: 'Song (feat. X)', artist: 'Y' });
assert.deepEqual(niceTitle('(Official Video)', 'Z'), { title: '(Official Video)', artist: 'Z' }); // nothing left: keep original
assert.deepEqual(niceTitle('Adele - Hello', 'AdeleVEVO'), { title: 'Hello', artist: 'Adele' });

const ID = 'dQw4w9WgXcQ';
for (const u of [`https://www.youtube.com/watch?v=${ID}&list=x`, `https://youtu.be/${ID}?t=3`,
  `https://m.youtube.com/watch?v=${ID}`, `https://music.youtube.com/watch?v=${ID}`,
  `https://youtube.com/shorts/${ID}`, `https://www.youtube-nocookie.com/embed/${ID}`, ` https://youtu.be/${ID} `])
  assert.equal(ytId(u), ID, u);
for (const u of ['https://example.com/watch?v=' + ID, 'https://youtube.com/watch?v=short', 'not a url', 'https://youtube.com/'])
  assert.equal(ytId(u), null, u);

assert.equal(toSong(`https://youtu.be/${ID}`).type, 'yt');
assert.deepEqual([toSong('https://cdn.x.org/a/My%20Song.mp3').type, toSong('https://cdn.x.org/a/My%20Song.mp3').title], ['audio', 'My Song']);
assert.equal(toSong('javascript:alert(1)'), null);
assert.equal(toSong('ftp://x.org/a.mp3'), null);

const S = ['a', 'b', 'c'].map(id => ({ id }));
const nx = (now, o, played = new Set(), r) => pickNext(S, now, { shuffle: false, repeat: 'off', auto: true, ...o }, played, r)?.id ?? null;
assert.equal(nx('a'), 'b');
assert.equal(nx('c'), null);                       // end of list, repeat off
assert.equal(nx('c', { repeat: 'all' }), 'a');
assert.equal(nx('c', { auto: false }), 'a');        // manual next wraps
assert.equal(nx('b', { repeat: 'one' }), 'b');
assert.equal(nx('b', { repeat: 'one', auto: false }), 'c');
assert.equal(pickNext([], 'a', {}, new Set()), null);

// shuffle plays each song once per round, never repeats current
const played = new Set(); const seen = [];
let now = 'a';
for (let i = 0; i < 2; i++) { now = nx(now, { shuffle: true }, played); seen.push(now); }
assert.deepEqual(seen.sort(), ['b', 'c']);
assert.equal(nx(now, { shuffle: true }, played), null);                        // round over, repeat off
assert.notEqual(nx(now, { shuffle: true, repeat: 'all' }, played, () => 0.99), now);

assert.ok(validBackup({ playlists: [{ id: '1', name: 'x', songs: [{ id: 's', type: 'yt', src: ID }] }] }));
assert.ok(validBackup({ playlists: [{ id: '1', name: 'x', songs: [{ id: 's', type: 'file', src: 'k' }] }] })); // saved state with device files must still load
assert.ok(!validBackup({ playlists: [{ id: '1', name: 'x', songs: [{ id: 's', type: 'exe', src: '' }] }] }));
assert.ok(!validBackup(null));
console.log('ok');
