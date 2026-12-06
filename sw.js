const PREFIX = `doona-shell:${self.registration.scope}:`;
// The page reads the same build from index.html, to tell whether this worker taking it over is a new build.
const BUILD = '83bf930cd4913de8';
const CACHE = PREFIX + BUILD;
const PRECACHE = ["assets/AddCircle-CWVeXUoX.js","assets/AppearanceControls-Dr_3Dlk0.js","assets/AreaChart-DH9QKr4W.js","assets/AreaCurve-DQSHOSpG.js","assets/BackendText-K7VNjWle.js","assets/CardView-JbwuDDqA.js","assets/ChainFields-C52ssaBe.js","assets/Checkbox-CQYjTF16.js","assets/CheckboxSet-DxzGwbAa.js","assets/CodeEditor-4mbq8GtG.js","assets/Config-BxqyT4qD.js","assets/Connections-DY8o1ZzU.js","assets/Copy-DqMD24W4.js","assets/Coverage-xgb0SyL-.js","assets/DaeCode-DEjXqvav.js","assets/Datapath-B17EWTte.js","assets/Delete-C_PVdzsZ.js","assets/Dns-CsAXSf3H.css","assets/Dns-q07rhURy.js","assets/Donut-Dl7eJ3Ch.js","assets/Editors-CnDh1Vps.js","assets/Editors-rPgk_VZK.css","assets/Events-DP-d2ybh.js","assets/FlagPicker-C4fy0JDb.js","assets/Flows-CFNotQUH.css","assets/Flows-CwqmDf-R.js","assets/GridList-DKJsclSA.js","assets/ItemText-_KPE02tE.js","assets/LinkOut-BKx9OB5D.js","assets/Login-BwxhpkoT.js","assets/Logs-DOn2hu1H.js","assets/ManualFields-6KDS4nZs.js","assets/ModeReadOnlyHint-BI6teQtd.js","assets/NodePath-BI7akV9a.js","assets/Nodes-BnkfRQQn.js","assets/Nodes-CM_U6MZ3.css","assets/NumberField-BIs2lioR.js","assets/Overview-CTwE_J8C.js","assets/Policies-BG-KOZoK.js","assets/Rules-CflUyaLd.js","assets/SearchDialog-CIHKuRMb.js","assets/SearchList-iUVhQKDW.js","assets/SearchSelect-DdWrWqrC.js","assets/Select-B4e78Qmm.js","assets/Settings-BVpmQMTB.css","assets/Settings-CmAIf5E6.js","assets/Sparkline-DF4KWOU9.js","assets/SubscriptionFields-DlwKDRxF.js","assets/Table-DIsjxaYk.js","assets/Tabs-Did5hThu.js","assets/Tag-Bf4ZAcsu.js","assets/TimeCell-1xmHVQsd.js","assets/Trace-BkoY288m.js","assets/TwemojiCountryFlags-Bymva2JV.woff2","assets/Virtualizer-b-HE0lVB.js","assets/WallpaperSettings-BJkyCo2m.js","assets/XhttpOptions-BZ6uZfQM.js","assets/_commonjsHelpers-CXUWDbkB.js","assets/activity-B60zoFJ1.js","assets/activity-Dh87vlBh.css","assets/antd-BTVob2XE.css","assets/arco-DnDQV30N.css","assets/array-C0VuvQyb.js","assets/auth-BqTlDhth.js","assets/auth-RMB5Hqvw.js","assets/catppuccin-CFfx8ddQ.css","assets/daeTokens-BVtuNnWZ.js","assets/duck-night-CbKHyiul.webp","assets/files-Dt8K7QfP.js","assets/flows-Ygif-_lm.js","assets/fonts-C5_wsAqZ.css","assets/geodata-CvcFemyc.js","assets/geodataUpdate-DnvBwz6l.js","assets/glass-BcMm4w7K.js","assets/glass-piYllnzE.css","assets/gorges-dark-FlgXSNn1.webp","assets/gorges-light-DCWkLX37.webp","assets/groupFilters-4WlvD1Qq.js","assets/halloween-Dfny7j3b.js","assets/halloween-e3DfiasY.css","assets/impact-B8feJDtJ.css","assets/index-BWTanYo8.js","assets/index-CQHYBvmE.css","assets/index-DUM-iwa2.js","assets/ipLookup-BYorpVJi.css","assets/ipLookup-CV_hFGzD.js","assets/kary-pGa0AxYi.css","assets/labels-D8xxfRTQ.js","assets/lake-dark-B_VaUlAe.webp","assets/lake-light-oWll36-V.webp","assets/lens-BMneTJKP.js","assets/limitHint-Bh52A4O5.js","assets/logo-CKC46m8V.svg","assets/logo-obi05X1B.svg","assets/logs-D7LlzQ_I.js","assets/match.worker-B2aIccpg.js","assets/nav-B9Hxtkxv.js","assets/nav-TqB0fWlM.js","assets/nodes-BsP_wdGE.js","assets/nord-BE7QITf9.css","assets/outbounds-BTaptUvc.js","assets/paletteSheet-Vc0PGoNW.js","assets/paletteSheets-Bf5fGVE_.js","assets/probe-DICBVIaC.js","assets/qiangguo-CTOUSOCk.css","assets/recorder-BHyqDNp5.js","assets/rule-DaFFPAN4.js","assets/semi-DGpddBEP.css","assets/square-dark-CG0rwsS1.webp","assets/square-light-OU6dsCf9.webp","assets/subscriptionEntries-0r7VFv1u.js","assets/taishan-dark-BI3cd4fj.webp","assets/taishan-light-Dip0HmJZ.webp","assets/useCopyRecord-BPg9ODhS.js","assets/useGridSelectionCheckbox-BSQ4y3lt.js","assets/useQuickRule-Bn3--E10.js","assets/vendor-editor-50h2cCk6.js","assets/vendor-react-64fcanlc.js","assets/wall-dark-DCO0xUUO.webp","assets/wall-light-BYfte2Bi.webp","assets/wallpaper-CEC7gitM.js","index.html"];
// Each language's catalogue and stylesheets in this build, cached only for a language a reader uses. A partial
// language's list holds the reference language's files too, since it loads them.
const LANGUAGES = {"zh-TW":["assets/fonts-tc-D9rvq3k7.css","assets/locale-zh-TW-activity-DAO9yUTF.js","assets/locale-zh-TW-core-D8EB3ecU.js","assets/locale-zh-TW-rest-09fNgRyc.js"],"zh-CN":["assets/fonts-sc-Dyn9aW84.css","assets/locale-zh-CN-activity-Doo9OU0L.js","assets/locale-zh-CN-core-BOVFj2xJ.js","assets/locale-zh-CN-rest-Bw556vxV.js"],"en":["assets/locale-en-activity-CkSYycS6.js","assets/locale-en-core-B3BBmOhY.js","assets/locale-en-rest-BhMnT4M8.js"]};
// The mock backend's chunk, cached only for a page that runs on it.
const MOCK = ["assets/index-DLqRPOos.js"];
const ROOT = new URL(self.registration.scope);

