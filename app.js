(function(){
  'use strict';
  const C=globalThis.PassportContent,R=globalThis.PassportRules;
  const params=new URLSearchParams(location.search);
  const local=location.protocol==='file:'||['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const demo=local&&params.get('demo')==='1';
  const KEY=demo?'silvermine-resort-family-passport-v2-demo':'silvermine-resort-family-passport-v2';
  const $=selector=>document.querySelector(selector);
  let storageError=null,cached=false,saved={},currentId=null,filter='all',planFilter='all',linkError=false,requestToken=0,busy=false;
  if(demo&&params.get('fresh')==='1'){try{localStorage.removeItem(KEY);}catch{storageError='storageWarning';}}
  try{saved=JSON.parse(localStorage.getItem(KEY)||'{}');}catch(error){storageError=error instanceof SyntaxError?'damagedStorage':'storageWarning';}
  let state=R.clean(saved);
  function newReference(){const bytes=new Uint8Array(4);crypto.getRandomValues(bytes);return(demo?'DEMO-':'')+'FP-'+Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();}
  if(!state.reference||state.reference.startsWith('DEMO-')!==demo)state.reference=newReference();
  const t=value=>value[C.languages.indexOf(state.language)]||value[0];
  const text=key=>t(C.text[key]);
  function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{storageError='storageWarning';return false;}}
  function make(tag,className,label){const element=document.createElement(tag);if(className)element.className=className;if(label!==undefined)element.textContent=label;return element;}
  function dateLabel(at){return new Intl.DateTimeFormat(state.language,{timeZone:'Asia/Hong_Kong',year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(at));}
  const planLabel={'free':'tagFree','self-guided':'tagSelfGuided','booking':'tagBooking','fee-applies':'tagFee'};
  function badges(mission){
    const row=make('div','activity-badges');
    for(const tag of mission.planTags||[])row.append(make('span','activity-badge badge-'+tag,text(planLabel[tag])));
    if(mission.optional)row.append(make('span','activity-badge badge-optional',text('tagOptional')));
    return row;
  }
  function external(href,label,className='activity-link'){
    const link=make('a',className,label);link.href=href;link.target='_blank';link.rel='noopener noreferrer';return link;
  }
  function renderConnection(){$('#connection').textContent=text(!navigator.onLine?'offline':cached?'offlineReady':'online');}
  function render(){
    document.documentElement.lang=state.language;
    document.querySelectorAll('[data-i18n]').forEach(element=>{element.textContent=text(element.dataset.i18n);});
    document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===state.language)));
    document.querySelectorAll('[data-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.filter===filter)));
    document.querySelectorAll('.close-button').forEach(button=>button.setAttribute('aria-label',text('close')));
    document.querySelectorAll('[data-plan-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.planFilter===planFilter)));
    const n=R.count(state);$('#progress-copy').textContent=text('progress').replace('{n}',n);
    $('#progress-fill').style.width=`${n/C.missions.length*100}%`;$('.progress-track').setAttribute('aria-valuenow',n);
    $('#mode-description').textContent=text('modeDescription');$('#stamp-strip').replaceChildren();$('#mission-grid').replaceChildren();
    for(const [index,mission] of C.missions.entries()){
      const complete=Boolean(state.stamps[mission.id]);
      const stamp=make('span','mini-stamp'+(complete?' collected':''),mission.symbol);stamp.setAttribute('aria-label',`${t(mission.title)}: ${text(complete?'stamp':'pending')}`);$('#stamp-strip').append(stamp);
      if((filter!=='all'&&mission.type!==filter)||(planFilter!=='all'&&!(mission.planTags||[]).includes(planFilter)))continue;
      const card=make('article','mission-card'+(complete?' completed':''));card.dataset.mission=mission.id;
      if(mission.image){const image=make('img','activity-photo');image.src=mission.image;image.alt=t(mission.title);image.loading='lazy';image.style.objectPosition=mission.imagePosition||'center';image.style.objectFit=mission.imageFit||'cover';card.append(image);if(mission.imageIllustration)card.append(make('p','image-credit',text('illustration')));}
      const top=make('div','card-top');top.append(make('span','mission-symbol '+mission.color,mission.symbol),make('span','card-number',String(index+1).padStart(2,'0')));
      if(complete)top.append(make('span','collected-label','✓ '+text('stamp')));
      const button=make('button','card-button',text(complete?'reviewMission':'openMission'));button.type='button';button.dataset.open=mission.id;button.addEventListener('click',()=>openMission(mission.id));
      card.append(top,make('p','card-place',t(mission.place)),make('h3','',t(mission.title)),badges(mission));
      if(mission.hint)card.append(make('p','mission-hint',text('hintLabel')+': '+t(mission.hint)));
      if(mission.participationNote)card.append(make('p','participation-note',t(mission.participationNote)));
      if(mission.advice){const note=make('aside','activity-advice');note.append(make('strong','',t(mission.advice.title)),make('p','',t(mission.advice.text)),external(mission.advice.href,t(mission.advice.label)));card.append(note);}
      card.append(make('p','card-teaser',t(mission.teaser)));
      if(mission.followOn){const next=make('aside','activity-follow-on');next.append(make('p','',t(mission.followOn.teaser)),external(mission.followOn.href,t(mission.followOn.label)));card.append(next);}
      card.append(button);$('#mission-grid').append(card);
    }
    $('#filter-empty').hidden=$('#mission-grid').childElementCount>0;
    $('#certificate-button').disabled=!R.eligible(state);
    $('#reward-status').textContent=R.champion(state)?text('champion'):R.eligible(state)?text('ready'):n>=4?text('needMural'):text('remaining').replace('{n}',4-n);
    const notice=storageError||(location.protocol==='file:'?'fileMode':null);$('#storage-notice').hidden=!notice;if(notice)$('#storage-notice').textContent=text(notice);
    $('#checkpoint-notice').hidden=!linkError;if(linkError)$('#checkpoint-notice').textContent=text('invalidCheckpoint');
    $('#demo-panel').hidden=!demo;
    globalThis.PassportRewardUI.render({state,demo,make,text,certificateSvg});
    renderConnection();
  }
  function openMission(id){
    const mission=C.missions.find(item=>item.id===id);if(!mission)return;requestToken++;busy=false;currentId=id;
    $('#dialog-title').textContent=t(mission.title);$('#dialog-tag').textContent=t(mission.place);$('#dialog-symbol').textContent=mission.symbol;
    $('#dialog-fact').textContent=t(mission.fact);$('#dialog-task').textContent=t(mission.task);
    $('#dialog-badges').replaceChildren(badges(mission));
    $('#dialog-location-info').textContent=t(mission.locationNote)+' '+text('locationInfo').replace('{r}',mission.gps.radiusM);
    $('#dialog-map').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(mission.gps.lat+','+mission.gps.lon);
    $('#dialog-hint').hidden=!mission.hint;$('#dialog-hint').textContent=mission.hint?text('hintLabel')+': '+t(mission.hint):'';
    $('#dialog-participation').hidden=!mission.participationNote;$('#dialog-participation').textContent=mission.participationNote?t(mission.participationNote):'';
    $('#dialog-advice').hidden=!mission.advice;$('#dialog-advice').replaceChildren();
    if(mission.advice)$('#dialog-advice').append(make('h3','',t(mission.advice.title)),make('p','',t(mission.advice.text)),external(mission.advice.href,t(mission.advice.label)));
    $('#dialog-follow-on').hidden=!mission.followOn;$('#dialog-follow-on').replaceChildren();
    if(mission.followOn)$('#dialog-follow-on').append(make('h3','',t(mission.followOn.title)),make('p','',t(mission.followOn.body)),external(mission.followOn.href,t(mission.followOn.label)));

    $('#dialog-photo').hidden=!mission.image;
    $('#dialog-photo').style.maxHeight=mission.detailImageMaxHeight||'260px';
    if(mission.image){$('#dialog-photo').src=mission.detailImage||mission.image;$('#dialog-photo').alt=t(mission.title);$('#dialog-photo').style.objectPosition=mission.detailImagePosition||mission.imagePosition||'center';$('#dialog-photo').style.objectFit=mission.detailImageFit||mission.imageFit||'cover';}
    $('#dialog-photo-note').hidden=!mission.imageIllustration;$('#dialog-photo-note').textContent=mission.imageIllustration?text('illustration'):'';
    const prompts=mission.conversation||[];$('#group-chat').hidden=prompts.length===0;$('#group-chat-prompts').replaceChildren(...prompts.map(prompt=>make('li','',t(prompt))));
    $('#equipment-note').hidden=!mission.equipment;$('#equipment-copy').textContent=mission.equipment?t(mission.equipment):'';
    const complete=Boolean(state.stamps[id]);
    $('#activity-confirm').checked=false;$('#checkin-feedback').textContent='';$('#checkin-form').hidden=complete;
    $('#checkin-form button').disabled=false;$('#checkin-form button').textContent=text('collect');
    $('#gps-guidance').hidden=complete;$('#gps-status').textContent='';
    $('#already-complete').hidden=!complete;$('#already-complete').textContent=text('completed');
    $('#fact-source').hidden=!mission.source;$('#fact-source').href=mission.source||'#';
    $('#mission-dialog').showModal();
  }
  function simulatePosition(id,success,failure){
    const m=C.missions.find(x=>x.id===id),scenario=$('#demo-scenario').value;
    setTimeout(()=>{
      if(scenario==='denied'||scenario==='timeout'){failure({code:scenario==='denied'?1:3});return;}
      success({coords:{latitude:m.gps.lat+(scenario==='far'?.01:0),longitude:m.gps.lon,accuracy:scenario==='poor'?250:10},timestamp:Date.now()});
    },30);
  }
  $('#checkin-form').addEventListener('submit',event=>{
    event.preventDefault();if(busy||!R.ids.includes(currentId)||state.stamps[currentId])return;
    if(!$('#activity-confirm').checked){$('#checkin-feedback').textContent=text('confirmFirst');return;}
    if(!demo&&(!window.isSecureContext||location.protocol==='file:')){$('#gps-status').textContent=text('gpsInsecure');return;}
    if(!demo&&!navigator.geolocation){$('#gps-status').textContent=text('gpsUnsupported');return;}
    const id=currentId,token=++requestToken,reference=state.reference,button=$('#checkin-form button');
    busy=true;button.disabled=true;button.textContent=text('gpsChecking');$('#checkin-feedback').textContent='';$('#gps-status').textContent=text('gpsChecking');
    const active=()=>requestToken===token&&currentId===id&&reference===state.reference&&$('#mission-dialog').open;
    function failure(key,values={}){
      if(!active())return;busy=false;button.disabled=false;button.textContent=text('collect');
      let label=text(key);for(const [k,v] of Object.entries(values))label=label.replace('{'+k+'}',v);$('#gps-status').textContent=label;
    }
    function success(position){
      if(!active())return;
      const result=globalThis.PassportLocation.evaluate(id,position);
      if(!result.accepted){
        if(result.reason==='accuracy')failure('gpsAccuracy',{m:Math.ceil(result.accuracy)});
        else if(result.reason==='outside')failure('gpsOutside',{m:Math.ceil(result.distance),r:result.radiusM});
        else failure('gpsInvalid');
        return;
      }
      const next=R.award(state,id,true,new Date().toISOString(),position);
      if(!next.stamps[id]){failure('gpsInvalid');return;}
      state=next;save();busy=false;requestToken++;$('#mission-dialog').close();render();$(`[data-open="${id}"]`)?.focus({preventScroll:true});
    }
    const rejected=error=>failure(error?.code===1?'gpsDenied':error?.code===3?'gpsTimeout':'gpsUnavailable');
    try{
      if(demo)simulatePosition(id,success,rejected);
      else navigator.geolocation.getCurrentPosition(success,rejected,{enableHighAccuracy:true,maximumAge:0,timeout:C.locationPolicy.timeoutMs});
    }catch{failure('gpsUnavailable');}
  });
  document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{requestToken++;busy=false;if($('#mission-dialog').open)$('#mission-dialog').close();state.language=button.dataset.lang;save();render();}));
  document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;render();}));
  document.querySelectorAll('[data-plan-filter]').forEach(button=>button.addEventListener('click',()=>{planFilter=button.dataset.planFilter;render();}));
  $('#close-dialog').addEventListener('click',()=>$('#mission-dialog').close());$('#mission-dialog').addEventListener('close',()=>{if(!$('#mission-dialog').open){requestToken++;busy=false;}});$('#mission-dialog').addEventListener('cancel',()=>{requestToken++;busy=false;});$('#close-passport').addEventListener('click',()=>$('#passport-dialog').close());
  function renderPassport(){
    const detail=$('#passport-detail');detail.replaceChildren();detail.append(make('p','passport-meta',`${text('reference')}: ${state.reference}`));
    const at=R.achievedAt(state);if(at)detail.append(make('p','passport-meta',`${text('achieved')}: ${dateLabel(at)}`));
    if(demo)detail.append(make('p','demo-certificate-label',text('demoLabel')));
    for(const mission of C.missions){const stamp=state.stamps[mission.id];const row=make('div','passport-row');row.append(make('span','',`${stamp?'✓':'○'} ${t(mission.title)}`),make('span','',stamp?dateLabel(stamp.at)+(stamp.method==='venue-qr'?' · '+text('legacyStamp'):''):text('pending')));detail.append(row);}
  }
  $('#passport-button').addEventListener('click',()=>{renderPassport();$('#passport-dialog').showModal();});$('#print-passport').addEventListener('click',()=>window.print());
  function certificateSvg(rewardTier=0){
    if(rewardTier?!globalThis.PassportRewards.eligible(state,rewardTier):!R.eligible(state))return null;
    return globalThis.PassportCertificate.render({content:C,state,rules:R,demo,text,translate:t,dateLabel,rewardTier});
  }
  $('#certificate-button').addEventListener('click',()=>{const svg=certificateSvg();if(!svg)return;const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));const link=make('a');link.href=url;link.download=`Silvermine-Discovery-Explorer-${state.reference}.svg`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);});
  function reset(ask=true){if(ask&&!window.confirm(text('resetConfirm')))return;requestToken++;busy=false;if($('#mission-dialog').open)$('#mission-dialog').close();state=R.clean({language:state.language,reference:newReference()});linkError=false;save();render();}
  $('#reset-button').addEventListener('click',()=>reset());
  window.addEventListener('online',renderConnection);window.addEventListener('offline',renderConnection);
  window.addEventListener('storage',event=>{if(event.key!==KEY)return;try{state=R.clean(JSON.parse(event.newValue||'{}'));if(!state.reference)state.reference=newReference();render();}catch{storageError='damagedStorage';render();}});
  save();render();
  if(params.has('checkpoint')){const id=params.get('checkpoint');if(R.ids.includes(id))openMission(id);else{linkError=true;render();}}
  try{const url=new URL(location.href);url.searchParams.delete('checkpoint');url.searchParams.delete('fresh');window.history.replaceState(null,'',url.href);}catch{}
  if('serviceWorker'in navigator&&location.protocol!=='file:'){
    navigator.serviceWorker.register('sw.js').then(async registration=>{
      const name='silvermine-discovery-v16-'+encodeURIComponent(registration.scope);
      if(await caches.has(name)){const cache=await caches.open(name);cached=Boolean(await cache.match(new URL('index.html',registration.scope)));renderConnection();}
      const worker=registration.installing||registration.waiting;if(worker)worker.addEventListener('statechange',()=>{if(worker.state==='activated'){cached=true;renderConnection();}});
    }).catch(()=>{});
  }
  globalThis.DiscoveryPassport=Object.freeze({snapshot:()=>R.clean(state),certificateSvg,demoMode:demo});
  globalThis.FamilyPassport=globalThis.DiscoveryPassport; // Compatibility for earlier local reviews.
})();
