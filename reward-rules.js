/* Coin milestones are evaluated from distinct confirmed checkpoint records. */
(function(root){
  'use strict';
  const tiers=Object.freeze([Object.freeze({checkpoints:8,coins:1}),Object.freeze({checkpoints:12,coins:2}),Object.freeze({checkpoints:16,coins:3}),Object.freeze({checkpoints:18,coins:4})]);
  function policy(){return root.PassportContent.rewardPolicy;}
  function eligible(state,threshold){
    const p=policy(),r=root.PassportRules;
    return Boolean(p&&(p.confirmed||p.reviewEnabled)&&tiers.some(t=>t.checkpoints===threshold)&&r.count(state)>=threshold&&(!p.requiresMural||r.hasArt(state)));
  }
  function tier(state,threshold=0){
    if(threshold)return tiers.find(t=>t.checkpoints===threshold&&eligible(state,threshold))||null;
    return [...tiers].reverse().find(t=>eligible(state,t.checkpoints))||null;
  }
  function entitlement(state){
    const p=policy(),highest=tier(state);
    if(!highest)return 0;
    return p.mode==='cumulative'?tiers.filter(t=>eligible(state,t.checkpoints)).reduce((n,t)=>n+t.coins,0):highest.coins;
  }
  function achievedAt(state,threshold){
    if(!eligible(state,threshold))return null;
    const r=root.PassportRules,s=r.clean(state),partial=r.clean({});
    for(const [id,stamp] of Object.entries(s.stamps).sort((a,b)=>Date.parse(a[1].at)-Date.parse(b[1].at))){
      if(s.scans[id])partial.scans[id]=s.scans[id];partial.stamps[id]=stamp;
      if(eligible(partial,threshold))return stamp.at;
    }
    return null;
  }
  function reference(state,threshold){return tier(state,threshold)?root.PassportRules.clean(state).reference+'-C'+threshold:null;}
  root.PassportRewards=Object.freeze({tiers,eligible,tier,entitlement,achievedAt,reference});
})(globalThis);
