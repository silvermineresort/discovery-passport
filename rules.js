(function(root){
  'use strict';
  const ids=Object.freeze(root.PassportContent.missions.map(m=>m.id));
  const artIds=Object.freeze(['cat','bird']);
  const validDate=value=>typeof value==='string'&&Number.isFinite(Date.parse(value));
  function clean(input){
    const data=input&&typeof input==='object'?input:{};const scans={},stamps={};
    for(const id of ids){
      if(validDate(data.scans?.[id]))scans[id]=data.scans[id];
      const stamp=data.stamps?.[id];
      if(!stamp||!validDate(stamp.at))continue;
      if(stamp.method==='gps')stamps[id]={at:stamp.at,method:'gps'};
      else if(scans[id]&&stamp.method==='venue-qr'&&Date.parse(stamp.at)>=Date.parse(scans[id]))stamps[id]={at:stamp.at,method:'venue-qr'};
    }
    return {version:3,language:['en','zh-Hant','zh-Hans'].includes(data.language)?data.language:'en',reference:typeof data.reference==='string'&&/^(?:DEMO-)?FP-[A-F0-9]{8}$/.test(data.reference)?data.reference:null,scans,stamps};
  }
  const count=state=>Object.keys(clean(state).stamps).length;
  const hasArt=state=>artIds.some(id=>Boolean(clean(state).stamps[id]));
  const eligible=state=>count(state)>=4&&hasArt(state);
  const champion=state=>count(state)>=9&&hasArt(state);
  function award(state,id,confirmed,at,position,now=Date.now()){
    const next=clean(state);
    if(ids.includes(id)&&confirmed===true&&validDate(at)&&!next.stamps[id]&&root.PassportLocation.evaluate(id,position,now).accepted)next.stamps[id]={at,method:'gps'};
    return next;
  }
  function achievedAt(state){const seen=[];for(const [id,stamp] of Object.entries(clean(state).stamps).sort((a,b)=>Date.parse(a[1].at)-Date.parse(b[1].at))){seen.push(id);if(seen.length>=4&&artIds.some(art=>seen.includes(art)))return stamp.at;}return null;}
  root.PassportRules=Object.freeze({ids,artIds,clean,count,hasArt,eligible,champion,award,achievedAt});
})(globalThis);
