import {NextResponse} from 'next/server';
import {find as findTz} from 'geo-tz';
export const runtime='nodejs';
export async function GET(req){
 try{
  const q=new URL(req.url).searchParams.get('q')?.trim();
  if(!q) return NextResponse.json({error:'Enter a birth place.'},{status:400});
  if(q.length>160) return NextResponse.json({error:'Birth place query is too long.'},{status:400});
  const u=`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=1&accept-language=en&q=${encodeURIComponent(q)}`;
  const r=await fetch(u,{headers:{'User-Agent':'VedicKundaliPro/1.0 (birth-chart tool)'},next:{revalidate:3600}});
  if(!r.ok) throw new Error('Place search service is temporarily unavailable.');
  const a=await r.json();
  const out=a.map(x=>{
    const lat=Number(x.lat),lon=Number(x.lon);let tz='';
    try{tz=findTz(lat,lon)[0]||''}catch{}
    return {display:x.display_name,lat,lon,tz};
  }).filter(x=>x.tz);
  return NextResponse.json({results:out,source:'OpenStreetMap Nominatim'},{headers:{'Cache-Control':'s-maxage=3600, stale-while-revalidate=86400'}});
 }catch(e){return NextResponse.json({error:e.message||'Place search failed'},{status:500});}
}
