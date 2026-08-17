export const runtime = 'nodejs';
import {NextResponse} from 'next/server';
import {calculateChart} from '../../../lib/astrology/calculator';
import {interpretChart} from '../../../lib/ai/interpret';

export const runtime='nodejs';
export const dynamic='force-dynamic';

const allowedLangs=new Set(['en','hi','gu']);
const allowedStyles=new Set(['north','south']);
const allowedNodes=new Set(['mean','true']);

export async function POST(req){
 try{
  const b=await req.json();
  if(!b || typeof b!=='object') throw new Error('Invalid request body.');
  for(const k of ['name','date','time','lat','lon','tz']){
   if(typeof b[k]!=='string' && typeof b[k]!=='number') throw new Error(`Missing ${k}`);
   if(String(b[k]).trim()==='') throw new Error(`Missing ${k}`);
  }
  const name=String(b.name).trim().slice(0,120);
  if(!name) throw new Error('Name is required.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(String(b.date))) throw new Error('Invalid birth date.');
  if(!/^\d{2}:\d{2}(?::\d{2})?$/.test(String(b.time))) throw new Error('Invalid birth time.');
  const lang=allowedLangs.has(b.lang)?b.lang:'en';
  const chartStyle=allowedStyles.has(b.style)?b.style:'north';
  const nodeType=allowedNodes.has(b.nodeType)?b.nodeType:'mean';
  const chart=calculateChart({...b,name,chartStyle,nodeType});
  const interpretation=interpretChart(chart,lang);
  return NextResponse.json({chart,interpretation},{headers:{'Cache-Control':'no-store'}});
 }catch(e){
  return NextResponse.json({error:e?.message||'Calculation failed'},{status:400});
 }
}
