import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import {createRequire} from 'node:module';
import ts from 'typescript';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const nativeRequire=createRequire(import.meta.url), cache=new Map();
function load(file) {
  if(cache.has(file))return cache.get(file).exports;
  if(file.endsWith('.json'))return JSON.parse(fs.readFileSync(file,'utf8'));
  const source=fs.readFileSync(file,'utf8');
  const code=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
  const mod={exports:{}};cache.set(file,mod);
  const requireLocal=id=>{
    if(id==='next/link')return {__esModule:true,default:({children,...props})=>React.createElement('a',props,children)};
    if(id==='next/image')return {__esModule:true,default:({children,...props})=>React.createElement('img',props,children)};
    if(id.startsWith('./')&&id.endsWith('.ts'))return load(path.join(path.dirname(file),id));
    if(!id.startsWith('@/'))return nativeRequire(id);
    const base='src/'+id.slice(2);
    return load(base.endsWith('.json')?base:fs.existsSync(base+'.ts')?base+'.ts':base+'.tsx');
  };
  vm.runInNewContext(code,{module:mod,exports:mod.exports,require:requireLocal,URL,Date,process:{env:{}}},{filename:file,timeout:5000});
  return mod.exports;
}
const {normalizeArticleFeedParams,normalizeFeedPage,feedPageCount,feedHref}=load('src/lib/article-feed-params.ts');
const {ArticleFeed}=load('src/components/editorial/ArticleFeed.tsx');
const {blogPosts}=load('src/data/blog.ts');
const visiblePosts=blogPosts.filter((post)=>post.inFeed);
const home=load('src/app/page.tsx'), blog=load('src/app/blog/page.tsx'), about=load('src/app/about/page.tsx');
const {InsightsHome}=load('src/components/editorial/InsightsHome.tsx');
const {ArticleViews}=load('src/components/editorial/ArticleViews.tsx');

test('visually reviewed crate geometry and IPPC-mark bytes retain correct caption/source mapping',()=>{
  const media=JSON.parse(fs.readFileSync('src/data/editorial-media.json','utf8'))['plywood-crate-solid-wood-skids-ispm15'];
  const ledger=JSON.parse(fs.readFileSync('docs/editorial-photo-provenance-20261104.json','utf8'));
  const expected=[['body0','2d2b534879af152ca968db2cf38cded0cc7f50d1e6c372931f6945f3a2f10314','forklift-entry geometry','Four-way-forklift-entry-crate'],['body1','16d925d652de34a6349fa22dc8c65225079cf4e88584815bca0b0cbe9b06c7dc','photographed ISPM 15 mark','ISPM15-certified-wood-crate']];
  expected.forEach(([suffix,hash,caption,source],i)=>{
    const image=media.bodyPhotos[i].image;assert.ok(image.src.endsWith(suffix+'.jpg'));assert.ok(image.caption.includes(caption));
    const row=ledger.find(x=>x.src===image.src);assert.ok(row.source.includes(source));assert.equal(row.sha256,hash);assert.equal(row.caption,image.caption);
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync('public'+image.src)).digest('hex'),hash);
  });
});

