import {
  julianDay, calculatePosition, calculateHouses, Planet, LunarPoint,
  HouseSystem, CalculationFlag, SiderealMode, setSiderealMode, getAyanamsaExUt
} from '@swisseph/node';
import {DateTime} from 'luxon';
import {
  SIGNS, SIGN_LORDS, NAKSHATRAS, NAK_LORDS, DASHA_YEARS, DASHA_ORDER,
  NAVAMSA_START, EXALTATION, DEBILITATION, OWN_SIGNS, PLANET_LABELS
} from './constants';
import {localToUTC,formatLocalOffset} from './time';

const FLAGS=CalculationFlag.SwissEphemeris|CalculationFlag.Speed|CalculationFlag.Sidereal;
const norm=x=>((x%360)+360)%360;
const signIndex=lon=>Math.floor(norm(lon)/30);
const nakIndex=lon=>Math.min(26,Math.floor(norm(lon)/(360/27)));
const padaOf=lon=>{const span=360/27;const ni=nakIndex(lon);return Math.min(4,Math.floor((norm(lon)-ni*span)/(span/4))+1);};
const houseFromAsc=(sign,asc)=>((sign-asc+12)%12)+1;
const addYears=(dt,years)=>dt.plus({days:years*365.2425});
const round=(n,d=6)=>Number(Number(n).toFixed(d));

function navamsaSign(lon){
  const si=signIndex(lon);
  const part=Math.min(8,Math.floor((norm(lon)%30)/(30/9)));
  return (NAVAMSA_START[si]+part)%12;
}

function dignity(name,si){
  if(name==='Rahu'||name==='Ketu') return 'Node';
  if(EXALTATION[name]===si) return 'Exalted';
  if(DEBILITATION[name]===si) return 'Debilitated';
  if((OWN_SIGNS[name]||[]).includes(si)) return 'Own sign';
  return 'Neutral';
}

function makePlanet(name,body,jd){
  const p=calculatePosition(jd,body,FLAGS);
  const lon=norm(p.longitude), si=signIndex(lon), ni=nakIndex(lon), d9=navamsaSign(lon);
  return {
    name,abbr:PLANET_LABELS[name],longitude:round(lon),degreeInSign:round(lon-si*30),
    sign:SIGNS[si],signIndex:si,nakshatra:NAKSHATRAS[ni],nakshatraPada:padaOf(lon),
    retrograde:name==='Sun'||name==='Moon'?false:p.longitudeSpeed<0,
    longitudeSpeed:round(p.longitudeSpeed),latitude:round(p.latitude),distance:round(p.distance,8),
    dignity:dignity(name,si),navamsaSignIndex:d9,navamsaSign:SIGNS[d9],house:null
  };
}

function dashaSchedule(birthUTC,moonLon){
  const span=360/27, ni=nakIndex(moonLon), lord=NAK_LORDS[ni];
  const elapsed=Math.max(0,Math.min(1,(norm(moonLon)-ni*span)/span));
  const firstBalance=DASHA_YEARS[lord]*(1-elapsed);
  let start=birthUTC, idx=DASHA_ORDER.indexOf(lord), out=[];
  for(let i=0;i<18;i++){
    const l=DASHA_ORDER[(idx+i)%9], years=i===0?firstBalance:DASHA_YEARS[l];
    const end=addYears(start,years);
    out.push({lord:l,start:start.toISO(),end:end.toISO(),years:round(years,4),isBalance:i===0});
    start=end;
  }
  return out;
}

function antardashas(ma){
  const start=Date.parse(ma.start), end=Date.parse(ma.end), total=end-start, idx=DASHA_ORDER.indexOf(ma.lord);
  let cursor=start;
  return DASHA_ORDER.map((_,i)=>{
    const lord=DASHA_ORDER[(idx+i)%9], dur=total*(DASHA_YEARS[lord]/120), next=cursor+dur;
    const x={lord,start:new Date(cursor).toISOString(),end:new Date(next).toISOString(),years:(dur/86400000/365.2425)};
    cursor=next; return x;
  });
}
function currentPeriods(dasha,now=new Date()){
  const t=now.getTime();
  const ma=dasha.find(d=>Date.parse(d.start)<=t&&t<Date.parse(d.end))||null;
  const ad=ma?antardashas(ma).find(d=>Date.parse(d.start)<=t&&t<Date.parse(d.end))||null:null;
  return {ma,ad,antardashas:ma?antardashas(ma):[]};
}

