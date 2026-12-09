/* AVIA ProfessorZão 6.6 — Inteligência pedagógica de 6ª geração
 * Diagnóstico diferencial heurístico, seleção de estratégia didática e verificação de transferência.
 * Processamento local; não é LLM, diagnóstico clínico ou avaliação psicométrica.
 */
(function(){
'use strict';
const VERSION='6.0', BASE='avia_pedagogy_v6', $=s=>document.querySelector(s);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9,.\- ]/g,' ').replace(/\s+/g,' ').trim();
const stop=new Set('que para com uma por dos das como isso essa esse este esta sao ser tem das nos nas aos entre sobre quando onde qual quais muito mais menos pode podem deve devem'.split(' '));
const toks=s=>[...new Set(norm(s).split(' ').filter(x=>x.length>2&&!stop.has(x)))];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>window.AVIA_ACCOUNT_ID||'guest';
let state={topics:{},cases:[],last:null},active=null;
const storeKey=()=>BASE+'_'+uid();
function load(){try{const x=JSON.parse(localStorage.getItem(storeKey())||'{}');state={topics:x.topics||{},cases:x.cases||[],last:x.last||null}}catch(e){state={topics:{},cases:[],last:null}}}
function save(){try{localStorage.setItem(storeKey(),JSON.stringify(state));return true}catch(e){return false}}
const lib=()=>Array.isArray(window.AVIA_LIBRARY)?window.AVIA_LIBRARY:[];
function rec(id){return state.topics[id]||(state.topics[id]={attempts:0,success:0,misconceptions:0,strategies:{},lastDiagnosis:null,mastery:0})}
function overlap(a,b){const A=new Set(toks(a));const B=toks(b);return B.filter(x=>A.has(x)).length/Math.max(1,B.length)}
function numbers(s){return (String(s||'').match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')))}
function analyze(answer,item){
 const expected=toks([item.concept,item.steps,item.answer].join(' ')),actual=toks(answer),A=new Set(actual);
 const matched=expected.filter(x=>A.has(x)),missing=expected.filter(x=>!A.has(x));
 const expectedNums=numbers(item.answer),actualNums=numbers(answer);
 const numeric=expectedNums.length?expectedNums.every(n=>actualNums.some(v=>Math.abs(n-v)<1e-8)):null;
 const titleCoverage=overlap(answer,item.title+' '+(item.keys||[]).join(' '));
 const conceptCoverage=matched.length/Math.max(1,expected.length);
 const length=actual.length;
 const hasProcess=/(porque|pois|portanto|primeiro|depois|entao|logo|calculei|multipliquei|dividi|somei|subtrai|comparei|conclui)/.test(norm(answer));
 let category,strategy,reason;
 if(length<5){category='resposta_insuficiente';reason='A resposta ainda tem pouca informação para identificar seu raciocínio.';strategy='modelagem_guiada'}
 else if(numeric===false&&expectedNums.length){category='possivel_erro_procedimental';reason='A resposta menciona parte do tema, mas o resultado numérico não coincide com a referência.';strategy='exemplo_resolvido'}
 else if(conceptCoverage<.22&&titleCoverage<.2){category='lacuna_conceitual_ou_interpretacao';reason='Poucas ideias centrais do conteúdo aparecem na resposta. Pode ser dificuldade de compreensão do enunciado ou de conceito.';strategy='explicacao_em_etapas'}
 else if(conceptCoverage<.58){category='compreensao_parcial';reason='Há elementos corretos, mas faltam conceitos ou relações importantes.';strategy='contraste_e_comparacao'}
 else if(!hasProcess&&expectedNums.length){category='resultado_sem_justificativa';reason='O resultado parece próximo da referência, mas o raciocínio não está suficientemente explícito.';strategy='pensamento_em_voz_alta'}
 else {category='evidencia_consistente';reason='A resposta contém vários elementos esperados. Ainda é necessário verificar se a compreensão se transfere para outra situação.';strategy='pratica_de_transferencia'}
 const score=Math.round(Math.min(1,conceptCoverage*.72+titleCoverage*.13+(numeric===null?.15:numeric?.15:0))*100);
 return {category,reason,strategy,score,matched:matched.slice(0,14),missing:missing.slice(0,14),numeric,hasProcess};
}
const strategies={
 explicacao_em_etapas:{name:'Explicação em etapas',how:'Divida a ideia em pequenos passos. Primeiro identifique o que a pergunta pede; depois apresente cada conceito necessário; por fim, conecte os passos à conclusão.',prompt:'Qual é a primeira informação que você precisa identificar para começar?'},
 modelagem_guiada:{name:'Modelagem guiada',how:'Observe um exemplo completo, nomeie cada etapa e explique por que ela é necessária. Em seguida, refaça o exemplo sem consultar a solução.',prompt:'Explique com suas palavras o que acontece no primeiro passo.'},
 exemplo_resolvido:{name:'Exemplo resolvido e checagem',how:'Compare cada operação com o enunciado, verifique unidades e sinais e confira o resultado substituindo-o na situação original.',prompt:'Qual operação você realizou e como pode conferir o resultado?'},
 contraste_e_comparacao:{name:'Contraste e comparação',how:'Compare um exemplo correto com outro que contém um erro. Identifique exatamente onde os raciocínios divergem e justifique a escolha correta.',prompt:'Qual é a diferença decisiva entre as duas situações?'},
 pensamento_em_voz_alta:{name:'Explicitação do raciocínio',how:'Registre o que você pensou em cada etapa. Um resultado isolado não permite avaliar se o procedimento foi compreendido.',prompt:'Por que sua resposta faz sentido? Mostre uma etapa intermediária.'},
 pratica_de_transferencia:{name:'Prática de transferência',how:'Aplique a mesma ideia em um contexto diferente, sem repetir literalmente o exemplo estudado.',prompt:'Crie um exemplo novo em que esse conceito também se aplica.'}
};
function selectTopic(){const all=lib();if(!all.length)return null;return all.map(x=>({x,r:rec(x.id)})).sort((a,b)=>(a.r.mastery-b.r.mastery)||a.r.attempts-b.r.attempts)[0]?.x}
function inject(){
 const host=$('#biblioteca');if(!host||$('#aviaPedagogy6'))return;
 const el=document.createElement('section');el.id='aviaPedagogy6';el.className='card';el.style.cssText='margin:18px 0;padding:18px;border:1px solid #8aa8c8;border-radius:18px;background:linear-gradient(145deg,#eef5ff,#fff);color:#17243a';
 el.innerHTML='<div class="kicker">INTELIGÊNCIA PEDAGÓGICA • GERAÇÃO 6</div><h3>ProfessorZão — diagnóstico e intervenção pedagógica</h3><p>Além de identificar evidências na resposta, o sistema estima o tipo de dificuldade, seleciona uma estratégia de ensino e propõe uma nova aplicação para verificar a aprendizagem.</p><div id="avia6Metrics" class="micro"></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button class="btn primary" id="avia6Start">Diagnosticar aprendizagem</button><button class="btn soft" id="avia6History">Ver evolução</button><button class="btn soft" id="avia6Export">Exportar dados</button></div><div id="avia6Status" role="status" aria-live="polite"></div><div id="avia6Work"></div>';
 const top=host.querySelector('.topbar');if(top)top.after(el);else host.prepend(el);
 $('#avia6Start').addEventListener('click',start);$('#avia6History').addEventListener('click',history);$('#avia6Export').addEventListener('click',exportData);metrics();
}
function metrics(){const rs=Object.values(state.topics),n=rs.reduce((s,r)=>s+r.attempts,0),m=rs.length?Math.round(rs.reduce((s,r)=>s+r.mastery,0)/rs.length*100):0;const e=$('#avia6Metrics');if(e)e.textContent=lib().length+' conteúdos disponíveis • '+n+' diagnósticos • evolução média indicativa '+m+'% • dados separados por conta neste navegador';}
function status(s){const e=$('#avia6Status');if(e)e.textContent=s}
function start(item){active=item||selectTopic();if(!active){status('Biblioteca de conteúdos ainda não carregada.');return}const q=active.practice||('Explique com suas palavras: '+active.title);$('#avia6Work').innerHTML='<article style="padding:14px;border:1px solid #d9e2ee;border-radius:12px;margin-top:12px"><div class="micro">'+esc(active.subject)+' • '+esc(active.level||'')+'</div><h4>'+esc(active.title)+'</h4><p>'+esc(q)+'</p><textarea id="avia6Answer" rows="4" style="width:100%;padding:10px;border:1px solid #aabbd0;border-radius:10px" placeholder="Mostre sua resposta e, se possível, como pensou…"></textarea><p class="micro">A análise é local e baseada em palavras-chave, estrutura da resposta e comparação numérica quando disponível. Sinônimos e raciocínios alternativos podem não ser reconhecidos.</p><button class="btn primary" id="avia6Analyze">Analisar e escolher estratégia</button><div id="avia6Feedback"></div></article>';
 $('#avia6Analyze').addEventListener('click',()=>diagnose(active));status('Diagnóstico iniciado: '+active.title)}
function diagnose(item){const answer=$('#avia6Answer').value.trim();if(answer.length<3){status('Escreva uma resposta antes de analisar.');return}
 const d=analyze(answer,item),r=rec(item.id);r.attempts++;r.misconceptions+=d.category==='lacuna_conceitual_ou_interpretacao'||d.category==='possivel_erro_procedimental'?1:0;r.lastDiagnosis=d.category;r.strategies[d.strategy]=(r.strategies[d.strategy]||0)+1;state.cases.push({id:item.id,at:Date.now(),...d});state.cases=state.cases.slice(-100);state.last=item.id;
 const st=strategies[d.strategy];const concept=item.concept||'Consulte uma fonte de referência para aprofundar este conceito.';const ex=item.example||item.steps||'Identifique os dados, explique o procedimento e confira a conclusão.';
 $('#avia6Feedback').innerHTML='<div style="padding:13px;margin-top:12px;border-radius:12px;background:#edf4fc"><b>'+esc(st.name)+'</b><p><b>Hipótese pedagógica:</b> '+esc(d.reason)+'</p><p><b>Correspondência textual indicativa:</b> '+d.score+'% — não representa nota nem probabilidade de aprendizagem.</p><p><b>Evidências encontradas:</b> '+esc(d.matched.join(', ')||'Ainda não identificadas')+'</p><p><b>Pontos para conferir:</b> '+esc(d.missing.join(', ')||'Revise a justificativa e os detalhes')+'</p><h5>Intervenção recomendada</h5><p>'+esc(st.how)+'</p><p><b>Conceito de referência:</b> '+esc(concept)+'</p><p><b>Exemplo ou procedimento:</b> '+esc(ex)+'</p><div style="padding:10px;background:#fff;border-radius:9px"><b>Verificação de transferência</b><p>'+esc(st.prompt)+'</p><textarea id="avia6Transfer" rows="3" style="width:100%;padding:9px" placeholder="Responda ao novo desafio com suas palavras…"></textarea><button class="btn primary" id="avia6Verify">Registrar tentativa de transferência</button></div><p class="micro">Esta classificação é uma hipótese baseada em sinais textuais, não identifica com certeza a causa do erro. A decisão pedagógica final deve considerar contexto e revisão do educador.</p></div>';
 $('#avia6Verify').addEventListener('click',()=>verify(item,d));save();metrics();status('Diagnóstico salvo no perfil local. Estratégia sugerida: '+st.name)}
function verify(item,prior){const ans=$('#avia6Transfer').value.trim();if(ans.length<3){status('Responda ao desafio de transferência antes de registrar.');return}const v=analyze(ans,item),r=rec(item.id);r.mastery=Math.max(0,Math.min(1,r.mastery*.65+(v.score/100)*.35));if(v.score>=65)r.success++;state.cases.push({id:item.id,at:Date.now(),stage:'transferencia',score:v.score,category:v.category,previous:prior.category});state.cases=state.cases.slice(-100);save();metrics();status('Transferência registrada: '+v.score+'% de correspondência. '+(v.score>=65?'Há indícios favoráveis; retome o conteúdo em outro contexto.':'A estratégia pode precisar de ajuste; retome com mediação humana.'))}
function history(){const rows=state.cases.slice(-20).reverse();$('#avia6Work').innerHTML='<h4>Evolução pedagógica recente</h4>'+(rows.length?rows.map(x=>{const item=lib().find(z=>z.id===x.id);return '<div style="padding:9px;border-bottom:1px solid #dce5ef"><b>'+esc(item?.title||x.id)+'</b><div class="micro">'+new Date(x.at).toLocaleString('pt-BR')+' • '+esc(x.category||'transferência')+' • '+(x.score??'—')+'%</div></div>'}).join(''):'<p>Nenhum registro disponível neste perfil ainda.</p>');}
function exportData(){const blob=new Blob([JSON.stringify({version:VERSION,exportedAt:new Date().toISOString(),state},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='avia-inteligencia-pedagogica-v6.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status('Arquivo de evolução preparado pelo navegador.')}
function init(){load();inject();metrics()}
window.AVIA_PEDAGOGY_V6={version:VERSION,analyze:(answer,id)=>{const x=lib().find(z=>z.id===id);return x?analyze(answer,x):null},getState:()=>JSON.parse(JSON.stringify(state)),export:exportData};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
document.addEventListener('avia:library-updated',()=>{inject();metrics()});
window.addEventListener('avia:account-changed',()=>{load();metrics()});
})();
