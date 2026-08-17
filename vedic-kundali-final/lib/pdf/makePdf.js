import PDFDocument from 'pdfkit';
import path from 'path';
import fs from 'fs';
import {SIGNS,SIGN_HI,SIGN_GU} from '../astrology/constants';

const T={
 en:{title:'VEDIC KUNDALI',sub:'Professional Vedic Birth Chart & Dasha Report',birth:'Birth Details',summary:'Core Summary',planet:'Planetary Positions',d1:'D1 Rashi Chart',d9:'D9 Navamsa',dasha:'Vimshottari Dasha',yoga:'Key Chart Patterns',interpret:'Section-by-section Interpretation',asc:'Ascendant',moon:'Moon Sign',nak:'Nakshatra',pada:'Pada',tz:'IANA Timezone',offset:'UTC Offset',coords:'Coordinates',ayan:'Lahiri Ayanamsa',mc:'MC',house:'House',sign:'Sign',degree:'Degree',rx:'Rx',dignity:'Dignity',guidance:'Guidance',disc:'Traditional Jyotish guidance only. It is not a scientifically validated or deterministic prediction.'},
 hi:{title:'वैदिक कुंडली',sub:'प्रोफेशनल वैदिक जन्म कुंडली एवं दशा रिपोर्ट',birth:'जन्म विवरण',summary:'मुख्य विवरण',planet:'ग्रह स्थिति',d1:'D1 राशि कुंडली',d9:'D9 नवांश',dasha:'विंशोत्तरी दशा',yoga:'मुख्य ज्योतिषीय संकेत',interpret:'विभागवार विश्लेषण',asc:'लग्न',moon:'चंद्र राशि',nak:'नक्षत्र',pada:'पाद',tz:'आईएएनए समय क्षेत्र',offset:'UTC ऑफसेट',coords:'निर्देशांक',ayan:'लाहिरी अयनांश',mc:'मध्य आकाश',house:'भाव',sign:'राशि',degree:'अंश',rx:'वक्री',dignity:'स्थिति',guidance:'मार्गदर्शन',disc:'यह पारंपरिक वैदिक ज्योतिषीय मार्गदर्शन है; इसे वैज्ञानिक या निश्चित भविष्यवाणी न माना जाए।'},
 gu:{title:'વૈદિક કુંડળી',sub:'પ્રોફેશનલ વૈદિક જન્મ કુંડળી અને દશા રિપોર્ટ',birth:'જન્મ વિગતો',summary:'મુખ્ય વિગતો',planet:'ગ્રહ સ્થિતિ',d1:'D1 રાશિ કુંડળી',d9:'D9 નવાંશ',dasha:'વિંશોત્તરી દશા',yoga:'મુખ્ય જ્યોતિષીય સંકેતો',interpret:'વિભાગવાર વિશ્લેષણ',asc:'લગ્ન',moon:'ચંદ્ર રાશિ',nak:'નક્ષત્ર',pada:'પાદ',tz:'IANA ટાઇમઝોન',offset:'UTC ઓફસેટ',coords:'કોઓર્ડિનેટ્સ',ayan:'લાહિરી અયનાંશ',mc:'MC',house:'ભાવ',sign:'રાશિ',degree:'અંશ',rx:'વક્રી',dignity:'સ્થિતિ',guidance:'માર્ગદર્શન',disc:'આ પરંપરાગત વૈદિક જ્યોતિષીય માર્ગદર્શન છે; તેને વૈજ્ઞાનિક અથવા નિશ્ચિત આગાહી તરીકે ન માનવી.'}
};
const fontPath=lang=>lang==='gu'?path.join(process.cwd(),'public/fonts/Gujarati.ttf'):lang==='hi'?path.join(process.cwd(),'public/fonts/Devanagari.ttf'):null;
function font(doc,lang){const p=fontPath(lang);if(p&&fs.existsSync(p))doc.font(p);else doc.font('Helvetica');}
function color(doc,c){doc.fillColor(c);}
function section(doc,text,lang){font(doc,lang);doc.fontSize(15).fillColor('#14213d').text(text);doc.moveDown(.35);}
function line(doc,y){doc.moveTo(42,y).lineTo(553,y).strokeColor('#ddd6c8').lineWidth(.6).stroke();}
function txt(doc,text,x,y,w,lang,size=9,opts={}){font(doc,lang);doc.fontSize(size).fillColor('#222').text(String(text??''),x,y,{width:w,...opts});}
function signName(i,lang){return lang==='hi'?SIGN_HI[i]:lang==='gu'?SIGN_GU[i]:SIGNS[i];}
function northChart(doc,c,x,y,size,lang,houseData){
 const s=size, ox=x,oy=y, cx=x+s/2,cy=y+s/2;
 doc.save();doc.strokeColor('#18233d').lineWidth(1.3);doc.rect(x,y,s,s).stroke();
 doc.moveTo(cx,y).lineTo(x+s,cy).lineTo(cx,y+s).lineTo(x,cy).closePath().stroke();
 doc.moveTo(x,y).lineTo(x+s,y+s).stroke();doc.moveTo(x+s,y).lineTo(x,y+s).stroke();
 const centers=[[.5,.18],[.25,.25],[.12,.5],[.25,.75],[.5,.82],[.75,.75],[.88,.5],[.75,.25],[.66,.5],[.5,.5],[.34,.5],[.5,.34]];
 houseData.forEach((h,i)=>{const px=x+centers[i][0]*s,py=y+centers[i][1]*s;txt(doc,`H${i+1}`,px-25,py-22,50,lang,6,{align:'center'});txt(doc,String(h.signIndex+1),px-25,py-9,50,lang,8,{align:'center'});txt(doc,(h.planets||[]).join(' ')||'—',px-45,py+4,90,lang,9,{align:'center'});});
 doc.restore();
}
function southChart(doc,c,x,y,size,lang,bySign,ascSignIndex){
 const s=size,w=s/4,order=[11,0,1,2,10,null,null,3,9,null,null,4,8,7,6,5];
 doc.save();doc.strokeColor('#18233d').lineWidth(.8);
 order.forEach((si,i)=>{const col=i%4,row=Math.floor(i/4),px=x+col*w,py=y+row*w;doc.rect(px,py,w,w).stroke();if(si===null){txt(doc,'',px,py,w,lang,7);return;} const house=((si-ascSignIndex+12)%12)+1; if(si===ascSignIndex){doc.fillColor('#fbf3dc').rect(px+1,py+1,w-2,w-2).fill();doc.strokeColor('#18233d').rect(px,py,w,w).stroke();}txt(doc,String(si+1),px+4,py+4,w-8,lang,6,{align:'center'});txt(doc,signName(si,lang),px+4,py+15,w-8,lang,7,{align:'center'});txt(doc,`H${house}${si===ascSignIndex?' • Asc':''}`,px+4,py+31,w-8,lang,6,{align:'center'});txt(doc,(bySign[si]||[]).join(' ')||'—',px+4,py+48,w-8,lang,9,{align:'center'});});
 doc.restore();
}
function tableHeader(doc,cols,y,lang){let x=42;font(doc,lang);doc.fontSize(7).fillColor('#14213d');for(const [label,w] of cols){doc.text(label,x,y,{width:w});x+=w;}line(doc,y+12);return y+17;}
export function makePdf(c,lang='en'){
 const L=T[lang]||T.en;
 return new Promise(resolve=>{
  const doc=new PDFDocument({size:'A4',margin:42,bufferPages:true,info:{Title:`${c.name||'Kundali'} - Vedic Kundali`,Author:'Vedic Kundali Pro'}});const chunks=[];
  doc.on('data',d=>chunks.push(d));doc.on('end',()=>resolve(Buffer.concat(chunks)));
  // Cover / birth details
  font(doc,lang);doc.fontSize(26).fillColor('#14213d').text(L.title,{align:'center'});doc.moveDown(.2);doc.fontSize(11).fillColor('#8a6a2c').text(L.sub,{align:'center'});doc.moveDown(1.1);
  doc.roundedRect(42,120,510,92,10).fillColor('#f7f1e2').fill();font(doc,lang);doc.fontSize(20).fillColor('#14213d').text(c.name||'Birth Chart',{align:'center'});doc.fontSize(9).fillColor('#5d6472').text(`${c.date} • ${c.time} • ${c.tz}`,{align:'center'});
  doc.moveDown(2);section(doc,L.birth,lang);
  const rows=[[L.asc,`${c.ascendant.sign} ${c.ascendant.degreeInSign.toFixed(2)}°`],[L.moon,`${c.rashi}`],[L.nak,`${c.nakshatra} • ${L.pada} ${c.nakshatraPada}`],[L.coords,`${c.lat.toFixed(6)}, ${c.lon.toFixed(6)}`],[L.tz,`${c.tz} • ${c.localOffset}`],[L.ayan,`${c.ayanamsa.toFixed(4)}°`],[L.mc,`${c.mc.sign} ${c.mc.longitude.toFixed(2)}°`]];
  let yy=doc.y;for(const [a,b] of rows){txt(doc,a,42,yy,150,lang,9);txt(doc,b,190,yy,350,lang,9);yy+=22;}line(doc,yy+2);yy+=18;section(doc,L.summary,lang);
  const summary=[`${L.asc}: ${c.ascendant.sign}`,`${L.moon}: ${c.rashi}`,`${L.nak}: ${c.nakshatra} / ${c.nakshatraPada}`,`D9 Lagna: ${c.ascendant.navamsaSign}`];
  summary.forEach((s,i)=>{txt(doc,s,42+(i%2)*255,yy+Math.floor(i/2)*24,245,lang,9);});
  doc.addPage();
  // D1
  section(doc,`${L.d1} • ${c.chartStyle==='south'?'South Indian':'North Indian'}`,lang);
  const d1House=Array.from({length:12},(_,i)=>({signIndex:c.houseSigns[i],planets:c.d1[i]||[]}));
  if(c.chartStyle==='south')southChart(doc,c,72,95,440,lang,c.d1BySign,c.ascendant.signIndex);else northChart(doc,c,75,85,420,lang,d1House);
  txt(doc,`Lagna: ${c.ascendant.sign} • House system: Whole Sign • Node: ${c.nodeType==='true'?'True Node':'Mean Node'}`,42,545,510,lang,8,{align:'center'});
  doc.addPage();
  section(doc,L.d9,lang);
  if(c.chartStyle==='south')southChart(doc,c,72,85,440,lang,c.d9,c.ascendant.navamsaSignIndex);else {const d9House=Array.from({length:12},(_,i)=>({signIndex:(c.ascendant.navamsaSignIndex+i)%12,planets:c.d9ByHouse[i]||[]}));northChart(doc,c,75,75,420,lang,d9House);}
  txt(doc,`D9 Lagna: ${c.ascendant.navamsaSign} • Navamsa positions calculated from the same Lahiri sidereal longitudes`,42,535,510,lang,8,{align:'center'});
  doc.moveDown(2);section(doc,L.planet,lang);
  let y=doc.y;const cols=[[L.planet,90],[L.sign,100],[L.degree,55],[L.nak,105],[L.house,40],[L.dignity,70]];y=tableHeader(doc,cols,y,lang);
  for(const p of c.planets){if(y>770){doc.addPage();y=55;y=tableHeader(doc,cols,y,lang);}let x=42;const vals=[`${p.abbr} ${p.name}`,p.sign,`${p.degreeInSign.toFixed(2)}°`,`${p.nakshatra} / ${p.nakshatraPada}`,String(p.house),`${p.dignity}${p.retrograde?' • Rx':''}`];vals.forEach((v,i)=>{txt(doc,v,x,y,cols[i][1],lang,7);x+=cols[i][1];});y+=19;}
  doc.addPage();
  section(doc,L.dasha,lang);
  if(c.currentMahadasha){font(doc,lang);doc.fontSize(10).fillColor('#14213d').text(`Current Mahadasha: ${c.currentMahadasha.lord} • Current Antardasha: ${c.currentAntardasha?.lord||'—'}`);doc.moveDown(.6);}
  y=doc.y;const dcols=[['Lord',70],['Start',100],['End',100],['Years',60],['Balance',80]];y=tableHeader(doc,dcols,y,lang);
  for(const d of c.dasha){let x=42;[d.lord,d.start.slice(0,10),d.end.slice(0,10),d.years.toFixed(2),d.isBalance?'Birth balance':''].forEach((v,i)=>{txt(doc,v,x,y,dcols[i][1],lang,8);x+=dcols[i][1];});y+=19;if(y>760){doc.addPage();y=55;y=tableHeader(doc,dcols,y,lang);}}
  y+=10;section(doc,L.yoga,lang);for(const z of c.yogas){font(doc,lang);doc.fontSize(9).fillColor('#14213d').text(z.name);txt(doc,z.reason,55,doc.y+2,498,lang,8);doc.moveDown(.65);}
  if(!c.yogas.length)txt(doc,'No basic yoga flags were triggered by the included rule set.',42,doc.y,510,lang,8);
  doc.addPage();section(doc,L.interpret,lang);
  for(const s of (c.interpretation?.sections||[])){font(doc,lang);doc.fontSize(12).fillColor('#14213d').text(s.title);doc.moveDown(.2);txt(doc,s.text,42,doc.y,510,lang,9,{lineGap:3});doc.moveDown(.8);if(doc.y>720)doc.addPage();}
  doc.moveDown(1);font(doc,lang);doc.fontSize(7).fillColor('#6b7280').text(c.interpretation?.disclaimer||L.disc,{width:510});
  doc.end();
 });
}
