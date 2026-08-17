'use client';
const SIGNS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const AB=['Ar','Ta','Ge','Cn','Le','Vi','Li','Sc','Sg','Cp','Aq','Pi'];
const HOUSE_CENTERS=[
  [200,72],[105,43],[48,126],[78,200],[48,274],[105,348],[200,328],[295,348],[352,274],[322,200],[352,126],[295,43]
];
const POLYGONS=[
 '200,100 300,200 200,200 100,200',
 '0,0 200,0 100,100',
 '0,0 100,100 0,200',
 '0,200 100,200 200,200 200,400 0,400',
 '0,400 100,300 200,400',
 '200,400 200,200 300,300 400,400',
 '200,200 300,200 400,200 400,400 300,300',
 '300,300 400,200 400,0 300,100',
 '300,100 400,0 200,0',
 '200,200 300,100 300,300',
 '200,200 300,100 200,0 200,200',
 '100,100 200,0 200,200'
];
export default function Chart({type='north',houses=[],bySign=[],ascSignIndex=0}){
 if(type==='south'){
  const order=[11,0,1,2,10,null,null,3,9,null,null,4,8,7,6,5];
  return <div className="southChart">{order.map((si,i)=>{
    if(si===null)return <div className="southCell center" key={i}><span>Vedic Kundali</span></div>;
    const house=((si-ascSignIndex+12)%12)+1;
    return <div className={`southCell ${si===ascSignIndex?'lagnaCell':''}`} key={i}>
      <div className="signNo">{si+1}</div><div className="signName">{AB[si]} <span>{SIGNS[si]}</span></div>
      <div className="southHouse">H{house}</div><div className="planetText">{(bySign[si]||[]).join(' ')||'—'}</div>
    </div>;
  })}</div>;
 }
 const hs=Array.from({length:12},(_,i)=>({house:i+1,sign:((ascSignIndex+i)%12),planets:houses[i]||[]}));
 return <svg className="northChart" viewBox="0 0 400 400" role="img" aria-label="North Indian Vedic chart">
   <rect x="2" y="2" width="396" height="396" fill="white" stroke="#17233f" strokeWidth="3"/>
   <polygon points="200,2 398,200 200,398 2,200" fill="none" stroke="#17233f" strokeWidth="2"/>
   <line x1="2" y1="2" x2="398" y2="398" stroke="#17233f" strokeWidth="2"/><line x1="398" y1="2" x2="2" y2="398" stroke="#17233f" strokeWidth="2"/>
   <line x1="2" y1="200" x2="200" y2="2" stroke="#17233f" strokeWidth="2"/><line x1="200" y1="2" x2="398" y2="200" stroke="#17233f" strokeWidth="2"/><line x1="398" y1="200" x2="200" y2="398" stroke="#17233f" strokeWidth="2"/><line x1="200" y1="398" x2="2" y2="200" stroke="#17233f" strokeWidth="2"/>
   {hs.map((h,i)=>{const [x,y]=HOUSE_CENTERS[i];return <g key={i}><text x={x} y={y-22} textAnchor="middle" className="chartHouse">H{h.house}</text><text x={x} y={y-6} textAnchor="middle" className="chartSign">{h.sign+1}</text><text x={x} y={y+11} textAnchor="middle" className="chartPlanets">{h.planets.length?h.planets.join(' '):'—'}</text></g>})}
 </svg>;
}