test('view labels preserve verified counts, distinguish missing/out-of-period data and expose period to assistive technology',()=>{
  const snapshot=JSON.parse(fs.readFileSync('src/data/article-views.json','utf8'));
  assert.equal(snapshot.source,'Google Analytics 4');
  assert.equal(snapshot.metric,'screen_page_views');
  assert.match(snapshot.periodStart,/^\d{4}-\d{2}-\d{2}$/);
  assert.match(snapshot.periodEnd,/^\d{4}-\d{2}-\d{2}$/);
  assert.ok(snapshot.periodEnd>=snapshot.periodStart);

  const counts=snapshot.counts;
  assert.ok(counts && typeof counts==='object');
  assert.ok(Object.keys(counts).length>0,'Expected non-empty article views counts');
  for(const [slug,val] of Object.entries(counts)){
    assert.ok(Number.isSafeInteger(val)&&val>=0,`Invalid count for ${slug}: ${val}`);
  }

  // For each actual recorded slug in counts, confirm ArticleViews renders its count, accessible period, and "not realtime" qualifier
  for(const [slug,count] of Object.entries(counts)){
    const html=renderToStaticMarkup(React.createElement(ArticleViews,{slug,publishedAt:snapshot.periodStart}));
    assert.ok(html.includes(count.toLocaleString('en-US')+' views'),`Expected ${count} views for ${slug}`);
    assert.match(html,/class="sr-only"/);
    assert.match(html,new RegExp(`${snapshot.periodStart} to ${snapshot.periodEnd}`));
    assert.match(html,/not realtime/);
  }

  // For unknown slugs and a known slug published strictly AFTER snapshot.periodEnd, ArticleViews shows nothing, never "0 views"
  const futureDate=new Date(Date.parse(snapshot.periodEnd+'T00:00:00Z')+86400000).toISOString().slice(0,10);
  for(const props of [
    {slug:'missing-article-slug',publishedAt:snapshot.periodStart},
    {slug:'calibration-sticker-measurement-tolerance',publishedAt:futureDate}
  ]){
    const html=renderToStaticMarkup(React.createElement(ArticleViews,props));
    assert.equal(html,'');
  }

  // For all registered articles:
  // only assert unavailable if slug lacks an actual recorded count OR article publication date exceeds stats.periodEnd;
  // a Nov 4 article with 3 recorded views must be accepted and tested as count 3, not rejected as unavailable.
  for(const post of blogPosts){
    const html=renderToStaticMarkup(React.createElement(ArticleViews,{slug:post.slug,publishedAt:post.date}));
    const count=counts[post.slug];
    if(post.date<=snapshot.periodEnd && count!==undefined){
      assert.ok(html.includes(count.toLocaleString('en-US')+' views'),`Expected ${count} views rendered for registered post ${post.slug}`);
    }else{
      assert.equal(html,'',`Expected no view label for ${post.slug} (date: ${post.date})`);
    }
  }
});

