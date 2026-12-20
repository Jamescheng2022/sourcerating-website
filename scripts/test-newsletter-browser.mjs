/** Actual React + Chromium tests. /api/subscribe is always a local mock; no address leaves this machine. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createRequire} from 'node:module';
import ts from 'typescript';
import {resolveChromePath, buildGeometryScript} from './cdp-capture-harness.mjs';

const require = createRequire(import.meta.url);
const {webpack} = require('next/dist/compiled/webpack/webpack');
const originArg = process.argv.find(a => a.startsWith('--origin='))?.slice(9);
const evidenceDir = process.argv.find(a => a.startsWith('--evidence-dir='))?.slice(15);
if (originArg) assert.equal(new URL(originArg).hostname, '127.0.0.1', 'Only task-owned localhost may be tested');
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'sr-newsletter-test-'));
const results = [], requests = [], blocked = [], exceptions = [];
const cancelledNetworkRequests = new Set(), interceptionErrors = [];
const networkLifecycle = new Map();
const requestLoaders = new Map(), retiredLoaders = new Set();
let mainFrameId = null, mainLoaderId = null;
const component = fs.readFileSync('src/components/editorial/NewsletterSignup.tsx', 'utf8');
fs.writeFileSync(path.join(scratch, 'component.js'), ts.transpileModule(component, {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2020}}).outputText);
// Compile the shared preference rules into the same isolated browser fixture.
for (const name of ['tenders', 'tender-buckets']) {
  const source = fs.readFileSync(`src/lib/${name}.ts`, 'utf8');
  const js = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText.replaceAll('./tenders.ts', './tenders.js');
  fs.writeFileSync(path.join(scratch, `${name}.js`), js);
}
fs.writeFileSync(path.join(scratch, 'entry.js'), `
const React = require('react');
const {createRoot} = require('react-dom/client');
const {flushSync} = require('react-dom');
const {NewsletterSignup} = require('./component');
let root;
window.fixture = {
  mount(count = 1, strict = true) {
    if (root) root.unmount();
    root = createRoot(document.getElementById('root'));
    flushSync(() => root.render(React.createElement(strict ? React.StrictMode : React.Fragment, null,
      ...Array.from({length: count}, (_, i) => React.createElement(NewsletterSignup, {key:i})))));
  },
  unmount() { if (root) { root.unmount(); root = null; } }
};`);

let chrome, socket, server, exited = false;
const pending = new Map(); let sequence = 0;
let mode = 'subscribed';
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  const timer = setTimeout(() => { pending.delete(id); reject(Error('CDP timeout: ' + method)); }, 12000);
  pending.set(id, {resolve,reject,timer});
  socket.send(JSON.stringify({id,method,params}));
});
const evaluate = async expression => {
  const r = await send('Runtime.evaluate', {expression,awaitPromise:true,returnByValue:true});
  assert.ok(!r.exceptionDetails, r.exceptionDetails?.exception?.description);
  return r.result.value;
};
const pause = ms => new Promise(r => setTimeout(r, ms));
async function until(expression, label, timeout = 5000) {
  const start = Date.now();
  do { if (await evaluate(expression)) return; await pause(50); } while (Date.now()-start < timeout);
  throw Error('Timed out: ' + label);
}
const probe = (name, details = {}) => { results.push({name,...details}); console.log('PASS ' + name); };
// What the mocked /api/subscribe answers. "offline" drops the connection.
const ANSWERS = {
  subscribed: [200, {ok:true, status:'subscribed', notification:'off'}],
  already: [200, {ok:true, status:'already', notification:'off'}],
  unavailable: [503, {ok:false, error:'Subscriptions are unavailable right now. Please try again later.'}],
};
const answer = (requestId) => {
  if (mode === 'offline') return send('Fetch.failRequest',{requestId,errorReason:'ConnectionRefused'});
  const [responseCode, body] = ANSWERS[mode];
  return send('Fetch.fulfillRequest',{requestId,responseCode,responseHeaders:[{name:'Content-Type',value:'application/json'}],body:Buffer.from(JSON.stringify(body)).toString('base64')});
};

try {
  await new Promise((resolve,reject) => {
    const compiler = webpack({plugins:[new webpack.DefinePlugin({'process.env.NEXT_PUBLIC_STATIC_PREVIEW':JSON.stringify('1'),'process.env.NEXT_PUBLIC_SUBSCRIBE_ENABLED':JSON.stringify('')})],mode:'development',target:'web',entry:path.join(scratch,'entry.js'),output:{path:scratch,filename:'bundle.js'},resolve:{modules:[path.resolve('node_modules')],alias:{'@/lib/tender-buckets':path.join(scratch,'tender-buckets.js')}},devtool:false});
    compiler.run((error,stats) => compiler.close(() => error || stats.hasErrors() ? reject(error || Error(stats.toString({all:false,errors:true}))) : resolve()));
  });
  const css = fs.readFileSync('src/app/globals.css','utf8');
  server = http.createServer((req,res) => {
    if (req.url === '/bundle.js') { res.setHeader('Content-Type','application/javascript'); res.end(fs.readFileSync(path.join(scratch,'bundle.js'))); }
    else { res.setHeader('Content-Type','text/html'); res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>*{box-sizing:border-box}body{margin:0;padding:16px}'+css+'.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}</style><div id="root"></div><script src="/bundle.js"></script>'); }
  }).listen(0,'127.0.0.1');
  await once(server,'listening');
  const fixtureOrigin = 'http://127.0.0.1:' + server.address().port;
  chrome = spawn(resolveChromePath(), ['--headless=new','--no-sandbox','--disable-gpu','--no-first-run','--disable-background-networking','--disable-sync','--disable-extensions','--no-proxy-server','--remote-debugging-address=127.0.0.1','--remote-debugging-port=0','--user-data-dir='+path.join(scratch,'profile')], {stdio:['ignore','ignore','pipe'],windowsHide:true});
  chrome.once('exit', () => {exited = true;});
  const endpoint = await new Promise((resolve,reject) => {
    let stderr = ''; const timer = setTimeout(() => reject(Error('Chrome startup timeout')),10000);
    chrome.stderr.on('data', b => {stderr += b; const m=stderr.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:\d+\/devtools\/browser\/\S+)/);if(m){clearTimeout(timer);resolve(m[1]);}});
    chrome.once('error', e=>{clearTimeout(timer);reject(e);});
  });
  const browserOrigin = endpoint.replace('ws:','http:').split('/devtools/')[0];
  const version = await (await fetch(browserOrigin+'/json/version')).json();
  assert.equal(version.webSocketDebuggerUrl,endpoint,'Own Chrome endpoint');
  const target = await (await fetch(browserOrigin+'/json/new?about:blank',{method:'PUT'})).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await once(socket,'open');
  socket.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (message.method === 'Network.requestWillBeSent') requestLoaders.set(message.params.requestId, message.params.loaderId);
    if (message.method === 'Page.frameNavigated' && !message.params.frame.parentId) {
      const frame = message.params.frame;
      if (mainFrameId === frame.id && mainLoaderId && mainLoaderId !== frame.loaderId) retiredLoaders.add(mainLoaderId);
      mainFrameId = frame.id; mainLoaderId = frame.loaderId;
    }
    if (message.method === 'Network.loadingFailed' || message.method === 'Network.loadingFinished') {
      const p = message.params;
      networkLifecycle.set(p.requestId, {event:message.method, canceled:!!p.canceled, errorText:p.errorText || null});
    }
    if (message.method === 'Network.loadingFailed' && message.params.canceled) cancelledNetworkRequests.add(message.params.requestId);
    if (message.id && pending.has(message.id)) {
      const p=pending.get(message.id);pending.delete(message.id);clearTimeout(p.timer);
      if(message.error)p.reject(Error(JSON.stringify(message.error)));else p.resolve(message.result);
    }
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params.exceptionDetails);
    if (message.method === 'Fetch.requestPaused') {
      const {requestId,request,networkId,resourceType} = message.params;
      const u = new URL(request.url);
      const action = u.pathname === '/api/subscribe'
        ? 'mock'
        : (u.origin===fixtureOrigin || (originArg && u.origin===new URL(originArg).origin)) ? 'continue' : 'block';
      (async () => {
        if (action === 'mock') {
          requests.push({mode, method:request.method, url:request.url, body:JSON.parse(request.postData||'null')});
          return answer(requestId);
        }
        if (action === 'continue') return send('Fetch.continueRequest',{requestId});
        blocked.push(request.url);
        return send('Fetch.failRequest',{requestId,errorReason:'AccessDenied'});
      })().catch(error=>interceptionErrors.push({action,networkId,resourceType,path:u.pathname,text:error.message,retiredAtError:retiredLoaders.has(requestLoaders.get(networkId))}));
    }
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled',{cacheDisabled:true});
  await send('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await send('Page.navigate',{url:fixtureOrigin});
  await until('!!window.fixture','real React fixture');
  await evaluate('fixture.mount()');
  const status = 'document.querySelector(".sr-subscribe [role=status]").textContent';
  const submit = async (email) => {
    await evaluate(`(()=>{const f=document.querySelector('.sr-subscribe form');f.querySelector('input[type=email]').value=${JSON.stringify(email)};f.querySelector('button').click()})()`);
  };
  assert.equal(await evaluate('document.querySelectorAll(".sr-subscribe form").length'),1);
  assert.equal(await evaluate('document.scripts.length'),1,'only the fixture bundle: no provider script');
  assert.equal(await evaluate(status),'Unsubscribe anytime');
  assert.equal(await evaluate('!!document.querySelector(".sr-subscribe a[href=\\"/privacy\\"]")'),true);
  probe('one line: email, button, short note and privacy link; nothing loaded from a provider');

  await submit('not-an-address'); await pause(200);
  assert.equal(requests.length,0);
  probe('an invalid address is stopped by the browser before any request');

  await submit('reader@example.com');
  await until(status+'==="Subscribed. Thank you."','success');
  assert.deepEqual(requests.at(-1).body,{email:'reader@example.com',path:'/',company_fax:''});
  assert.equal(requests.at(-1).method,'POST');
  assert.equal(await evaluate('document.querySelector(".sr-subscribe input[type=email]").value'),'');
  probe('subscribes through /api/subscribe with the page path, then clears the field');

  for (const [next, email, expected] of [
    ['already','reader@example.com','You are already subscribed.'],
    ['unavailable','later@example.com','Subscriptions are unavailable right now. Please try again later.'],
    ['offline','later@example.com','Could not subscribe. Please try again.'],
  ]) {
    mode = next; await submit(email);
    await until(status+'==='+JSON.stringify(expected), next);
    if (next !== 'already') assert.equal(await evaluate('document.querySelector(".sr-subscribe input[type=email]").value'),email,'a failed address stays in the field');
    assert.equal(await evaluate('document.querySelector(".sr-subscribe button").disabled'),false);
    probe('answer "'+next+'" shows: '+expected);
  }

  mode = 'subscribed';
  await evaluate('fixture.mount(2)');
  assert.equal(await evaluate('new Set([...document.querySelectorAll(".sr-subscribe input[type=email]")].map(x=>x.id)).size'),2);
  for (const width of [390, 320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:true});
    const metrics=await evaluate(buildGeometryScript());
    assert.equal(metrics.scrollWidth,width);assert.equal(metrics.overflowingElementsCount,0);
  }
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  probe('two mounted bars have separate fields; no overflow at 390px or 320px');
  await evaluate('fixture.unmount()');

  if (originArg) {
    const ready='document.querySelectorAll(".sr-subscribe form").length===1';
    await send('Page.navigate',{url:originArg+'/blog'});await until(ready,'library bar',20000);
    assert.equal(await evaluate('[...document.querySelectorAll("article.editorial-card")].filter(x=>x.compareDocumentPosition(document.querySelector(".sr-subscribe"))&Node.DOCUMENT_POSITION_FOLLOWING).length'),6);
    probe('actual Next library: one bar after the lead and the two picture rows');
    const articlePath='/blog/calibration-sticker-measurement-tolerance';
    // It is past page 1 of the library, so search for it like a reader would.
    await send('Page.navigate',{url:originArg+'/blog?q=gauge+is+calibrated'});await until(ready+` && !!document.querySelector('a[href="${articlePath}"]')`,'article found by search',20000);
    await evaluate(`document.querySelector('a[href="${articlePath}"]').click()`);
    await until(`location.pathname===${JSON.stringify(articlePath)} && (${ready})`,'client article navigation',20000);
    assert.equal(await evaluate('!!(document.querySelector("article[data-publication-sha256]").compareDocumentPosition(document.querySelector(".sr-subscribe"))===Node.DOCUMENT_POSITION_FOLLOWING)'),true);
    await evaluate('history.back()');await until(`location.pathname==='/blog' && (${ready})`,'Back navigation',20000);
    await evaluate('history.forward()');await until(`location.pathname===${JSON.stringify(articlePath)} && (${ready})`,'Forward navigation',20000);
    await until(`document.readyState === 'complete' && document.fonts.status === 'loaded' && [...document.querySelectorAll('link[rel=stylesheet]')].every(x=>!!x.sheet)`,'article resources settled',20000);
    await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
    const articleMetrics=await evaluate(buildGeometryScript());assert.equal(articleMetrics.scrollWidth,390);assert.equal(articleMetrics.overflowingElementsCount,0);
    await pause(1000);await submit('reader@example.com');
    await until(status+'==="Subscribed. Thank you."','article subscribe',10000);
    assert.equal(requests.at(-1).body.path,articlePath);
    probe('actual Next client navigation / Back / Forward: exactly one bar; placement, 390px geometry, submit records the article path');
    await send('Page.navigate',{url:originArg+'/blog/plywood-crate-solid-wood-skids-ispm15'});
    await until(ready,'crate article bar',20000);
    for(const [index,suffix,caption] of [[1,'body0','support and forklift-entry geometry'],[2,'body1','photographed ISPM 15 mark']]) {
      await evaluate(`document.querySelectorAll('figure')[${index}].scrollIntoView({behavior:'instant',block:'center'})`);
      await until(`(()=>{const img=document.querySelectorAll('figure')[${index}].querySelector('img');return img?.complete && img.naturalWidth>0})()`,'crate image decode',10000);
      await evaluate(`document.querySelectorAll('figure')[${index}].querySelector('img').decode()`);
      await evaluate(`document.querySelectorAll('figure')[${index}].scrollIntoView({behavior:'instant',block:'center'})`);
      await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))');
      const figure=await evaluate(`(()=>{const f=document.querySelectorAll('figure')[${index}];return {src:f.querySelector('img').currentSrc,caption:f.querySelector('figcaption').textContent,rect:f.getBoundingClientRect().toJSON()}})()`);
      assert.ok(decodeURIComponent(figure.src).includes('plywood-crate-solid-wood-skids-ispm15-'+suffix+'.jpg'));
      assert.ok(figure.caption.includes(caption));assert.ok(figure.rect.left>=0 && figure.rect.right<=390 && figure.rect.top>=0 && figure.rect.bottom<=844, JSON.stringify(figure.rect));
      if(evidenceDir){fs.mkdirSync(evidenceDir,{recursive:true});const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(evidenceDir,'crate-'+suffix+'-390px.png'),Buffer.from(shot.data,'base64'));}
      probe('actual 390px crate '+suffix+' source/caption and visible viewport verified',figure);
    }
    await send('Page.navigate',{url:originArg+'/blog?q=calibrated'});await until(`location.search.includes('q=calibrated') && document.readyState==='complete' && (${ready})`,'one-result feed',20000);
    assert.equal(await evaluate('document.querySelectorAll("article.editorial-card").length'),1);
    assert.equal(await evaluate('document.querySelector(".sr-subscribe").closest(".ins-newsletter").previousElementSibling.matches("article.editorial-card")'),true);
    probe('one-result actual feed ends with the bar');
    await send('Page.navigate',{url:originArg+'/blog?q=zzzz-no-article-result'});
    await until('document.body.textContent.includes("No matching articles")','empty feed',20000);await pause(300);
    assert.equal(await evaluate('document.querySelectorAll(".sr-subscribe").length'),0);
    probe('zero-result actual feed has no bar');
  }
  assert.equal(blocked.filter(u=>/kit\.com/.test(u)).length,0,'nothing tried to reach Kit');
  // A navigation or client prefetch abort may invalidate a paused request before CDP accepts its command.
  // For same-origin pass-through requests Chromium often drops Fetch state without emitting Network.loadingFailed
  // or a networkId; still fail strictly on /api/subscribe mocks, external blocks (unless confirmed cancelled),
  // and any non-Invalid InterceptionId error.
  for (const error of interceptionErrors) {
    const staleInterception = /-32602/.test(error.text) && /Invalid InterceptionId/.test(error.text);
    const sameOriginPassThrough = error.action === 'continue' && error.path !== '/api/subscribe';
    const confirmedRetired = error.action !== 'mock' && error.networkId && (cancelledNetworkRequests.has(error.networkId) || error.retiredAtError);
    if (!(staleInterception && (sameOriginPassThrough || confirmedRetired))) exceptions.push({...error,lifecycle:networkLifecycle.get(error.networkId) || null});
  }
  assert.deepEqual(exceptions,[],'No unhandled page/test errors');
  console.log(JSON.stringify({status:'PASS',api:'LOCAL MOCK ONLY',realEmailSubmissions:0,results,mockedRequests:requests.length,blockedExternalRequests:blocked},null,2));
} finally {
  // Prefer CDP Browser.close so Chrome shuts down helper subprocesses before profile cleanup.
  if(chrome && !exited && socket?.readyState === WebSocket.OPEN){
    await Promise.race([send('Browser.close').catch(()=>{}), pause(1000)]);
    await Promise.race([new Promise(r => exited ? r() : chrome.once('exit', r)), pause(2000)]);
  }
  socket?.close();
  for(const p of pending.values()){clearTimeout(p.timer);p.reject(Error('Test closing'));}pending.clear();
  if(chrome && !exited){chrome.kill('SIGTERM');await Promise.race([new Promise(r => exited ? r() : chrome.once('exit', r)), pause(2000)]);}
  if(chrome && !exited){chrome.kill('SIGKILL');await Promise.race([new Promise(r => exited ? r() : chrome.once('exit', r)), pause(2000)]);}
  if(server)await new Promise(resolve=>server.close(resolve));
  if(!chrome || exited){
    assert.equal(path.dirname(scratch),path.resolve(os.tmpdir()));
    for(let attempt=1; attempt<=15; attempt++){
      try{fs.rmSync(scratch,{recursive:true,force:true});break;}
      catch(e){if(attempt===15 || !['ENOTEMPTY','EBUSY','EPERM'].includes(e?.code))throw e;await pause(150);}
    }
  }
  else throw Error('Owned Chrome exit unconfirmed; retained '+scratch);
}