function grahaDrishti(planet){
  const base=[7];
  if(planet==='Mars') base.push(4,8);
  if(planet==='Jupiter') base.push(5,9);
  if(planet==='Saturn') base.push(3,10);
  return base;
}
function computeAspects(planets){
  const out=[];
  for(const p of planets){
    for(const distance of grahaDrishti(p.name)){
      const targetHouse=((p.house-1+distance-1)%12)+1;
      const targets=planets.filter(x=>x.house===targetHouse&&x.name!==p.name);
      for(const q of targets) out.push({from:p.name,to:q.name,aspectHouse:distance,targetHouse});
    }
  }
  return out;
}
function detectYogas(ps){
  const by=n=>ps.find(p=>p.name===n), yogas=[];
  const sun=by('Sun'),mer=by('Mercury'),moon=by('Moon'),jup=by('Jupiter'),ven=by('Venus'),mars=by('Mars'),sat=by('Saturn');
  if(sun.signIndex===mer.signIndex) yogas.push({name:'Budha-Aditya Yoga',reason:'Sun and Mercury occupy the same sign.',strength:'context-dependent'});
  if(moon&&jup&&[1,4,7,10].includes(houseFromAsc(jup.signIndex,moon.signIndex))) yogas.push({name:'Gaja-Kesari Yoga',reason:'Jupiter is in a kendra from the Moon.',strength:'context-dependent'});
  if(mars&&mars.house===10) yogas.push({name:'Mars in the 10th House',reason:'Mars occupies an angular career house; traditional readings associate this with initiative and action.',strength:'placement'});
  if(jup&&[1,5,9].includes(jup.house)) yogas.push({name:'Jupiter in a Trikona',reason:'Jupiter occupies a trinal house (1/5/9).',strength:'placement'});
  if(ven&&[1,4,7,10].includes(ven.house)) yogas.push({name:'Venus in a Kendra',reason:'Venus occupies an angular house (1/4/7/10).',strength:'placement'});
  if(sat&&sat.house===7) yogas.push({name:'Saturn in the 7th House',reason:'Saturn occupies the 7th house; relationship interpretation depends on the full chart.',strength:'placement'});
  return yogas;
}

function houseLordTable(ascSign,planets){
  const lordByName=n=>planets.find(p=>p.name===n);
  return Array.from({length:12},(_,i)=>{
    const sign=(ascSign+i)%12, lord=SIGN_LORDS[sign], lp=lordByName(lord);
    return {house:i+1,sign:SIGNS[sign],signIndex:sign,lord,lordHouse:lp?.house??null,lordSign:lp?.sign??null};
  });
}

