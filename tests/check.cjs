// Run from any directory with Node.js 20+. This checks catalog and rendering logic
// with DOM stubs. Visual layout and pointer interactions require a browser.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const html = read('index.html')
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1])
for (const [, file] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (file.startsWith("https://")) continue
  assert.ok(fs.statSync(path.join(root, file)).size, file)
}
const el = new Proxy(function () { return el }, {
  get(target, key) {
    if (key in target) return target[key]
    if (key === 'dataset') return {}
    if (key === 'querySelectorAll') return () => []
    if (key === 'measureText') return s => ({width: s.length * 7})
    return el
  }
})
const ctx = vm.createContext({
  assert, console, structuredClone, document: el, window: el, localStorage: {},
  location: {hash: ''}, matchMedia: () => ({matches: false}),
  requestAnimationFrame: () => 1, setTimeout: () => 1, clearTimeout: () => {},
  innerWidth: 1440, innerHeight: 900
})
for (const file of scripts) vm.runInContext(read(file), ctx, {filename: file})
vm.runInContext(`
assert.equal(ideas.length, new Set(ideas.map(t => t.id)).size)
for (const en of [true, false]) {
  translate(en)
  const collection = shows.kayla.keys.map(k => episodes[k])
  assert.equal(collection.length, 43)
  assert.equal(new Set(collection.map(ep => ep.url.split('?i=')[1])).size, 43)
  assert.equal(collection.filter(ep => ep.date === '2026-01-01').length, 2)
  assert.equal(collection[0].date, '2026-12-17')
  activeShow = showFilter = 'kayla'
  mode = 'episodes'
  tab = tr('Épisodes', 'Episodes')
  updateShows()
  results()
  const directoryHTML = $('#results').innerHTML
  let last = -1
  for (const ep of collection) {
    const k = String(ep.rank)
    const offset = directoryHTML.indexOf('data-key="' + k + '"')
    assert.ok(offset > last, k)
    last = offset
    assert.ok(ep.date.startsWith('2026-') && ep.idea && ep.url.includes('id1591130227?i='))
    assert.ok(index.get(k).includes('kayla'))
    assert.ok(ep.tags.every(id => targeted.has(id) && lookup[id].order.includes(k)))
    current = k
    renderPanel()
    assert.ok(panel.innerHTML.includes(ep.url) && !panel.innerHTML.includes('undefined'))
  }
  activeShow = showFilter = mode = ''
  const titles = new Set()
  for (const t of ideas) {
    assert.ok(t.title && t.desc, t.id)
    assert.ok(!titles.has(t.title), t.title)
    titles.add(t.title)
    assert.ok(Object.keys(t.refs).length, t.id)
    for (const ref of Object.keys(t.refs)) assert.ok(episodes[ref], ref)
    current = t.id
    renderPanel()
    assert.ok(!panel.innerHTML.includes('undefined'), t.id)
  }
  for (const ep of episodes.slice(1)) {
    assert.ok(ep.title && shows[ep.pod] && related(String(ep.rank)).length, ep.rank)
  }
  current = null
  for (const [w,h] of [[1440,900],[1024,768],[390,844],[320,568]]) {
    innerWidth = w
    innerHeight = h
    const {points,connections} = project()
    for (const [a,b] of connections) assert.ok(points[a] && points[b], a + '/' + b)
  }
  console.log(en ? 'EN' : 'FR', ideas.length, 'ideas,', episodes.length - 1, 'entries checked')
}
`, ctx)
