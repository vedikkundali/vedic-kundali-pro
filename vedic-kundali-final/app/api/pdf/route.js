import {NextResponse} from 'next/server';
import {makePdf} from '../../../lib/pdf/makePdf';
export const runtime='nodejs';
export async function POST(req){
 try{
  const c=await req.json();
  if(!c?.name||!Array.isArray(c?.planets)) throw new Error('Chart data is incomplete. Generate the Kundali first.');
  const pdf=await makePdf(c,c.lang||'en');
  const safe=(c.name||'kundali').replace(/[^a-z0-9]+/gi,'-').replace(/^-|-$/g,'').toLowerCase()||'kundali';
  return new NextResponse(pdf,{status:200,headers:{'Content-Type':'application/pdf','Content-Disposition':`attachment; filename="${safe}-vedic-kundali.pdf"`,'Content-Length':String(pdf.length),'Cache-Control':'no-store'}});
 }catch(e){return NextResponse.json({error:e?.message||'PDF generation failed'},{status:500});}
}
