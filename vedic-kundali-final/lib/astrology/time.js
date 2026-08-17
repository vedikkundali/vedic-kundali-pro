import {DateTime} from 'luxon';

export function localToUTC({date,time,tz}){
  if(!date||!time||!tz) throw new Error('Birth date, exact time and IANA timezone are required.');
  const cleanTime=String(time).length===5?`${time}:00`:String(time);
  const dt=DateTime.fromISO(`${date}T${cleanTime}`,{zone:tz,setZone:true});
  if(!dt.isValid) throw new Error(`Invalid birth date/time or timezone: ${dt.invalidReason||'unknown error'}`);
  // Daylight-saving transitions can create a local clock time that occurs twice.
  // Do not silently guess which instant the user meant.
  if(typeof dt.getPossibleOffsets==='function' && dt.getPossibleOffsets().length>1){
    throw new Error('This birth time is ambiguous because of a daylight-saving transition. Please confirm the exact local time/offset.');
  }
  return dt.toUTC();
}
export function formatLocalOffset(utc,tz){return utc.setZone(tz).toFormat('ZZ');}
