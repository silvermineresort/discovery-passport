/* Colourful keepsake renderer. All artwork is embedded in the exported SVG. */
(function(root){
  'use strict';
  const xml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const local={
    award:['CERTIFICATE OF DISCOVERY','探索證書','探索证书'],
    memories:['Your discoveries. Your memories.','探索每一刻，留下好回憶。','探索每一刻，留下好回忆。'],
    collected:['OUR COLLECTED EXPERIENCES','我們收集的體驗','我们收集的体验'],
    explored:['{n} experiences discovered together','一起完成 {n} 項探索體驗','一起完成 {n} 项探索体验'],
    torii:['Torii photo spot','鳥居打卡點','鸟居打卡点'],
    panda:['Panda friends','熊貓好朋友','熊猫好朋友'],
    place:['Mui Wo · Lantau Island · Hong Kong','香港 · 大嶼山 · 梅窩','香港 · 大屿山 · 梅窝'],
    trail:['PLAY · NOTICE · DISCOVER','玩樂 · 觀察 · 探索','玩乐 · 观察 · 探索'],
    champion:['DISCOVERY CHAMPION','探索大使','探索大使'],
  };
  function star(x,y,r,fill){const points=Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,d=i%2?r*.45:r;return `${x+Math.cos(a)*d},${y+Math.sin(a)*d}`;}).join(' ');return `<polygon points="${points}" fill="${fill}"/>`;}
  function render({content:C,state,rules:R,demo,text,translate:t,dateLabel,rewardTier=0}){
    const reward=rewardTier?root.PassportRewards.tier(state,rewardTier):null;
    if(rewardTier?!reward:!R.eligible(state))return null;
    const A=root.PassportCertificateAssets;
    if(!A||!A.scene||!A.logo||!A.torii||!A.panda)throw new Error('Certificate artwork is unavailable');
    const lang=C.languages.indexOf(state.language),l=key=>local[key][lang]||local[key][0];
    const complete=C.missions.filter(m=>state.stamps[m.id]),n=complete.length,champion=R.champion(state);
    const columns=n>8?2:1,rows=Math.ceil(n/columns),step=columns===2?Math.min(40,320/rows):Math.min(52,320/Math.max(rows,1));
    const firstY=472,list=[];
    for(let i=0;i<n;i++){
      const col=columns===2?Math.floor(i/rows):0,row=columns===2?i%rows:i;
      const x=col?938:544,y=firstY+row*step,w=col?354:(columns===2?370:738);
      const colors=['#e6f4f1','#fff0d8','#fde9e4','#e8f2fb'];
      const title=t(complete[i].title),font=columns===2?15:18;
      list.push(`<g data-activity="${xml(complete[i].id)}"><rect x="${x}" y="${y-26}" width="${w}" height="34" rx="11" fill="${colors[i%colors.length]}"/><circle cx="${x+19}" cy="${y-9}" r="11" fill="${i%2?'#e78955':'#217b72'}"/><text x="${x+19}" y="${y-5}" font-size="13" text-anchor="middle" fill="white">✓</text><text x="${x+39}" y="${y-4}" class="mission" font-size="${font}" fill="#184e49">${xml(title)}</text></g>`);
    }
    const confetti=Array.from({length:18},(_,i)=>{const x=515+(i*137)%800,y=40+(i*31)%87;return i%3===0?star(x,y,5,['#e5b453','#ed8e77','#70bab7'][i%3]):`<circle cx="${x}" cy="${y}" r="${i%2?3:5}" fill="${['#e5b453','#ed8e77','#70bab7'][i%3]}" opacity=".6"/>`;}).join('');
    const title=text(reward?'coinCertificateTitle':'certificateTitle'),titleSize=lang===0?(reward?28:32):(reward?34:39);
    const achieved=reward?root.PassportRewards.achievedAt(state,reward.checkpoints):R.achievedAt(state);
    const reference=reward?root.PassportRewards.reference(state,reward.checkpoints):state.reference;
    const demoMark=(demo||Boolean(reward&&!C.rewardPolicy.confirmed))?`<rect x="493" y="111" width="832" height="26" rx="13" fill="#fff0dc"/><text x="909" y="129" text-anchor="middle" fill="#a64e2c" font-size="13">${lang===0?'':'DEMO · '}${xml(text('demoLabel'))}</text>`:'';
    const ribbon=reward?text(reward.coins===1?'coinCertificateTierOne':'coinCertificateTier').replace('{checkpoints}',reward.checkpoints).replace('{coins}',reward.coins):champion?l('champion'):l('explored').replace('{n}',n);
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1400" height="1000" viewBox="0 0 1400 1000" role="img" aria-label="${xml(title)}">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#e7f6fd"/><stop offset="1" stop-color="#f1fcf8"/></linearGradient>
  <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0"><stop stop-color="${champion?'#d88f32':'#24877e'}"/><stop offset="1" stop-color="${champion?'#f2c86e':'#5bb7af'}"/></linearGradient>
  <clipPath id="scene"><rect x="57" y="165" width="416" height="548" rx="20"/></clipPath>
  <clipPath id="torii"><rect x="63" y="746" width="194" height="154" rx="12"/></clipPath>
  <clipPath id="panda"><rect x="273" y="746" width="194" height="154" rx="12"/></clipPath>
</defs>
<style>text{font-group:'Segoe UI','Microsoft JhengHei','Microsoft YaHei',sans-serif}.mission{font-weight:600}.tiny{font-size:13px;fill:#386a65}.label{font-weight:700;letter-spacing:2px}</style>
<rect width="1400" height="1000" fill="url(#sky)"/>
<path d="M0 928Q170 875 350 928T700 928T1050 928T1400 928V1000H0Z" fill="#a6dcd7"/>
<path d="M0 963Q210 907 410 963T820 963T1230 963T1640 963V1000H0Z" fill="#6ab8b1"/>
<rect x="21" y="21" width="1358" height="958" rx="25" fill="none" stroke="#23796f" stroke-width="3"/>
<rect x="32" y="32" width="1336" height="936" rx="20" fill="none" stroke="#e4bb61" stroke-width="2"/>
${confetti}
<image x="71" y="51" width="212" height="86" preserveAspectRatio="xMidYMid meet" xlink:href="${A.logo}"/>
<text x="303" y="79" font-size="12" class="label" fill="#367c76">SILVERMINE</text><text x="303" y="101" font-size="12" class="label" fill="#367c76">DISCOVERY</text><text x="303" y="123" font-size="12" class="label" fill="#367c76">PASSPORT</text>
<text x="909" y="86" font-size="18" class="label" text-anchor="middle" fill="#1a6863">${xml(l('award'))}</text>
${demoMark}
<rect x="51" y="159" width="428" height="560" rx="25" fill="white" stroke="#f0c26c" stroke-width="3"/>
<image x="57" y="165" width="416" height="548" preserveAspectRatio="xMidYMid slice" clip-path="url(#scene)" xlink:href="${A.scene}"/>
<rect x="55" y="738" width="420" height="196" rx="17" fill="white" stroke="#d3e8e4"/>
<image x="63" y="746" width="194" height="154" preserveAspectRatio="xMidYMid slice" clip-path="url(#torii)" xlink:href="${A.torii}"/>
<image x="273" y="746" width="194" height="154" preserveAspectRatio="xMidYMid meet" clip-path="url(#panda)" xlink:href="${A.panda}"/>
<text x="160" y="919" font-size="13" font-weight="600" text-anchor="middle" fill="#267a72">${xml(l('torii'))}</text>
<text x="370" y="919" font-size="13" font-weight="600" text-anchor="middle" fill="#267a72">${xml(l('panda'))}</text>
<rect x="500" y="159" width="834" height="775" rx="25" fill="#fffef9" stroke="#c7e3dc" stroke-width="2"/>
<path d="M525 160H1309" stroke="#edbd61" stroke-width="6" stroke-linecap="round"/>
<text x="917" y="210" font-size="13" class="label" text-anchor="middle" fill="#52847a">SILVERMINE BEACH RESORT</text>
<text x="917" y="267" font-size="${titleSize}" font-weight="750" text-anchor="middle" fill="#155d57">${xml(title)}</text>
<text x="917" y="307" font-size="17" text-anchor="middle" fill="#51736a">${xml(text(reward?'coinCertificateBody':'certificateBody'))}</text>
<path d="M541 338H1293V385H541L552 361Z" fill="url(#ribbon)"/>
<text x="917" y="368" font-size="${champion&&lang===0?21:23}" font-weight="750" text-anchor="middle" fill="${champion?'#63421a':'#ffffff'}">${xml(ribbon)}</text>
<text x="544" y="421" font-size="13" class="label" fill="#6a8a7d">${xml(l('collected'))}</text>
${list.join('')}
<line x1="546" y1="802" x2="1288" y2="802" stroke="#d9e7dc"/>
${reward?`<image x="1153" y="803" width="90" height="80" preserveAspectRatio="xMidYMid meet" xlink:href="${A.coin}"/>`:`<circle cx="1198" cy="843" r="31" fill="#f8dd91" stroke="#dfac46" stroke-width="2"/>${star(1198,843,19,'#b37725')}`}
<text x="545" y="837" font-size="19" font-weight="650" fill="#2b7a70">${xml(reward?text('coinCertificateRedeem'):l('memories'))}</text>
<text x="545" y="865" class="tiny">${xml(text('achieved'))}: ${xml(dateLabel(achieved))}</text>
<text x="545" y="889" class="tiny">${xml(text('reference'))}: ${xml(reference)}</text>
<text x="1288" y="888" text-anchor="end" font-size="12" font-weight="650" fill="#a46d25">${n} / ${C.missions.length}</text>
${reward?`<text x="545" y="914" font-size="12" fill="#765b2c">${xml(text(C.rewardPolicy.mode==='cumulative'?'coinCertificateCumulative':'coinCertificateHighest'))}</text>`:''}
<text x="700" y="956" text-anchor="middle" font-size="12" fill="#164f4a">${xml(text(reward?'coinCertificateDisclaimer':'certificateDisclaimer'))}</text>
<text x="700" y="976" text-anchor="middle" font-size="11" fill="#164f4a">Silvermine Beach Resort · ${xml(l('place'))}</text>
</svg>`;
  }
  root.PassportCertificate=Object.freeze({render});
})(globalThis);
