const vm = require("node:vm"),
  fs = require("fs"),
  assert = require("node:assert/strict");
let dom = {},
  el = (s) => (dom[s] ??= { close() {}, showModal() {} }),
  db = { stamps: [], pals: [] };
const client = {
  rpc: async () => ({ data: [] }),
  auth: { onAuthStateChange() {} },
  from(name) {
    let rows = db[name].slice(),
      obj;
    return {
      select() {
        return this;
      },
      eq(k, v) {
        rows = rows.filter((r) => r[k] === v);
        return this;
      },
      neq(k, v) {
        rows = rows.filter((r) => r[k] !== v);
        return this;
      },
      limit() {
        return this;
      },
      order() {
        return this;
      },
      insert(o) {
        obj = o;
        db[name].push(o);
        return this;
      },
      single() {
        return Promise.resolve({ data: obj });
      },
      then(f) {
        f({ data: rows });
      },
    };
  },
};
let env = {
  document: { querySelector: el, addEventListener() {} },
  supabase: { createClient: () => client },
  navigator: { onLine: true },
  scrollTo() {},
  location: { hash: "#friends" },
  setInterval() {},
  setTimeout() {},
  addEventListener() {},
  localStorage: { getItem() {}, setItem() {} },
  assert,
  console,
  db,
};
env.window = env;
vm.createContext(env);
for (let f of ["config", "field", "guide", "app", "duets", "circle", "account"])
  vm.runInContext(fs.readFileSync(f + ".js", "utf8"), env);
vm.runInContext(
  `(async()=>{
assert(circle().includes('Open profile'))
switchProfile({id:'A'})
save({log:[{day:today(),i:1,note:'<photo>',photo:''}]})
await syncCircle()
assert.equal(db.stamps.length,1)
assert.equal(awards().join(), 'true,false,false,false,false,false,true')
assert.equal(state.log[0].owner,'A')
assert(logItem(state.log[0]).includes('&lt;photo&gt;'))
assert.equal(dailyPick([1,0]),0)
assert.equal(dailyPick([2,3]),dailyPick([2,3]))
pals=[{sender:'B',recipient:'A',alias:'Friend'}]
assert(circle().includes('Accept'))
pals.push({sender:'A',recipient:'B',alias:'Me'})
assert(circle().includes('Remove friend'))
assert(circle().includes('Play Double take'))
duets=[{host:'B',guest:'A',id:'1',quest:1}]
assert(circle().includes('Join quest'))
duets[0].accepted=true
assert(circle().includes('Add my photo'))
duets[0].mine=true
assert(circle().includes('Yours is sealed'))
duets[0].ready=true
assert(circle().includes('Reveal both photos'))
switchProfile(null)
assert.equal(duets.length,0)
assert.equal(awards().join(),'false,false,false,false,false,false,false')
assert.equal(state.log.length,0)
assert.equal(posts.length,0)
state.log=[{i:1,day:'2026-12-14'},{i:1,day:'2026-12-15'},{i:0,day:'2026-12-16'}]
assert.equal(calendarProgress().longest,3)
assert(calendarProgress().win)
assert(mapPage().includes('2 / 8 stamps'))
assert(mapPage().includes('North Berkeley · 50%'))
assert(scrapbook().includes('3 outings · 2 stops'))
state.log=[{i:1,day:'2026-12-13'},{i:2,day:'2026-12-14'}]
assert.equal(calendarProgress().win,false)
assert.equal(seasonFor('2026-12-31'),seasonFor('2027-01-01'))
state.radius=1
assert.equal(recommended([4]),null)
state.radius=5
state.likes=[0]
forecast={precipitation:2}
assert.equal(recommended([4,1]),1)
forecast=null
assert.equal(recommended([4,1]),4)
assert.equal(places.length,8)
console.log('Passed profile isolation, sync, escaping, friends, paired reveal states, map progress, scrapbook, streaks, calendar boundaries, preferences, radius and weather')
})()`,
  env,
);