// A new build takes over on the next online load, including open dashboard tabs.
// Each build records when it was installed, so activation can tell the build it replaces from older ones.
const STAMP = new URL('__installed__', ROOT);
// index.html keeps its name across builds, so it is fetched past the HTTP cache: a caching proxy cannot hand the new
// build an old shell. A file under assets/ is named after its content hash, so the copy the page already loaded through
// the HTTP cache is the same file and is not downloaded again.
const precacheRequest = url => (url.startsWith('assets/') ? url : new Request(url, {cache: 'reload'}));
self.addEventListener('install', event => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(cache => Promise.all([cache.addAll(PRECACHE.map(precacheRequest)), cache.put(STAMP, new Response(String(Date.now())))]))
      .then(() => self.skipWaiting())
  );
});
// A page loads its catalogue and backend before this worker controls it, so it reports the language it shows and
// whether it runs on the mock, to have them cached.
self.addEventListener('message', event => {
  if (event.data?.build === true) {
    event.ports[0]?.postMessage(BUILD);
    return;
  }
  const lang = event.data?.language;
  const files = [...(typeof lang === 'string' && Object.hasOwn(LANGUAGES, lang) ? LANGUAGES[lang] : []), ...(event.data?.mock === true ? MOCK : [])];
  if (!files.length) return;
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(files.map(async url => (await cache.match(url, {ignoreVary: true})) ?? cache.add(url)))));
});
// The build just replaced stays: tabs still showing it load their remaining chunks from it until reloaded.
self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const older = [];
      for (const key of await caches.keys()) {
        if (!key.startsWith(PREFIX) || key === CACHE) continue;
        const stamp = await (await caches.open(key)).match(STAMP);
        older.push({key, installed: stamp ? Number(await stamp.text()) : 0});
      }
      older.sort((a, b) => b.installed - a.installed);
      await Promise.all(older.slice(1).map(({key}) => caches.delete(key)));
      await self.clients.claim();
    })()
  );
});

function hit(response) {
  if (!response) return Response.error();
  const headers = new Headers(response.headers);
  headers.set('x-doona-sw', 'hit');
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin || /\/api(?:\/|$)/.test(url.pathname) || !url.pathname.startsWith(ROOT.pathname)) return;
  if (url.pathname.startsWith(new URL('lite/', ROOT).pathname)) return;
  const navigation = request.mode === 'navigate';
  if (!navigation && !/^(assets|fonts|icons)\//.test(url.pathname.slice(ROOT.pathname.length))) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (navigation) {
        try {
          return await fetch(request);
        } catch {
          return hit(await cache.match(new URL('index.html', ROOT)));
        }
      }
      // A build file is the same for every requester, so a server's Vary: Origin must not turn a cached copy into a miss.
      const response = (await cache.match(request, {ignoreVary: true})) ?? (await caches.match(request, {ignoreVary: true}));
      if (response) return hit(response);
      const fresh = await fetch(request);
      // A host may answer a missing file with the page; caching that would keep the file missing once it is installed.
      if (fresh.ok && fresh.type === 'basic' && !fresh.redirected && !fresh.headers.get('content-type')?.includes('html'))
        await cache.put(request, fresh.clone());
      return fresh;
    })()
  );
});
