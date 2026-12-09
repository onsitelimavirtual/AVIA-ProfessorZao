/* AVIA ProfessorZão 6.3 — avaliação assistida, mapas, trilhas e sincronização por usuário.
 * A chave publishable é pública por projeto; a autorização real é garantida por Auth + RLS.
 * Nunca inserir service_role neste arquivo.
 */
(function(){
'use strict';
const VERSION='6.3', PROJECT_URL='https://xacuawtdrdqjoyxmkykg.supabase.co', PUBLIC_KEY='sb_publishable_G_jbQLjCpqVYxSGT4LC7bw_9YBmjZWI';
const KEY='avia_adaptive_learning_v6_3', LEGACY=['avia_adaptive_learning_v3','avia_adaptive_learning_v4'], L=()=>window.AVIA_LIBRARY||[];
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9,.\/\- ]/g,' ').replace(/\s+/g,' ').trim();
const stop=new Set('que para com uma por dos das como isso essa esse este esta sao ser tem das dos nos nas aos pelas pelo pela entre sobre quando onde qual quais muito mais menos pode podem deve devem'.split(' '));
const toks=s=>norm(s).split(' ').filter(x=>x.length>2&&!stop.has(x));
let storageKey=KEY,activeUserId=null;
const load=(key=storageKey)=>{try{let v=localStorage.getItem(key);if(!v&&key===KEY)for(const k of LEGACY){v=localStorage.getItem(k);if(v)break}return JSON.parse(v||'{}')}catch(e){return {}}};
let state=load(KEY);state.records=state.records&&typeof state.records==='object'?state.records:{};
const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));return true}catch(e){return false}};
function setUser(userId){const id=userId||null;if(activeUserId===id)return;suppressSync=true;save();activeUserId=id;window.AVIA_ACCOUNT_ID=id||'guest';storageKey=id?KEY+'_user_'+id:KEY;state=load(storageKey);state.records=state.records&&typeof state.records==='object'?state.records:{};save();if(window.AVIA_PROGRESS_BRIDGE&&window.AVIA_PROGRESS_BRIDGE.setAccount)window.AVIA_PROGRESS_BRIDGE.setAccount(id);suppressSync=false;window.dispatchEvent(new CustomEvent('avia:account-changed',{detail:{userId:id}}));}
let client=null,currentUser=null,syncBusy=false,suppressSync=false,syncTimer=null;
const statusText=t=>{const n=$('#v63Status');if(n)n.textContent=t};
function assess(answer,lesson){
 const expected=[...new Set(toks((lesson.concept||'')+' '+(lesson.steps||'')+' '+(lesson.answer||'')))];
 const given=new Set(toks(answer)),matched=expected.filter(x=>given.has(x)),missing=expected.filter(x=>!given.has(x));
 const nums=s=>(String(s||'').match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')));
 const en=nums(lesson.answer),an=nums(answer);let numeric=1;
 if(en.length){numeric=an.length? (en.every(n=>an.some(v=>Math.abs(n-v)<1e-8))?1:0):0.35}
 const lexical=expected.length?matched.length/expected.length:0;
 const score=Math.round((lexical*.8+numeric*.2)*100);
 return {score,matched,missing,numeric,confidence:expected.length>=12?'moderada':'baixa'};
}
function mergeRecords(a,b){
 const out={...(b||{})};
 Object.keys(a||{}).forEach(id=>{
  const x=a[id]||{},y=(b||{})[id]||{};
  out[id]={...y,...x,attempts:Math.max(+x.attempts||0,+y.attempts||0),correct:Math.max(+x.correct||0,+y.correct||0),streak:Math.max(+x.streak||0,+y.streak||0),lastSeen:Math.max(+x.lastSeen||0,+y.lastSeen||0),nextReview:Math.min(x.nextReview||Infinity,y.nextReview||Infinity)};
  if(!Number.isFinite(out[id].nextReview))out[id].nextReview=0;
 });
 return out;
}
function init(){
 if($('#aviaAdaptiveV63')||!L().length)return;
 const subjects=[...new Set(L().map(x=>x.subject))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const box=document.createElement('section');box.id='aviaAdaptiveV63';box.className='card';box.style.cssText='margin:20px 0;padding:clamp(16px,3vw,24px);border:1px solid #b9cfe5;border-radius:20px;background:#f8fbff';
 box.innerHTML='<div class="kicker">AVIA • 6.3 • INTELIGÊNCIA PEDAGÓGICA</div><h2>Biblioteca inteligente e trilha adaptativa</h2><p class="micro">Biblioteca estruturada, avaliação assistida com revisão humana, mapas de conhecimento e sincronização individual protegida por autenticação e RLS.</p><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button class="btn primary" id="v63Assess">Avaliar resposta</button><button class="btn soft" id="v63Map">Mapa de conhecimento</button><button class="btn soft" id="v63Path">Minha trilha</button><button class="btn soft" id="v63Account">Conta e sincronização</button></div><div id="v63Panel" aria-live="polite" style="padding:14px;border:1px solid #dce6f0;border-radius:14px;background:white"><h3>Aprendizagem orientada por evidências</h3><p>Escolha uma função para começar.</p></div><p id="v63Status" class="micro" role="status" aria-live="polite"></p>';
 const host=document.querySelector('main')||document.body;host.insertBefore(box,host.firstChild);
 const panel=$('#v63Panel'),status=$('#v63Status');
 const rec=id=>state.records[id]||(state.records[id]={attempts:0,correct:0,streak:0,nextReview:0,lastSeen:0});
 const mastery=id=>{const r=state.records[id];return r&&r.attempts?Math.round(r.correct/r.attempts*100):0};
 const sel=(id,arr)=>'<select id="'+id+'" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px">'+arr.map(x=>'<option value="'+esc(x.value)+'">'+esc(x.label)+'</option>').join('')+'</select>';
 function assessment(){
  panel.innerHTML='<h3>Avaliação assistida de respostas</h3><label>Disciplina</label>'+sel('v63Sub',[{value:'Todas',label:'Todas'},...subjects.map(x=>({value:x,label:x}))])+'<label>Conteúdo</label><div id="v63Lesson">'+sel('v63Topic',L().map(x=>({value:x.id,label:x.title+' — '+x.subject})))+'</div><label>Sua resposta</label><textarea id="v63Text" rows="4" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px" placeholder="Explique com suas palavras"></textarea><button class="btn primary" id="v63Run">Analisar resposta</button><div id="v63Result"></div><p class="micro">A análise identifica correspondências textuais e numéricas; não compreende integralmente sinônimos, contexto ou raciocínios alternativos. Não substitui avaliação docente. O domínio só é atualizado após revisão humana.</p>';
  const filter=()=>{const a=L().filter(x=>$('#v63Sub').value==='Todas'||x.subject===$('#v63Sub').value);$('#v63Lesson').innerHTML=sel('v63Topic',a.map(x=>({value:x.id,label:x.title})))};$('#v63Sub').onchange=filter;
  $('#v63Run').onclick=()=>{const x=L().find(x=>x.id===$('#v63Topic').value),answer=$('#v63Text').value;if(!x||!answer.trim()){status.textContent='Escolha um conteúdo e escreva sua resposta.';return}
   const g=assess(answer,x),r=rec(x.id);r.attempts++;r.lastSeen=Date.now();save();
   $('#v63Result').innerHTML='<div style="padding:12px;background:#f3f8ff;border-radius:12px"><strong>Correspondência indicativa: '+g.score+'%</strong><p>'+esc(g.score>=75?'Há boa correspondência com os elementos de referência.':g.score>=45?'A resposta apresenta correspondência parcial; revise os pontos ausentes.':'A resposta precisa de revisão dos conceitos essenciais.')+'</p><p><b>Elementos identificados:</b> '+esc(g.matched.slice(0,18).join(', ')||'Poucos elementos')+'</p><p><b>Pontos a conferir:</b> '+esc(g.missing.slice(0,18).join(', ')||'Compare a explicação completa')+'</p><p><b>Resposta de referência:</b> '+esc(x.answer)+'</p><p class="micro">Confiança '+g.confidence+'. A estimativa não determina nota ou aprovação.</p><label><input type="checkbox" id="v63Human"> Revisei a resposta e confirmo que demonstrei compreensão.</label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" id="v63Confirm">Confirmar compreensão</button><button class="btn soft" id="v63Review">Preciso revisar</button></div></div>';
   $('#v63Confirm').onclick=()=>{if(!$('#v63Human').checked){status.textContent='Marque a confirmação somente após revisar a resposta.';return}r.correct++;r.streak++;r.nextReview=Date.now()+Math.min(14,Math.pow(2,Math.min(4,r.streak-1)))*86400000;save();schedule();status.textContent='Revisão humana registrada e próxima revisão agendada.'};
   $('#v63Review').onclick=()=>{r.streak=0;r.nextReview=Date.now()+86400000;save();schedule();status.textContent='Conteúdo marcado para reforço em aproximadamente um dia.'};
   status.textContent='Análise indicativa registrada; falta a revisão humana.';
  };
 }
 function map(){
  panel.innerHTML='<h3>Mapa de conhecimento</h3>'+sel('v63MapSub',subjects.map(x=>({value:x,label:x})))+'<div id="v63MapNodes" style="margin-top:12px"></div>';
  const draw=()=>{const a=L().filter(x=>x.subject===$('#v63MapSub').value),groups={};a.forEach(x=>{const k=(x.keys||[]).slice(0,3).join(' • ')||x.title;(groups[k]||(groups[k]=[])).push(x)});
   $('#v63MapNodes').innerHTML='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:9px">'+Object.entries(groups).slice(0,40).map(([k,v])=>'<div style="border:1px solid #cbdced;border-radius:12px;padding:11px;background:#f8fbff"><b>'+esc(k)+'</b><p class="micro">'+v.map(x=>esc(x.title)).join(' · ')+'</p><small>'+v.length+' tópico(s) • domínio estimado '+Math.round(v.reduce((n,x)=>n+mastery(x.id),0)/v.length)+'%</small></div>').join('')+'</div><p class="micro">Agrupamento por palavras-chave; não representa pré-requisitos curriculares validados.</p>'};
  $('#v63MapSub').onchange=draw;draw();
 }
 function path(){
  const now=Date.now(),a=L().map(x=>({x,m:mastery(x.id),r:state.records[x.id]})).sort((a,b)=>{const ad=a.r&&a.r.nextReview&&a.r.nextReview<=now?0:1,bd=b.r&&b.r.nextReview&&b.r.nextReview<=now?0:1;return ad-bd||(a.m-b.m)});
  panel.innerHTML='<h3>Trilha individual recomendada</h3><p>Prioriza revisões vencidas, conteúdos ainda não avaliados e pontos com menor domínio registrado.</p><ol>'+a.slice(0,20).map(o=>'<li style="margin:9px 0"><b>'+esc(o.x.title)+'</b> — '+esc(o.x.subject)+'<div class="micro">'+(o.r&&o.r.attempts?'Domínio estimado: '+o.m+'%':'Ainda não avaliado')+(o.r&&o.r.nextReview&&o.r.nextReview<=now?' • revisão pendente':'')+'</div></li>').join('')+'</ol><p class="micro">A ordem é uma recomendação baseada no histórico individual, não uma sequência curricular oficial.</p>';
 }
 async function sdk(){
  if(window.supabase&&window.supabase.createClient)return true;
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=ok;s.onerror=()=>no(new Error('Não foi possível carregar a biblioteca Supabase.'));document.head.appendChild(s)});
  return !!(window.supabase&&window.supabase.createClient);
 }
 function localPayload(){return {schemaVersion:3,app:'AVIA ProfessorZão',version:VERSION,adaptiveRecords:state.records,appProgress:window.AVIA_PROGRESS_BRIDGE?window.AVIA_PROGRESS_BRIDGE.export():{},updatedAt:new Date().toISOString()}}
 function applyRemote(p){
  if(!p||typeof p!=='object')return;
  suppressSync=true;
  state.records=mergeRecords(state.records,p.adaptiveRecords||p.records||{});save();
  if(p.appProgress&&window.AVIA_PROGRESS_BRIDGE)window.AVIA_PROGRESS_BRIDGE.import(p.appProgress);
  suppressSync=false;
 }
 async function syncNow(){
  if(!client||!currentUser){statusText('Entre na sua conta para sincronizar.');return}
  if(syncBusy)return;syncBusy=true;
  try{if(activeUserId!==currentUser.id)setUser(currentUser.id);
   const remote=await client.from('avia_learning_progress').select('progress,updated_at').eq('user_id',currentUser.id).maybeSingle();if(remote.error)throw remote.error;
   if(remote.data&&remote.data.progress)applyRemote(remote.data.progress);
   const payload=localPayload();
   const up=await client.from('avia_learning_progress').upsert({user_id:currentUser.id,progress:payload,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(up.error)throw up.error;
   statusText('Sincronização concluída para '+currentUser.email+'. Progresso local e remoto combinados.');
  }catch(e){statusText('Falha na sincronização: '+(e.message||'erro desconhecido')+'. Verifique Auth, SQL e políticas RLS.')}
  finally{syncBusy=false}
 }
 function schedule(){if(suppressSync||!currentUser||!client)return;clearTimeout(syncTimer);syncTimer=setTimeout(syncNow,1800)}
 window.AVIA_SYNC={schedule,syncNow};
 async function connect(){
  panel.innerHTML='<h3>Conta e sincronização — Lima Redator</h3><p class="micro">Use sua conta AVIA. O progresso é isolado por conta no navegador e no Supabase (RLS). Dados sem login permanecem separados; não são transferidos automaticamente entre contas. A chave pública do projeto fica no código; nenhuma chave administrativa é usada.</p><label>E-mail</label><input id="v63Email" type="email" autocomplete="username" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px"><label>Senha</label><input id="v63Password" type="password" autocomplete="current-password" style="width:100%;padding:10px;border:1px solid #ccd6e2;border-radius:9px"><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn primary" id="v63Login">Entrar</button><button class="btn soft" id="v63Signup">Criar conta</button><button class="btn soft" id="v63Google" type="button" disabled aria-disabled="true">Entrar com Google</button><button class="btn soft" id="v63SyncNow">Sincronizar agora</button><button class="btn soft" id="v63Logout">Sair</button></div><p id="v63AccountState" class="micro">Verificando sessão...</p><p class="micro">Se a confirmação de e-mail estiver ativada no Supabase, confirme o endereço antes do primeiro acesso. O Google depende de o provedor OAuth estar habilitado e da URL de retorno estar autorizada no Supabase.</p>';
  try{
   statusText('Conectando ao Supabase Lima Redator...');
   if(!await sdk())throw new Error('SDK Supabase indisponível');
   if(!client){client=window.AVIA_SUPABASE_CLIENT||window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});window.AVIA_SUPABASE_CLIENT=client}
   const s=await client.auth.getSession();if(s.error)throw s.error;
   currentUser=s.data.session&&s.data.session.user||null;if(currentUser)setUser(currentUser.id);else setUser(null);
   $('#v63AccountState').textContent=currentUser?'Sessão ativa: '+currentUser.email:'Nenhuma sessão ativa.';
   $('#v63Login').onclick=async()=>{try{const r=await client.auth.signInWithPassword({email:$('#v63Email').value.trim(),password:$('#v63Password').value});if(r.error)throw r.error;currentUser=r.data.user;setUser(currentUser.id);$('#v63AccountState').textContent='Sessão ativa: '+currentUser.email;await syncNow()}catch(e){statusText('Falha no login: '+e.message)}};
   $('#v63Signup').onclick=async()=>{try{const r=await client.auth.signUp({email:$('#v63Email').value.trim(),password:$('#v63Password').value});if(r.error)throw r.error;if(r.data.session){currentUser=r.data.user;setUser(currentUser.id);$('#v63AccountState').textContent='Conta criada e sessão iniciada.';await syncNow()}else statusText('Cadastro iniciado. Verifique o e-mail para confirmar a conta.')}catch(e){statusText('Falha no cadastro: '+e.message)}};
   $('#v63Google').onclick=async()=>{const btn=$('#v63Google');btn.disabled=true;try{const r=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:'https://onsitelimavirtual.github.io/AVIA-ProfessorZao/'}});if(r.error)throw r.error}catch(e){statusText('Login Google não concluído: '+e.message);btn.disabled=false}};$('#v63Google').disabled=false;$('#v63Google').setAttribute('aria-disabled','false');
   $('#v63SyncNow').onclick=syncNow;
   $('#v63Logout').onclick=async()=>{const r=await client.auth.signOut();if(r.error){statusText('Falha ao sair: '+r.error.message);return}currentUser=null;setUser(null);$('#v63AccountState').textContent='Sessão encerrada.';statusText('Você saiu da conta.')};
   client.auth.onAuthStateChange((event,session)=>{currentUser=session&&session.user||null;setUser(currentUser&&currentUser.id||null);if(currentUser){$('#v63AccountState').textContent='Sessão ativa: '+currentUser.email;if(event==='SIGNED_IN')setTimeout(syncNow,0)}else if($('#v63AccountState'))$('#v63AccountState').textContent='Nenhuma sessão ativa.'});
   if(currentUser)await syncNow();else statusText('Supabase conectado. Entre ou crie sua conta para sincronizar.');
  }catch(e){statusText('Não foi possível iniciar a conexão: '+e.message)}
 }
 $('#v63Assess').onclick=assessment;$('#v63Map').onclick=map;$('#v63Path').onclick=path;$('#v63Account').onclick=connect;
 connect(); // Exibe conta/sincronização automaticamente no topo do ambiente.
 const stat=document.createElement('p');stat.className='micro';stat.textContent='Biblioteca carregada: '+L().length+' conteúdos em '+subjects.length+' disciplinas.';box.insertBefore(stat,status);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();