export function calculateChart({name,date,time,lat,lon,tz,chartStyle='north',nodeType='mean'}){
  if(!tz) throw new Error('Select the exact birthplace result so the IANA timezone is known.');
  if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(String(date))) throw new Error('Birth date must use YYYY-MM-DD.');
  if(!/^\\d{2}:\\d{2}(?::\\d{2})?$/.test(String(time))) throw new Error('Birth time must use HH:MM or HH:MM:SS.');
  const nlat=Number(lat), nlon=Number(lon);
  if(!Number.isFinite(nlat)||!Number.isFinite(nlon)||nlat<-90||nlat>90||nlon<-180||nlon>180) throw new Error('Invalid birthplace coordinates.');
  setSiderealMode(SiderealMode.Lahiri);
  const utc=localToUTC({date,time,tz});
  const jd=julianDay(utc.year,utc.month,utc.day,utc.hour+utc.minute/60+utc.second/3600);
  const ayan=getAyanamsaExUt(jd,CalculationFlag.SwissEphemeris);
  const houses=calculateHouses(jd,nlat,nlon,HouseSystem.WholeSign);
  const asc=norm(houses.ascendant-ayan), ascSign=signIndex(asc);
  const mc=norm(houses.mc-ayan);
  const nodeBody=nodeType==='true'?LunarPoint.TrueNode:LunarPoint.MeanNode;
  const ps=[
    makePlanet('Sun',Planet.Sun,jd),makePlanet('Moon',Planet.Moon,jd),makePlanet('Mars',Planet.Mars,jd),
    makePlanet('Mercury',Planet.Mercury,jd),makePlanet('Jupiter',Planet.Jupiter,jd),makePlanet('Venus',Planet.Venus,jd),
    makePlanet('Saturn',Planet.Saturn,jd),makePlanet('Rahu',nodeBody,jd)
  ];
  const rahu=ps.find(p=>p.name==='Rahu'), ketuLon=norm(rahu.longitude+180), ksi=signIndex(ketuLon);
  ps.push({name:'Ketu',abbr:'Ke',longitude:round(ketuLon),degreeInSign:round(ketuLon-ksi*30),sign:SIGNS[ksi],signIndex:ksi,
    nakshatra:NAKSHATRAS[nakIndex(ketuLon)],nakshatraPada:padaOf(ketuLon),retrograde:rahu.retrograde,longitudeSpeed:round(-rahu.longitudeSpeed),
    latitude:round(-rahu.latitude),distance:rahu.distance,dignity:'Node',navamsaSignIndex:navamsaSign(ketuLon),navamsaSign:SIGNS[navamsaSign(ketuLon)],house:null});
  for(const p of ps)p.house=houseFromAsc(p.signIndex,ascSign);
  const ascD9=navamsaSign(asc), moon=ps.find(p=>p.name==='Moon');
  const dasha=dashaSchedule(utc,moon.longitude), current=currentPeriods(dasha);
  const d1ByHouse=Array.from({length:12},()=>[]), d1BySign=Array.from({length:12},()=>[]), d9BySign=Array.from({length:12},()=>[]);
  const d9ByHouse=Array.from({length:12},()=>[]);
  for(const p of ps){d1ByHouse[p.house-1].push(p.abbr);d1BySign[p.signIndex].push(p.abbr);d9BySign[p.navamsaSignIndex].push(p.abbr);d9ByHouse[houseFromAsc(p.navamsaSignIndex,ascD9)-1].push(p.abbr);}
  const houseSigns=Array.from({length:12},(_,i)=>(ascSign+i)%12);
  const houseLordInfo=houseLordTable(ascSign,ps);
  const aspects=computeAspects(ps);
  return {
    version:'V3',engine:'Swiss Ephemeris • Lahiri (Chitrapaksha) • Whole Sign',name,date,time,tz,lat:nlat,lon:nlon,
    utc:utc.toISO(),localOffset:formatLocalOffset(utc,tz),julianDay:round(jd,8),ayanamsa:round(ayan,6),
    ascendant:{longitude:round(asc),degreeInSign:round(asc-ascSign*30),sign:SIGNS[ascSign],signIndex:ascSign,navamsaSign:SIGNS[ascD9],navamsaSignIndex:ascD9},
    mc:{longitude:round(mc),sign:SIGNS[signIndex(mc)],signIndex:signIndex(mc)},
    rashi:moon.sign,rashiSignIndex:moon.signIndex,nakshatra:moon.nakshatra,nakshatraPada:moon.nakshatraPada,
    planets:ps,d1:d1ByHouse,d1BySign,d9:d9BySign,d9ByHouse,houseSigns,houseLordInfo,dasha,currentMahadasha:current.ma,currentAntardasha:current.ad,currentAntardashas:current.antardashas,
    yogas:detectYogas(ps),aspects,chartStyle,nodeType
  };
}
