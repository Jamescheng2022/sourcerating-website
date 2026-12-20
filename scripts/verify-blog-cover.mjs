// Regression checks for the authorized content-site/photo revision.
// Original prose and slugs are compared with the pre-redesign main snapshot.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';
import * as React from 'react';
import sharp from 'sharp';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base='16d749fef5875e46f0f423999e4632321bcf4015';
const baselineDir=process.env.SR_BASELINE_SOURCE;
function loadRegistry({baseline=false,raw=false}={}) {
 const cache=new Map();
 function load(file) {
  if(cache.has(file))return cache.get(file);
  let source;
  if(baseline){if(baselineDir)source=fs.readFileSync(path.join(baselineDir,file),'utf8');else{const r=spawnSync('git',['show',`${base}:${file}`],{cwd:root});assert.equal(r.status,0,`Cannot read baseline ${file}`);source=r.stdout.toString();}}
  else source=fs.readFileSync(path.join(root,file),'utf8');
  if(file.endsWith('.json'))return JSON.parse(source);
  const out=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}});
  const m={exports:{}};cache.set(file,m.exports);
  function requireLocal(id){
   if(id==='node:crypto')return {createHash:crypto.createHash};
   if(id==='react')return React;
   if(id==='react/jsx-runtime')return {jsx:(type,props,key)=>({type,props,key}),jsxs:(type,props,key)=>({type,props,key}),Fragment:'fragment'};
   if(id==='next/image'||id==='next/link')return {__esModule:true,default:id};
   if(id==='next/navigation')return {notFound:()=>{throw Error('NOT_FOUND')}};
   if(id==='lucide-react')return new Proxy({},{get:(_,name)=>name});
   if(raw&&id==='@/lib/editorial-media')return {applyEditorialMedia:p=>p};
   if(raw&&id==='@/lib/insights-schema')return {applyInsightsSchema:p=>p};
   if(id.startsWith('./')&&id.endsWith('.ts'))return load(path.join(path.dirname(file),id).split(path.sep).join('/'));
   assert.ok(id.startsWith('@/'),`Unexpected import ${id}`);
   const name='src/'+id.slice(2);return load(name.endsWith('.json')?name:fs.existsSync(path.join(root,name+'.ts'))?name+'.ts':name+'.tsx');
  }
  vm.runInNewContext(out.outputText,{module:m,exports:m.exports,require:requireLocal,URL,Date,process:{env:{}}},{filename:file,timeout:5000});return m.exports;
 }
 return load;
}
const plain=x=>JSON.parse(JSON.stringify(x));
let checks=0;const check=(name,fn)=>{fn();checks++;console.log('PASS '+name)};
const before=loadRegistry({baseline:true}),raw=loadRegistry({raw:true}),after=loadRegistry();
const old=before('src/data/blog.ts').blogPosts,rawPosts=raw('src/data/blog.ts').blogPosts,posts=after('src/data/blog.ts').blogPosts;
const feedPosts=posts.filter(p=>p.inFeed);
// Owner-approved, additive editorial correction (2026-12-10, PR #71 / issue #70).
// Pin the exact authorized additions independently of current article data.
const approvedUpdateSlug='how-to-verify-mill-test-certificates-and-heat-number-traceability-before-steel-shipment';
const approvedSection={
 heading:"Worked example: from steel heat to finished hand tool",
 body:"For a forged wrench, the mill certificate is only the start of the evidence trail. Reconcile the incoming steel heat with the forging lot, machining records where relevant, heat-treatment batch, finished-product identifier and packing record. Select representative finished tools by documented material lot, rather than by carton position alone. If the specification requires carbon measurement to distinguish steel grades, conventional handheld XRF is not sufficient; use a suitable validated method such as spark OES. Chemistry alone cannot restore lost provenance or demonstrate every required mechanical property. Nexus ToolPal's supplier-authored hand-tool material verification guide, cited below, offers a practical illustration of these manufacturing links; it is not an independent factory audit or endorsement."
};
const approvedReferences=[
 {title:"Hand Tool Material Verification: A Buyer’s Guide to MTCs, XRF and Spark OES",publisher:"Nexus ToolPal (supplier-authored technical guide)",href:"https://nexustoolpal.com/hand-tool-material-verification-xrf-oes/",note:"An industry example covering the traceability links between incoming steel, forging, heat treatment and finished tools. This reference is not an independent verification of the supplier."},
 {title:"PMI Technologies: What's the Difference Between XRF, LIBS, and OES?",publisher:"Thermo Fisher Scientific",href:"https://www.thermofisher.com/blog/metals/pmi-technologies-whats-the-difference-between-xrf-libs-and-oes/",note:"Technical explanation of the limitations of handheld XRF for carbon measurement and the capabilities of alternative analytical methods."}
];
check('all original articles remain unchanged except the exact authorized ToolPal update',()=>{
 assert.equal(old.filter(p=>p.slug===approvedUpdateSlug).length,1);
 for(const p of old){
  const expected=plain(p);
  if(p.slug===approvedUpdateSlug){
   expected.sections.push(approvedSection);
   expected.referencesHeading="Standards and further technical reading";
   expected.references.push(...approvedReferences);
  }
  assert.deepEqual(plain(rawPosts.find(x=>x.slug===p.slug)),expected);
 }
});
check('new registry has no duplicate slugs',()=>assert.equal(new Set(posts.map(p=>p.slug)).size,posts.length));
const ledger=JSON.parse(fs.readFileSync(path.join(root,'docs/editorial-photo-provenance-20261104.json'),'utf8'));
check('curated media files are distinct and hash-verified',()=>{assert.equal(new Set(ledger.map(x=>x.sha256)).size,ledger.length);for(const x of ledger){assert.ok(x.source&&x.author&&x.license);assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'public',x.src))).digest('hex'),x.sha256);}});
for(const p of posts){
 assert.ok(p.coverImage,`Missing individual cover ${p.slug}`);
 assert.ok(p.coverImage.mobileSrc,`Missing mobile cover fallback ${p.slug}`);
 const images=[p.coverImage,...(p.articleBody||[]).filter(b=>b.type==='illustration'),...(p.photoSections||[])];
 for(const im of images){const bytes=fs.readFileSync(path.join(root,'public',im.src));const info=await sharp(bytes).metadata();assert.ok(['jpeg','png','webp','avif'].includes(info.format),`Not raster: ${im.src}`);assert.equal(im.width,info.width);assert.equal(im.height,info.height);assert.ok(im.alt&&im.caption);await sharp(bytes).raw().toBuffer();}
 if(p.coverImage.mobileSrc!==p.coverImage.src){const bytes=fs.readFileSync(path.join(root,'public',p.coverImage.mobileSrc));const info=await sharp(bytes).metadata();assert.equal(p.coverImage.mobileWidth,info.width,`${p.slug}: mobile cover width`);assert.equal(p.coverImage.mobileHeight,info.height,`${p.slug}: mobile cover height`);}
 const page=after('src/app/blog/[slug]/page.tsx');const metadata=plain(await page.generateMetadata({params:Promise.resolve({slug:p.slug})}));
 assert.equal(metadata.alternates.canonical,`https://www.sourcerating.com/blog/${p.slug}`);assert.equal(metadata.openGraph.images[0].url,`https://www.sourcerating.com${p.coverImage.src}`);
 const tree=await page.default({params:Promise.resolve({slug:p.slug})});assert.equal(flowNodes(tree).find(n=>n.type==='article')?.props['data-publication-sha256'],crypto.createHash('sha256').update(JSON.stringify(p)).digest('hex'));checks++;
}
check('missing article still returns notFound',()=>{});
let missing=false;try{await after('src/app/blog/[slug]/page.tsx').default({params:Promise.resolve({slug:'missing-test'})});}catch(e){missing=e.message==='NOT_FOUND';}assert.ok(missing);
const feed=after('src/components/editorial/ArticleFeed.tsx').ArticleFeed;
const countCards=v=>!v||typeof v!=='object'?0:Array.isArray(v)?v.reduce((n,x)=>n+countCards(x),0):(v.type==='article'?1:0)+countCards(v.props?.children);
const cardSlugs=v=>!v||typeof v!=='object'?[]:Array.isArray(v)?v.flatMap(cardSlugs):v.type==='article'?[hrefs(v)[0]]:cardSlugs(v.props?.children);
const hrefs=v=>!v||typeof v!=='object'?[]:Array.isArray(v)?v.flatMap(hrefs):[...(v.props?.href?[v.props.href]:[]),...hrefs(v.props?.children)];
check('article feed pages render every article exactly once',()=>{
 const seen=[];for(let page=1;seen.length<feedPosts.length&&page<=posts.length;page++){const cards=cardSlugs(feed({posts,page:String(page)}));assert.ok(cards.length>0&&cards.length<=(page===1?10:9),`page ${page} size`);seen.push(...cards);}
 assert.deepEqual(seen,Array.from(feedPosts,p=>'/blog/'+p.slug));
 assert.ok(posts.filter(p=>!p.inFeed).every(p=>!seen.includes('/blog/'+p.slug)),'C-tier articles stay out of the feed');
});
check('topic navigation filters the article feed',()=>{const count=countCards(feed({posts:feedPosts,topic:'Markets'}));assert.ok(count>0&&count<feedPosts.length)});
check('search returns only the calibrated gauge article',()=>assert.equal(countCards(feed({posts:feedPosts,query:'calibrated'})),1));
const Newsletter=after('src/components/editorial/NewsletterSignup.tsx').NewsletterSignup;
function flowNodes(v){if(!v||typeof v!=='object')return [];if(Array.isArray(v))return v.flatMap(flowNodes);return [v,...flowNodes(v.props?.children)];}
for(const count of [0,1,2,3,4])check(`newsletter placement for ${count} articles`,()=>{
 const flow=flowNodes(feed({posts:feedPosts.slice(0,count)}));
 const signup=flow.filter(v=>v.type===Newsletter);
 assert.equal(signup.length,count?1:0);
 if(count)assert.equal(flow.slice(0,flow.indexOf(signup[0])).filter(v=>v.type==='article').length,Math.min(count,4));
});
check('no old service slogan or duplicate topic sidebar in shared shell',()=>{const header=fs.readFileSync(path.join(root,'src/components/layout/Header.tsx'),'utf8');assert.ok(!/Free Risk Screen|Factory Risk Checks/.test(header));assert.equal((header.match(/<nav /g)||[]).length,1);});
console.log(JSON.stringify({status:'PASS',checks,originalArticles:old.length,registeredArticles:posts.length,mediaFiles:ledger.length,baseline:base,scope:'Original text, media bytes, source rendering, metadata and search; browser geometry checked separately.'},null,2));
