/* AVIA ProfessorZão — aceite contratual versionado v1.0
 * Exige autenticação; registra somente versão, usuário, instante e declarações necessárias.
 * Não coleta IP, user-agent, geolocalização ou conteúdo de respostas.
 */
(function(){
 'use strict';
 const TERMS_VERSION='1.0';
 const PRIVACY_VERSION='1.0';
 const PROJECT_URL='https://xacuawtdrdqjoyxmkykg.supabase.co';
 const PUBLIC_KEY='sb_publishable_G_jbQLjCpqVYxSGT4LC7bw_9YBmjZWI';
 const TABLE='avia_legal_acceptances';
 let client=null, user=null, accepted=false, busy=false;
 const $=s=>document.querySelector(s);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function ensureStyle(){
  if($('#aviaContractStyle'))return;
  const s=document.createElement('style');s.id='aviaContractStyle';
  s.textContent='#aviaContractGate{position:fixed;inset:0;z-index:999999;background:rgba(5,18,35,.82);display:grid;place-items:center;padding:14px;overflow:auto}#aviaContractGate[hidden]{display:none}#aviaContractCard{width:min(760px,100%);max-height:min(92vh,900px);overflow:auto;background:#fff;color:#172b42;border-radius:18px;padding:clamp(18px,4vw,30px);box-shadow:0 24px 80px #0007;font:15px/1.55 system-ui,sans-serif}#aviaContractCard h2{margin:0 0 8px;font-size:1.45rem}#aviaContractCard p{color:#40536a}#aviaContractCard .avia-doclinks{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}#aviaContractCard a{color:#0759ad;font-weight:700}#aviaContractCard label{display:flex;gap:10px;align-items:flex-start;margin:13px 0;padding:11px;background:#f2f6fa;border-radius:10px}#aviaContractCard input{width:20px;height:20px;flex:0 0 auto;margin-top:2px}#aviaContractCard button{min-height:46px;padding:10px 18px;border:0;border-radius:10px;background:#123e68;color:white;font-weight:750}#aviaContractCard button:disabled{opacity:.45}#aviaContractStatus{min-height:24px;color:#9b2c2c;font-size:.92rem}#aviaContractCard .avia-contract-note{font-size:.86rem;background:#fff8e8;border:1px solid #f0d9a8;padding:10px;border-radius:10px}';
  document.head.appendChild(s);
 }
 function mount(){
  if($('#aviaContractGate'))return;
  ensureStyle();
  const gate=document.createElement('div');gate.id='aviaContractGate';gate.hidden=true;gate.setAttribute('role','dialog');gate.setAttribute('aria-modal','true');gate.setAttribute('aria-labelledby','aviaContractTitle');
  gate.innerHTML='<section id="aviaContractCard"><div style="font-weight:800;color:#27618e;letter-spacing:.06em;font-size:.78rem">LIMA VIRTUAL • AVIA PROFESSORZÃO 7.0</div><h2 id="aviaContractTitle">Contrato de uso e ciência de privacidade</h2><p>Antes de utilizar a plataforma, leia os documentos completos. O aceite será associado à sua conta autenticada e registrado com as versões e a data/hora do servidor.</p><div class="avia-doclinks" style="display:block"><div style="padding:12px;background:#eef5fc;border-radius:12px;margin-bottom:10px"><strong>Resumo dos pontos principais</strong><ul style="margin:8px 0 0;padding-left:20px"><li>O AVIA oferece conteúdos, atividades, trilhas e apoio pedagógico; seus indicadores são auxiliares e exigem revisão humana.</li><li>Conta e progresso podem ser tratados para autenticação, funcionamento, segurança e sincronização, conforme os recursos habilitados.</li><li>Parte dos dados fica no navegador; com login e sincronização, registros podem ser enviados ao Supabase.</li><li>O usuário deve proteger suas credenciais e respeitar direitos, privacidade e propriedade intelectual.</li><li>Dados de crianças exigem proteção reforçada e observância do melhor interesse; a declaração de responsável não substitui consentimentos específicos exigidos por lei.</li><li>O titular pode solicitar acesso, correção e outros direitos pelo canal onsite.limavirtual@gmail.com.</li><li>Preço, prazo, suporte, cancelamento e reembolso devem constar da oferta/checkout; direitos legais do consumidor são preservados.</li></ul><p style="margin:8px 0 0;font-size:.85rem">Este resumo facilita a leitura, mas não substitui os documentos integrais abaixo.</p></div><details style="border:1px solid #d6e0eb;border-radius:10px;padding:10px;margin:8px 0"><summary style="cursor:pointer;font-weight:750">Ler Termos de Uso completos — v'+TERMS_VERSION+'</summary><div id="aviaTermsFull" style="padding:10px 2px;max-height:32vh;overflow:auto"></div></details><details style="border:1px solid #d6e0eb;border-radius:10px;padding:10px;margin:8px 0"><summary style="cursor:pointer;font-weight:750">Ler Política de Privacidade completa — v'+PRIVACY_VERSION+'</summary><div id="aviaPrivacyFull" style="padding:10px 2px;max-height:32vh;overflow:auto"></div></details></div><p id="aviaContractAccount">Verificando sua conta…</p><div id="aviaContractAuth" style="display:grid;gap:8px;margin:10px 0;padding:12px;background:#f4f7fb;border-radius:12px"><label style="display:block;margin:0;padding:0;background:transparent">E-mail<input id="aviaContractEmail" type="email" autocomplete="username" style="display:block;width:100%;padding:10px;border:1px solid #c7d4e2;border-radius:8px"></label><label style="display:block;margin:0;padding:0;background:transparent">Senha<input id="aviaContractPassword" type="password" autocomplete="current-password" style="display:block;width:100%;padding:10px;border:1px solid #c7d4e2;border-radius:8px"></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button id="aviaContractLogin" type="button">Entrar</button><button id="aviaContractSignup" type="button" style="background:#e8f1fa;color:#123e68">Criar conta</button><button id="aviaContractGoogle" type="button" style="background:#e8f1fa;color:#123e68">Entrar com Google</button></div></div><label><input type="checkbox" id="aviaAcceptTerms"><span><strong>Aceito os Termos de Uso</strong> na versão '+TERMS_VERSION+'.</span></label><label><input type="checkbox" id="aviaAcknowledgePrivacy"><span><strong>Declaro que li e estou ciente da Política de Privacidade</strong> na versão '+PRIVACY_VERSION+'.</span></label><label><input type="checkbox" id="aviaAdultGuardian"><span><strong>Declaro que sou maior de 18 anos ou que estou realizando este aceite como responsável legal/representante autorizado pelo estudante menor de idade.</strong> Compreendo que este registro não substitui eventual consentimento específico de responsável que seja exigido para uma operação de tratamento de dados.</span></label><p class="avia-contract-note">O aceite contratual e a ciência da Política são registros distintos. Não há autorização genérica para publicidade, rastreamento ou finalidades opcionais. A identificação empresarial e os dados operacionais ainda devem ser completados antes da comercialização.</p><button id="aviaContractSubmit" type="button" disabled>Confirmar aceite e continuar</button><p id="aviaContractStatus" role="status" aria-live="polite"></p></section>';
  document.body.appendChild(gate);
  const terms=document.querySelector('#terms'),privacy=document.querySelector('#privacy');
  if(terms)$('#aviaTermsFull').innerHTML=terms.innerHTML;
  if(privacy)$('#aviaPrivacyFull').innerHTML=privacy.innerHTML;
  if(!terms||!privacy)$('#aviaContractStatus').textContent='Não foi possível carregar os documentos legais locais. Atualize a página antes de aceitar.';
  ['#aviaAcceptTerms','#aviaAcknowledgePrivacy','#aviaAdultGuardian'].forEach(sel=>$(sel).addEventListener('change',updateButton));
  $('#aviaContractSubmit').addEventListener('click',submit);
  const googleButton=$('#aviaContractGoogle');
  googleButton.addEventListener('click',async()=>{
   if(googleButton.disabled)return;
   googleButton.disabled=true;
   $('#aviaContractStatus').textContent='Conectando ao Google…';
   try{
    if(!client){
     await loadSdk();
     client=window.AVIA_SUPABASE_CLIENT||window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
     window.AVIA_SUPABASE_CLIENT=client;
    }
    const r=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:'https://onsitelimavirtual.github.io/AVIA-ProfessorZao/'}});
    if(r.error)throw r.error;
   }catch(e){
    $('#aviaContractStatus').textContent='Não foi possível iniciar o login Google: '+(e.message||'erro desconhecido');
    googleButton.disabled=false;
   }
  });
 }
 function updateButton(){
  const ok=$('#aviaAcceptTerms')?.checked&&$('#aviaAcknowledgePrivacy')?.checked&&$('#aviaAdultGuardian')?.checked&&!!user&&!accepted&&!busy;
  const b=$('#aviaContractSubmit');if(b)b.disabled=!ok;
 }
 function show(message){
  const g=$('#aviaContractGate');if(!g)return;
  g.hidden=false;
  $('#aviaContractAccount').textContent=user?'Conta autenticada: '+(user.email||user.id):'Faça login ou crie sua conta para registrar o aceite.';
  if(message)$('#aviaContractStatus').textContent=message;
  updateButton();
 }
 function hide(){const g=$('#aviaContractGate');if(g)g.hidden=true}
 async function loadSdk(){
  if(window.supabase?.createClient)return;
  await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.onload=resolve;s.onerror=()=>reject(new Error('Não foi possível carregar o módulo de autenticação.'));document.head.appendChild(s)});
 }
 async function init(){
  mount();
  try{
   await loadSdk();
   client=window.AVIA_SUPABASE_CLIENT||window.supabase.createClient(PROJECT_URL,PUBLIC_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});window.AVIA_SUPABASE_CLIENT=client;
   const session=await client.auth.getSession();if(session.error)throw session.error;
   user=session.data.session?.user||null;
   await refresh();
   client.auth.onAuthStateChange((_event,s)=>{user=s?.user||null;setTimeout(refresh,0)});
  }catch(e){show('Não foi possível verificar a conta: '+e.message+'. Tente recarregar a página.')}
 }
 async function refresh(){
  if(!user){accepted=false;show();return}
  try{
   const q=await client.from(TABLE).select('id,terms_version,privacy_version,accepted_at').eq('user_id',user.id).eq('terms_version',TERMS_VERSION).eq('privacy_version',PRIVACY_VERSION).limit(1);
   if(q.error)throw q.error;
   accepted=Array.isArray(q.data)&&q.data.length>0;
   if(accepted)hide();else show('É necessário registrar o aceite desta versão para continuar.');
  }catch(e){
   accepted=false;
   show('O registro contratual ainda não está configurado no Supabase. Aplique o arquivo supabase-legal-acceptance-v1.sql e tente novamente. Detalhe: '+e.message);
  }
 }
 async function submit(){
  if(busy||!user)return;
  if(!$('#aviaAcceptTerms').checked||!$('#aviaAcknowledgePrivacy').checked||!$('#aviaAdultGuardian').checked){show('Marque as três declarações após ler os documentos.');return}
  busy=true;updateButton();$('#aviaContractStatus').textContent='Registrando aceite…';
  try{
   const row={user_id:user.id,terms_version:TERMS_VERSION,privacy_version:PRIVACY_VERSION,acceptance_method:'web_clickwrap',terms_accepted:true,privacy_acknowledged:true,adult_or_guardian_declaration:true};
   const r=await client.from(TABLE).insert(row).select('id,accepted_at').single();
   if(r.error&&r.error.code!=='23505')throw r.error;
   accepted=true;hide();
   window.dispatchEvent(new CustomEvent('avia:legal-accepted',{detail:{termsVersion:TERMS_VERSION,privacyVersion:PRIVACY_VERSION}}));
  }catch(e){$('#aviaContractStatus').textContent='Não foi possível salvar o aceite. Nenhum acesso foi liberado. '+e.message}
  finally{busy=false;updateButton()}
 }
 window.AVIA_CONTRACT_ACCEPTANCE={refresh,versions:{terms:TERMS_VERSION,privacy:PRIVACY_VERSION}};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
