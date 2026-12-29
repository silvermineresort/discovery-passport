/* Location is evaluated in memory for a user-requested check-in, never persisted. */
(function(root){
  'use strict';
  function distanceMeters(a,b,c,d){
    const rad=n=>n*Math.PI/180,dl=rad(c-a),dn=rad(d-b);
    const h=Math.sin(dl/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(dn/2)**2;
    return 6371000*2*Math.atan2(Math.sqrt(Math.min(1,h)),Math.sqrt(Math.max(0,1-h)));
  }
  function evaluate(id,position,now=Date.now()){
    const C=root.PassportContent,p=C.locationPolicy,m=C.missions.find(v=>v.id===id);
    if(!m?.gps||!p||!Number.isFinite(m.gps.radiusM)||m.gps.radiusM<=0)return {accepted:false,reason:'missing'};
    const radiusM=m.gps.radiusM;
    const c=position?.coords,stamp=position?.timestamp;
    if(!c||!Number.isFinite(c.latitude)||Math.abs(c.latitude)>90||!Number.isFinite(c.longitude)||Math.abs(c.longitude)>180||!Number.isFinite(c.accuracy)||c.accuracy<0||!Number.isFinite(stamp))return {accepted:false,reason:'invalid'};
    if(now-stamp>p.maxAgeMs||stamp-now>5000)return {accepted:false,reason:'stale'};
    if(c.accuracy>p.maxAccuracyM)return {accepted:false,reason:'accuracy',accuracy:c.accuracy};
    const distance=distanceMeters(c.latitude,c.longitude,m.gps.lat,m.gps.lon);
    if(distance>radiusM+0.000001)return {accepted:false,reason:'outside',distance,radiusM};
    return {accepted:true,reason:'accepted',distance,accuracy:c.accuracy,radiusM};
  }
  root.PassportLocation=Object.freeze({distanceMeters,evaluate});
})(globalThis);