test('first repeated q/topic value wins, including empty values; whitespace trimmed and unknown topics reset',()=>{
  const cases=[
    [{q:['calibration','steel'],topic:['Markets','Quality & Inspection']},{query:'calibration',topic:'Markets',country:'',status:''}],
    [{topic:'Tenders'},{query:'',topic:'Tenders',country:'',status:''}],
    [{topic:'Tenders',country:['Netherlands','Poland'],status:['open','closed']},{query:'',topic:'Tenders',country:'Netherlands',status:'open'}],
    [{topic:'Tenders',country:' all ',status:'ALL'},{query:'',topic:'Tenders',country:'',status:''}],
    [{topic:'Tenders',country:'  Netherlands ',status:'bogus'},{query:'',topic:'Tenders',country:'Netherlands',status:''}],
    [{topic:'Markets',country:'Netherlands',status:'open'},{query:'',topic:'Markets',country:'',status:''}],
    [{q:['','steel'],topic:['','Markets']},{query:'',topic:'All',country:'',status:''}],
    [{q:[],topic:[]},{query:'',topic:'All',country:'',status:''}],
    [{q:'  calibrated ',topic:'unknown'},{query:'calibrated',topic:'All',country:'',status:''}],
    [{},{query:'',topic:'All',country:'',status:''}]
  ];
  for(const [input,expected] of cases)assert.deepEqual(JSON.parse(JSON.stringify(normalizeArticleFeedParams(input))),expected);
});
test('real React SSR feed accepts repeated q and topic without a TypeError',()=>{
  for(const props of [{query:['calibrated','steel']},{topic:['Markets','Quality & Inspection']},{query:['','steel'],topic:['unknown','Markets']}]){
    const html=renderToStaticMarkup(React.createElement(ArticleFeed,{posts:blogPosts,...props}));
    assert.match(html,/editorial-feed/);
  }
  const html=renderToStaticMarkup(React.createElement(ArticleFeed,{posts:blogPosts,query:['calibrated','steel']}));
  assert.equal((html.match(/class="editorial-card"/g)||[]).length,1);
});
const cards=html=>[...html.matchAll(/<article class="editorial-card"[^>]*>[\s\S]*?<h2>([\s\S]*?)<\/h2>/g)].map(m=>m[1]);
const renderFeed=props=>renderToStaticMarkup(React.createElement(ArticleFeed,{posts:blogPosts,...props}));
test('library pages: one lead and nine cards, then nine per page, each article exactly once',()=>{
  const pages=feedPageCount(visiblePosts.length);
  const seen=[];
  for(let page=1;page<=pages;page++){
    const html=renderFeed({page:String(page)});
    assert.equal((html.match(/data-lead="true"/g)||[]).length,page===1?1:0);
    const count=cards(html).length;
    assert.ok(page===pages?count>=1&&count<=10:count===(page===1?10:9),`page ${page}: ${count}`);
    assert.ok(html.includes(`Page ${page} of ${pages}`));
    seen.push(...cards(html));
  }
  assert.equal(seen.length,visiblePosts.length);
  assert.equal(new Set(seen).size,visiblePosts.length);
  assert.ok(visiblePosts.length >= 54, "the 54-article baseline remains visible");
});
test('library steps down 1-2-3-rows, with no summaries, views or author card',()=>{
  const html=renderFeed({});
  assert.match(html,/data-lead="true"/);
  assert.match(html,/class="ins-tier ins-half"/);
  assert.match(html,/class="ins-tier ins-third"/);
  assert.match(html,/class="ins-archive"/);
  assert.equal((html.split('class="ins-tier ins-half')[0].match(/<article /g)||[]).length,1);
  for(const post of visiblePosts.slice(0,10))assert.ok(!html.includes(post.excerpt.slice(0,40)),post.slug);
  assert.doesNotMatch(html,/views|James Cheng|linkedin/i);
});
test('search and topics cover the whole library, not the current page',()=>{
  const oldest=visiblePosts.at(-1);
  const found=renderFeed({query:oldest.title});
  assert.ok(found.includes(`href="/blog/${oldest.slug}"`));
  assert.match(renderFeed({topic:'Supplier & Factory'}),/href="\/blog\?topic=Supplier%20%26%20Factory&amp;page=2"/);
});
test('page numbers are bounded and links keep the filter',()=>{
  for(const [value,expected] of [[undefined,1],['',1],['0',1],['-2',1],['2.5',1],['abc',1],['2',2],[['3','9'],3],['999',7]])assert.equal(normalizeFeedPage(value,7),expected,String(value));
  assert.equal(feedPageCount(0),1);assert.equal(feedPageCount(10),1);assert.equal(feedPageCount(11),2);assert.equal(feedPageCount(19),2);assert.equal(feedPageCount(20),3);
  assert.equal(feedHref({}),'/blog');
  assert.equal(feedHref({topic:'Markets',query:'a b',page:2}),'/blog?q=a%20b&topic=Markets&page=2');
  assert.equal(feedHref({topic:'Tenders',page:2},'/'),'/?topic=Tenders&page=2');
  assert.equal(feedHref({topic:'Tenders',country:'Netherlands',status:'open',page:2},'/'),'/?topic=Tenders&country=Netherlands&status=open&page=2');
  assert.equal(feedHref({topic:'Markets',country:'Netherlands',status:'open'}),'/blog?topic=Markets');
});
test('unfiltered pages are their own canonical; filtered pages stay noindex on /blog',async()=>{
  const meta=params=>blog.generateMetadata({searchParams:Promise.resolve(params)});
  assert.equal((await meta({page:'2'})).alternates.canonical,'https://www.sourcerating.com/blog?page=2');
  assert.equal((await meta({page:'2'})).robots.index,true);
  assert.equal((await meta({page:'1'})).alternates.canonical,'https://www.sourcerating.com/blog');
  const filtered=await meta({topic:'Markets',page:'2'});
  assert.equal(filtered.alternates.canonical,'https://www.sourcerating.com/blog');assert.equal(filtered.robots.index,false);
  const tenderFiltered=await meta({topic:'Tenders',country:'Poland',status:'open'});
  assert.equal(tenderFiltered.alternates.canonical,'https://www.sourcerating.com/blog');assert.equal(tenderFiltered.robots.index,false);
});
test('home reuses the SR Insight filter and article feed',async()=>{
  const tree=await home.default({searchParams:Promise.resolve({})});
  assert.equal(tree.type,InsightsHome);
  const html=renderToStaticMarkup(React.createElement(InsightsHome));
  assert.match(html,/class="ins-home"/);
  assert.match(html,/class="ins-home-masthead"/);
  assert.match(html,/class="ins-filter"/);
  assert.match(html,/class="editorial-card"/);
  assert.match(html,/href="\/blog\/[^"]+"/);
  assert.match(html,/href="\/\?topic=Tenders"/);
  assert.match(html,/href="\/\?page=2"/);
  assert.match(html,/href="\/"/);
  assert.match(html,/href="#newsletter"/);
  assert.match(html,/id="newsletter"/);
  assert.match(html,/Practical buyer guides for industrial sourcing, inspection and supplier risk\./);
  assert.doesNotMatch(html,/class="ins-home-(deck|latest|topics-note|topics-subscribe|conversion)|class="ins-front"|class="ins-home-topics"/);
  assert.doesNotMatch(html,/href="\/contact"|href="\/studio\/en\/v2"/);
  assert.doesNotMatch(html,/href="\/risk-screen"/);
  assert.doesNotMatch(html,/ins-more-menu|<summary>More<\/summary>/);
  for(const topic of ['Supplier%20%26%20Factory','Production%20%26%20Products','Quality%20%26%20Inspection','Pricing%20%26%20Negotiation','Packaging%20%26%20Logistics','Policy%20%26%20Customs','Contracts%20%26%20Payment','Markets']){
    assert.ok(html.includes(`href="/?topic=${topic}"`),topic);
  }
});
test('shared filter bar uses flat horizontal tabs without a More menu',()=>{
  const {InsightToolbar}=load('src/components/blog/InsightToolbar.tsx');
  const html=renderToStaticMarkup(React.createElement(InsightToolbar,{topic:'All',query:'',basePath:'/blog'}));
  assert.equal((html.match(/class="ins-chips"/g)||[]).length,1);
  assert.equal((html.match(/<a /g)||[]).length,10);
  assert.doesNotMatch(html,/ins-more-menu|<summary>More<\/summary>/);
  assert.ok(html.includes('href="/blog?topic=Tenders"'));
  assert.ok(html.includes('href="/blog?topic=Markets"'));
});
test('Tenders filter maps to tender articles and renders a safe empty state',()=>{
  const guides=blogPosts.filter((post)=>post.kind!=='tender');
  const emptyHtml=renderToStaticMarkup(React.createElement(ArticleFeed,{posts:guides,topic:'Tenders'}));
  assert.equal((emptyHtml.match(/class="editorial-card"/g)||[]).length,0);
  assert.match(emptyHtml,/No tender notices published yet\./);
  assert.ok(emptyHtml.includes('href="/blog"'));
  const sample=blogPosts.find((post)=>post.tender?.status==='open');
  assert.ok(sample);
  const now=new Date(`${sample.tender.publish_date}T00:00:00Z`);
  const tender={...sample,slug:'tender-empty-state-check',title:'Tender Notice Check'};
  const tenderHtml=renderToStaticMarkup(React.createElement(ArticleFeed,{posts:[tender],topic:'Tenders',now}));
  assert.equal((tenderHtml.match(/class="editorial-card"/g)||[]).length,1);
  assert.match(tenderHtml,/Tender Notice Check/);
  const samples=blogPosts.filter((post)=>post.kind==='tender');
  const samplesHtml=renderToStaticMarkup(React.createElement(ArticleFeed,{posts:blogPosts,topic:'Tenders',now}));
  assert.ok(samples.length>=3);
  assert.equal((samplesHtml.match(/class="ins-tender-meta"/g)||[]).length,samples.length);
  assert.match(samplesHtml,/Closes Feb 28, 2027/);
  assert.match(samplesHtml,/Closed/);
  assert.match(samplesHtml,/Archived/);
});
test('Insight masthead carries each channel name once and keeps both destinations',()=>{
  const {InsightHeader}=load('src/components/insight/InsightHeader.tsx');
  const html=renderToStaticMarkup(React.createElement(InsightHeader));
  const text=html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
  assert.equal((text.match(/SR Insight/g)||[]).length,1);
  assert.equal((text.match(/SR Studio/g)||[]).length,1);
  assert.equal((html.match(/href="\/"/g)||[]).length,1);
  assert.equal((html.match(/href="\/studio\/en\/v2"/g)||[]).length,1);
  assert.doesNotMatch(html,/href="\/risk-screen"/);
});
test('channel chrome is unified while risk screen stays a small footer entry',()=>{
  const chrome=fs.readFileSync('src/components/insight/InsightChrome.tsx','utf8');
  assert.match(chrome,/path === "\/studio" \|\| path\.startsWith\("\/studio\/"\) \? children : insight/);
  const footer=fs.readFileSync('src/components/insight/InsightFooter.tsx','utf8');
  assert.match(footer,/<Link href="\/risk-screen">Risk screen<\/Link>/);
  const header=fs.readFileSync('src/components/layout/Header.tsx','utf8');
  assert.doesNotMatch(header,/SourceRating home|href="\/risk-screen"/);
  assert.match(header,/aria-label="SR Insight home"/);
  assert.match(header,/href="\/studio\/en\/v2">SR Studio<\/a>/);
});
test('home/blog clean canonicals, independent About metadata and noindex/follow filtered variants',async()=>{
  const homeMeta=params=>home.generateMetadata({searchParams:Promise.resolve(params)});
  const homeDefault=await homeMeta({});
  assert.equal(homeDefault.alternates.canonical,'https://www.sourcerating.com/');
  assert.equal(homeDefault.robots.index,true);
  assert.equal((await homeMeta({page:'2'})).alternates.canonical,'https://www.sourcerating.com/?page=2');
  const homeFiltered=await homeMeta({topic:'Tenders'});
  assert.equal(homeFiltered.alternates.canonical,'https://www.sourcerating.com/');
  assert.equal(homeFiltered.robots.index,false);
  assert.equal(homeFiltered.robots.follow,true);
  for(const [page,pathname] of [[blog,'/blog']]){
    for(const [params,index] of [[{},true],[{q:['calibrated','steel']},false],[{topic:['Markets','All']},false],[{q:['','steel'],topic:'unknown'},true]]){
      const meta=await page.generateMetadata({searchParams:Promise.resolve(params)});
      assert.equal(meta.alternates.canonical,'https://www.sourcerating.com'+pathname);
      assert.equal(meta.openGraph.url,meta.alternates.canonical);assert.equal(meta.robots.index,index);assert.equal(meta.robots.follow,true);
    }
  }
  assert.equal(about.metadata.alternates.canonical,'https://www.sourcerating.com/about');
  assert.equal(about.metadata.openGraph.url,about.metadata.alternates.canonical);
  assert.match(about.metadata.title.absolute,/About James Cheng/);
  assert.match(about.metadata.description,/James Cheng/);
});

const origin=process.argv.find(a=>a.startsWith('--origin='))?.slice(9);
if(origin){
  assert.equal(new URL(origin).hostname,'127.0.0.1','Only task-owned localhost is permitted');
  test('actual Next SSR handles duplicate/empty/unknown params and emits correct head metadata',async()=>{
    for(const route of ['/?q=calibrated','/?topic=Markets','/?topic=Tenders','/blog?q=calibration&q=steel','/blog?topic=Markets&topic=All','/blog?q=&topic=','/blog?q=calibrated','/blog?page=2','/','/about']){
      const res=await fetch(origin+route,{headers:{'User-Agent':'Googlebot'}});assert.equal(res.status,200,route);
      const html=await res.text(),head=html.match(/<head>([\s\S]*?)<\/head>/)?.[1];assert.ok(head,route);
      const pathname=route.startsWith('/blog')?'/blog':route==='/about'?'/about':'/';
      const canonical='https://www.sourcerating.com'+(route==='/blog?page=2'?route:pathname);
      // Next serializes the root URL without its optional trailing slash.
      // Compare absolute URL identities while still requiring real SSR head tags.
      const renderedCanonical=head.match(/rel="canonical" href="([^"]+)"/)?.[1];
      const renderedOgUrl=head.match(/property="og:url" content="([^"]+)"/)?.[1];
      assert.ok(renderedCanonical && renderedOgUrl,route+' missing canonical/OG URL');
      assert.equal(new URL(renderedCanonical).href,new URL(canonical).href,route+' canonical');
      assert.equal(new URL(renderedOgUrl).href,new URL(canonical).href,route+' og:url');
      if(route==='/'){assert.match(html,/class="ins-home"/);assert.match(html,/class="ins-filter"/);assert.match(html,/class="ins-top"/);assert.match(html,/href="\/studio\/en\/v2"/);assert.doesNotMatch(html,/class="v2-logo"/);}
      if(route.includes('q=calib')||route.includes('topic=Markets'))assert.match(head,/<meta name="robots" content="noindex, follow"/);
      if(route==='/about'){assert.match(head,/<title>About James Cheng \| SourceRating<\/title>/);assert.match(head,/name="description" content="Meet James Cheng/);}
      console.log('SSR 200 + canonical/OG/robots verified: '+route);
    }
  });
}
