/* AVIA v4 — avaliação assistida, mapas, trilhas e sincronização segura */
(function(){
'use strict';
const KEY='avia_adaptive_learning_v3',CFG='avia_v4_sync_config',L=()=>window.AVIA_LIBRARY||[];
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9,.\- ]/g,' ').replace(/\s+/g,' ').trim();
const toks=s=>norm(s).split(' ').filter(x=>x.length>2&&!['que','para','com','uma','por','dos','das','the','and','this','that','sao','ser','tem','como'].includes(x));
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
let state=load();state.records=state.records||{};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state));return true}catch(e){return false}};
function assess(a,e){
 a=norm(a);e=norm(e);if(!a)return {score:0,matched:[],missing:toks(e),confidence:'alta'};
 const nums=s=>(s.match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')));
 const an=nums(a),en=nums(e);if(en.length&&an.some(n=>en.some(v=>Math.abs(n-v)<1e-8)))return {score:100,matched:['resultado numérico'],missing:[],confidence:'alta'};
 const expected=[...new Set(toks(e))],given=new Set(toks(a)),matched=expected.filter(x=>given.has(x)),score=expected.length?Math.round(matched.length/expected.length*100):0;
 return {score,matched,missing:expected.filter(x=>!given.has(x)),confidence:expected.length>=4?'moderada':'baixa'};
}
function init(){
 if($('#aviaAdaptiveV4')||!L().length)return;
 const subjects=[...new Set(L().map(x=>x.subject))].sort();
 const box=document.createElement('section');box.id='aviaAdaptiveV4';box.className='card';box.style.cssText='margin:20px 0;padding:clamp(16px,3vw,24px);border:1px solid #b9cfe5;border-radius:20px;background:#f8fbff';
 box.innerHTML='<div class="kicker">AVIA • 4ª GERAÇÃO</div><h2>Inteligência pedagógica</h2><p class="micro">Avaliação assistida, mapas de conhecimento, trilhas individuais e sincronização opcional.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button class="btn primary" id="v4Assess">Avaliar resposta</button><button class="btn soft" id="v4Map">Mapa de conhecimento</button><button class="btn soft" id="v4Path">Minha trilha</button><button class="btn soft" id="v4Sync">Sincronização segura</button></div><div id="v4Panel" aria-live="polite" style="padding:14px;border:1px solid #dce6f0;border-radius:14px;background:white"><h3>Aprendizagem orientada por evidências</h3><p>Escolha uma função para começar.</p></div><p id="v4Status" class="micro" role="status" aria-live="polite"></p>';
 (document.querySelector('main')||document.body).appendChild(box);
 const panel=$('#v4Panel'),status=$('#v4Status'),rec=id=>state.records[id]||(state.records[id]={attempts:0,correct:0,streak:0,nextReview:0,lastSeen:0}),master=id=>{const r=state.records[id];return r&&r.attempts?Math.round(r.correct/r.attempts*100):0};
 const sel=(id,arr)=>'<select id="'+id+'" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px">'+arr.map(x=>'<option value="'+esc(x.value)+'">'+esc(x.label)+'</option>').join('')+'</select>';
 function assessment(){
  panel.innerHTML='<h3>Avaliação assistida</h3><label>Disciplina</label>'+sel('v4Sub',[{value:'Todas',label:'Todas'},...subjects.map(x=>({value:x,label:x}))])+'<label>Conteúdo</label><div id="v4Lesson">'+sel('v4Topic',L().map(x=>({value:x.id,label:x.title+' — '+x.subject})) )+'</div><label>Sua resposta</label><textarea id="v4Text" rows="4" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px" placeholder="Explique com suas palavras"></textarea><button class="btn primary" id="v4Run">Corrigir resposta</button><div id="v4Result"></div><p class="micro">A estimativa compara palavras-chave e valores numéricos com a resposta de referência. Não é correção semântica; sinônimos e raciocínios equivalentes podem não ser reconhecidos.</p>';
  const filter=()=>{const a=L().filter(x=>$('#v4Sub').value==='Todas'||x.subject===$('#v4Sub').value);$('#v4Lesson').innerHTML=sel('v4Topic',a.map(x=>({value:x.id,label:x.title})))};
  $('#v4Sub').onchange=filter;
  $('#v4Run').onclick=()=>{const x=L().find(x=>x.id===$('#v4Topic').value),a=$('#v4Text').value;if(!x||!a.trim()){status.textContent='Escolha um conteúdo e escreva sua resposta.';return}
   const g=assess(a,x.answer),r=rec(x.id);r.attempts++;r.lastSeen=Date.now();if(g.score>=70)r.correct++;r.streak=g.score>=70?r.streak+1:0;r.nextReview=Date.now()+(g.score>=70?Math.min(14,Math.pow(2,Math.min(4,r.streak-1))):1)*86400000;save();
   $('#v4Result').innerHTML='<div style="padding:12px;background:#f3f8ff;border-radius:12px"><strong>Correspondência estimada: '+g.score+'%</strong><p>'+esc(g.score>=75?'Boa correspondência conceitual':g.score>=45?'Correspondência parcial':'Revise os conceitos essenciais')+'</p><p><b>Referência:</b> '+esc(x.answer)+'</p><p><b>Termos identificados:</b> '+esc(g.matched.join(', ')||'Nenhum')+'</p><p><b>Termos não identificados:</b> '+esc(g.missing.join(', ')||'Nenhum')+'</p><p class="micro">Confiança '+g.confidence+'. Revise a avaliação antes de usá-la como evidência de aprendizagem.</p><label><input type="checkbox" id="v4Human"> Revisei minha resposta e confirmo que demonstrei compreensão.</label><button class="btn soft" id="v4Confirm">Confirmar revisão humana</button></div>';
   $('#v4Confirm').onclick=()=>{if($('#v4Human').checked){r.correct=Math.min(r.attempts,r.correct+1);save();status.textContent='Revisão humana registrada.'}else status.textContent='Marque a confirmação somente após revisar.'};
   status.textContent='Estimativa registrada localmente.';
  };
 }
 function map(){
  panel.innerHTML='<h3>Mapa de conhecimento</h3>'+sel('v4MapSub',subjects.map(x=>({value:x,label:x})))+'<div id="v4MapNodes" style="margin-top:12px"></div>';
  const draw=()=>{const a=L().filter(x=>x.subject===$('#v4MapSub').value),groups={};a.forEach(x=>{const k=(x.keys||[]).slice(0,3).join(' • ')||x.title;(groups[k]||(groups[k]=[])).push(x)});
   $('#v4MapNodes').innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px">'+Object.entries(groups).slice(0,30).map(([k,v])=>'<div style="border:1px solid #cbdced;border-radius:12px;padding:11px;background:#f8fbff"><b>'+esc(k)+'</b><p class="micro">'+v.map(x=>esc(x.title)).join(' · ')+'</p><small>'+v.length+' tópico(s) • domínio estimado '+Math.round(v.reduce((n,x)=>n+master(x.id),0)/v.length)+'%</small></div>').join('')+'</div><p class="micro">Agrupamento por palavras-chave; não representa pré-requisitos curriculares validados.</p>'};
  $('#v4MapSub').onchange=draw;draw();
 }
 function path(){
  const a=L().map(x=>({x,m:master(x.id),seen:!!(state.records[x.id]&&state.records[x.id].attempts)})).sort((a,b)=>(a.seen?0:1)-(b.seen?0:1)||a.m-b.m);
  panel.innerHTML='<h3>Trilha individual recomendada</h3><p>Prioriza conteúdos não avaliados e aqueles com menor domínio estimado.</p><ol>'+a.slice(0,15).map(o=>'<li style="margin:9px 0"><b>'+esc(o.x.title)+'</b> — '+esc(o.x.subject)+'<div class="micro">'+(o.seen?'Domínio estimado: '+o.m+'%':'Ainda não avaliado')+'</div></li>').join('')+'</ol><p class="micro">A ordem é uma recomendação baseada no histórico local, não uma sequência curricular oficial.</p>';
 }
 function cfg(){try{return JSON.parse(localStorage.getItem(CFG)||'{}')}catch(e){return {}}}
 async function sdk(){if(window.supabase&&window.supabase.createClient)return true;await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=ok;s.onerror=no;document.head.appendChild(s)});return !!(window.supabase&&window.supabase.createClient)}
 function sync(){
  const c=cfg();panel.innerHTML='<h3>Sincronização segura</h3><p>Configure Supabase Auth e execute o arquivo supabase-v4.sql no SQL Editor. Use somente Project URL e chave pública publishable/anon. Nunca use service_role no navegador.</p><label>Project URL</label><input id="v4Url" value="'+esc(c.url||'')+'" placeholder="https://projeto.supabase.co" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px"><label>Chave pública</label><input id="v4Key" value="'+esc(c.key||'')+'" placeholder="sb_publishable_... ou anon key" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px"><button class="btn primary" id="v4Connect" style="margin-top:10px">Conectar e sincronizar</button><a href="https://github.com/onsitelimavirtual/AVIA-ProfessorZao/blob/portfoliolimavirtual/supabase-v4.sql" target="_blank" rel="noopener">Abrir SQL de configuração</a><p class="micro">Requer sessão autenticada no Supabase. RLS limita cada usuário aos próprios dados.</p>';
  $('#v4Connect').onclick=async()=>{const url=$('#v4Url').value.trim().replace(/\/$/,''),key=$('#v4Key').value.trim();if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url)||!key){status.textContent='Informe URL e chave pública válidas.';return}localStorage.setItem(CFG,JSON.stringify({url,key}));
   try{status.textContent='Conectando...';if(!await sdk())throw Error('SDK Supabase indisponível');const c=window.supabase.createClient(url,key),u=await c.auth.getUser();if(u.error)throw u.error;if(!u.data.user)throw Error('Faça login na conta Supabase antes de sincronizar');const result=await c.from('avia_learning_progress').upsert({user_id:u.data.user.id,progress:state,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select('user_id').single();if(result.error)throw result.error;status.textContent='Progresso sincronizado com a conta autenticada.'}catch(e){status.textContent='Falha na sincronização: '+e.message+'. Confira Auth, SQL, URL, chave e políticas RLS.'}
  };
 }
 $('#v4Assess').onclick=assessment;$('#v4Map').onclick=map;$('#v4Path').onclick=path;$('#v4Sync').onclick=sync;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();