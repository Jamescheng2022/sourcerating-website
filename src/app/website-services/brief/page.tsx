import BriefForm from "./BriefForm";
import "../studio.css";
import { generatePageMetadata } from "@/lib/metadata";
export const metadata=generatePageMetadata({title:"Start a Website Project",description:"Tell us about your B2B website requirements.",path:"/website-services/brief",noIndex:true});
export default async function BriefPage({searchParams}:{searchParams:Promise<{style?:string;lang?:string}>}){
 const params=await searchParams;
 return <BriefForm initialStyle={params.style} initialLang={params.lang==="ar"?"ar":params.lang==="zh"?"zh":"en"}/>;
}
