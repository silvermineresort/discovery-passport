/* Front Office issues coins manually after checking the milestone certificate. */
(function(root){
  'use strict';
  function render({state,demo,make,text,certificateSvg}){
    const W=root.PassportRewards,C=root.PassportContent;
    const cards=document.querySelector('#coin-tiers'),status=document.querySelector('#coin-status');
    cards.replaceChildren();
    const highest=W.tier(state);
    status.textContent=highest?text('coinReady').replace('{n}',root.PassportRules.count(state)).replace('{coins}',W.entitlement(state)):text('coinRemaining').replace('{n}',Math.max(0,8-root.PassportRules.count(state)));
    document.querySelector('#coin-demo-note').hidden=!demo&&Boolean(C.rewardPolicy?.confirmed);
    document.querySelector('#coin-policy').textContent=text('coinPolicyHighest');
    for(const tier of W.tiers){
      const ready=W.eligible(state,tier.checkpoints),card=make('article','coin-tier'+(ready?' earned':''));
      card.dataset.coinTier=tier.checkpoints;
      card.append(make('p','coin-tier-count',text('coinCheckpointCount').replace('{n}',tier.checkpoints)),make('strong','coin-tier-value',text(tier.coins===1?'coinAmountOne':'coinAmount').replace('{n}',tier.coins)));
      const button=make('button','button primary',text('coinDownload'));button.type='button';button.disabled=!ready;button.dataset.rewardTier=tier.checkpoints;
      button.addEventListener('click',()=>{
        const svg=certificateSvg(tier.checkpoints);if(!svg)return;
        const url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'})),link=make('a');
        link.href=url;link.download='Silvermine-Fun-Den-'+W.reference(state,tier.checkpoints)+'.svg';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
      });
      card.append(button);cards.append(card);
    }
  }
  root.PassportRewardUI=Object.freeze({render});
})(globalThis);
