import Link from "next/link";
import { notFound } from "next/navigation";
import { industryDemos } from "@/data/industry-website-demos";
export const metadata = { title: "Industrial website design demonstration", robots: {index:false, follow:true} };
export function generateStaticParams() { return industryDemos.map(d=>({style:d.slug})); }
export default async function DemoPage({params}:{params:Promise<{style:string}>}) {
  const {style}=await params;
  const d=industryDemos.find(item=>item.slug===style);
  if(!d) notFound();
  return <div className="bg-white">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3 text-sm"><Link href="/website-services#templates" className="font-semibold text-[#23684f]">← All design styles</Link><span className="text-gray-600">Illustrative demo · fictional company · no client claims</span></div>
    <div style={{background:d.color}} className="text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6"><p className="text-lg font-bold tracking-wider">{d.brand}</p><nav className="flex flex-wrap gap-5 text-sm"><a href="#capabilities">Capabilities</a><a href="#enquiry">Contact</a></nav></div>
      <div className={d.slug==="construction"?"relative mx-auto max-w-6xl px-5 pb-8":"mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 md:grid-cols-2"}>
        <div className={d.slug==="construction"?"absolute bottom-14 left-9 z-10 max-w-[85%] bg-[#202a2e]/90 p-5 md:bottom-20 md:left-14 md:max-w-xl md:p-9":"py-8"}><p style={{color:d.accent}} className="text-sm font-semibold uppercase tracking-wider">{d.name}</p><h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">{d.headline}</h1><p className="mt-4 max-w-lg text-base leading-7 text-gray-100">{d.intro}</p><a href="#capabilities" style={{background:d.accent,color:d.color}} className="mt-6 inline-block rounded px-5 py-3 font-semibold">Explore capabilities</a></div>
        <img src={d.image} alt="Illustrative industrial scene" className={d.slug==="construction"?"h-[510px] w-full object-cover":"h-[340px] w-full rounded-sm object-cover md:h-[460px]"} />
      </div>
    </div>
    <section id="capabilities" className="mx-auto max-w-6xl px-5 py-14"><p className="text-sm font-semibold uppercase tracking-wider text-gray-500">Designed for technical buyers</p><h2 className="mt-3 text-3xl font-bold" style={{color:d.color}}>Make your capabilities easy to evaluate.</h2><div className={d.slug==="manufacturing"?"mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4":"mt-7 grid gap-4 sm:grid-cols-2"}>{d.sections.map((section,i)=><article key={section} className="border border-gray-200 p-6"><span style={{color:d.color}} className="text-sm font-semibold">0{i+1}</span><h3 className="mt-3 text-xl font-bold">{section}</h3><p className="mt-3 leading-7 text-gray-600">{d.details[i]}</p></article>)}</div></section>
    <section id="enquiry" style={{background:d.color}} className="px-5 py-12 text-white"><div className="mx-auto max-w-6xl"><h2 className="text-3xl font-bold">Build a website like this for your business.</h2><p className="mt-3 max-w-2xl leading-7">Suitable for {d.audience.toLowerCase()}. This demonstration shows the information architecture; final content and imagery are supplied and approved by your company.</p><Link href="/website-services#plans" style={{background:d.accent,color:d.color}} className="mt-6 inline-block rounded px-5 py-3 font-semibold">Explore website packages</Link></div></section>
  </div>;
}