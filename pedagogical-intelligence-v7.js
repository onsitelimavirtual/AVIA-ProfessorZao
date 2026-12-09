/* AVIA ProfessorZão — Geração 7
 * Motor local de aprendizagem orientada por domínio, pré-requisitos sugeridos,
 * revisão espaçada, evidências por habilidade e explicabilidade das recomendações.
 * Grafo de pré-requisitos é inferido por metadados textuais e precisa de validação docente.
 */
(function(){
'use strict';
const VERSION='7.0',KEY='avia_pedagogy_v7', $=s=>document.querySelector(s);
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9,.\- ]/g,' ').replace(/\s+/g,' ').trim();
const stop=new Set('que para com uma por dos das como isso essa esse este esta sao ser tem das nos nas aos entre sobre quando onde qual quais muito mais menos pode podem deve devem'.split(' '));
const terms=s=>[...new Set(norm(s).split(' ').filter(x=>x.length>2&&!stop.has(x)))];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>window.AVIA_ACCOUNT_ID||'guest', lib=()=>Array.isArray(window.AVIA_LIBRARY)?window.AVIA_LIBRARY:[];
let db={skills:{},events:[],preferences:{mode:'equilibrado'},last:null},active=null;
const storage=()=>KEY+'_'+uid();
function load(){try{const x=JSON.parse(localStorage.getItem(storage())||'{}');db={skills:x.skills||{},events:x.events||[],preferences:{mode:x.preferences?.mode||'equilibrado'},last:x.last||null}}catch(e){db={skills:{},events:[],preferences:{mode:'equilibrado'},last:null}}}
function save(){try{localStorage.setItem(storage(),JSON.stringify(db));return true}catch(e){return false}}
function skill(id){return db.skills[id]||(db.skills[id]={seen:0,mastery:0,streak:0,due:0,success:0,errors:0,history:[]})}
function setStatus(s){const e=$('#avia7Status');if(e)e.textContent=s}
function intersection(a,b){const A=new Set(terms(a));const B=terms(b);return B.filter(x=>A.has(x)).length/Math.max(1,B.length)}
function graph(item){
 const base=(item.title+' '+(item.keys||[]).join(' '));
 return lib().filter(x=>x.id!==item.id&&x.subject===item.subject).map(x=>({item:x,similarity:intersection(base,x.title+' '+(x.keys||[]).join(' '))})).filter(x=>x.similarity>=.16).sort((a,b)=>b.similarity-a.similarity).slice(0,4);
}
function diagnose(answer,item){
 const reference=terms([item.concept,item.steps,item.answer].join(' ')),given=new Set(terms(answer)),hit=reference.filter(x=>given.has(x)),missing=reference.filter(x=>!given.has(x));
 const expected=(String(item.answer||'').match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')));
 const actual=(String(answer).match(/-?\d+(?:[.,]\d+)?/g)||[]).map(x=>Number(x.replace(',','.')));
 const numberMatch=expected.length?expected.every(n=>actual.some(v=>Math.abs(n-v)<1e-8)):null;
 const coverage=hit.length/Math.max(1,reference.length);
 const rationale=/(porque|pois|portanto|primeiro|depois|entao|logo|calculei|multipliquei|dividi|somei|subtrai|conclui|significa)/.test(norm(answer));
 let confidence='baixa',signals=[];
 if(reference.length>=12)confidence='moderada';
 if(answer.trim().split(/\s+/).length<5)signals.push('resposta curta; evidência insuficiente');
 if(numberMatch===false)signals.push('resultado numérico divergente da resposta de referência');
 if(coverage<.25)signals.push('baixa presença de termos conceituais esperados');
 if(!rationale)signals.push('justificativa não explicitada');
 if(!signals.length)signals.push('termos centrais identificados');
 let score=Math.round(Math.max(0,Math.min(100,coverage*75+(numberMatch===null?12:numberMatch?18:0)+(rationale?7:0))));
 return {score,coverage,numberMatch,rationale,hit:hit.slice(0,12),missing:missing.slice(0,12),signals,confidence};
}
const strategies=[
 {id:'recuperacao',name:'Recuperação ativa',text:'Feche a explicação e tente reconstruir a ideia de memória; depois compare com o material.'},
 {id:'decomposicao',name:'Decomposição em etapas',text:'Divida o problema em partes pequenas, nomeie os dados e explique cada transformação.'},
 {id:'exemplo',name:'Exemplo trabalhado',text:'Estude um exemplo resolvido, explique a função de cada etapa e resolva um exercício semelhante sem consultar.'},
 {id:'contraste',name:'Comparação de casos',text:'Compare dois exemplos, identifique o que muda e justifique por que o procedimento correto se aplica.'},
 {id:'transferencia',name:'Transferência',text:'Aplique o conceito a uma situação diferente da apresentada no material.'},
 {id:'revisao',name:'Revisão de pré-requisito',text:'Retome um conceito relacionado que pode estar dificultando o conteúdo atual.'}
];
function choose(item,d,prereqs){
 if(prereqs.length&&d.coverage<.25)return strategies[5];
 if(d.numberMatch===false)return strategies[2];
 if(d.coverage<.35)return strategies[1];
 if(!d.rationale)return strategies[0];
 if(d.score>=70)return strategies[4];
 return strategies[3];
}
function rank(item){
 const r=skill(item.id),due=r.due&&r.due<=Date.now(),never=!r.seen;
 let priority=(1-r.mastery)*55+(due?25:0)+(never?20:0)+Math.min(12,r.errors*2);
 if(db.preferences.mode==='reforco')priority+=(1-r.mastery)*15;
 if(db.preferences.mode==='exploracao'&&never)priority+=12;
 return {item,priority,reason:due?'revisão vencida':never?'conteúdo ainda não estudado':r.mastery<.6?'domínio em desenvolvimento':'consolidação e transferência'};
}
function select(){return lib().map(rank).sort((a,b)=>b.priority-a.priority)[0]||null}
function mount(){
 const host=$('#biblioteca');if(!host||$('#aviaPedagogy7'))return;
 const box=document.createElement('section');box.id='aviaPedagogy7';box.className='card';box.style.cssText='margin:18px 0;padding:18px;border:1px solid #83a4c8;border-radius:18px;background:linear-gradient(145deg,#edf5ff,#fff);color:#17243a';
 box.innerHTML='<div class="kicker">AVIA • INTELIGÊNCIA PEDAGÓGICA • GERAÇÃO 7</div><h3>ProfessorZão — domínio e aprendizagem contínua</h3><p>Planejamento adaptativo por evidências, revisão espaçada, pré-requisitos sugeridos, explicação das recomendações e desafios de transferência.</p><div id="avia7Metrics" class="micro"></div><label for="avia7Mode">Estratégia de estudo</label><select id="avia7Mode" style="width:100%;padding:9px;border-radius:9px"><option value="equilibrado">Equilibrado</option><option value="reforco">Reforçar dificuldades</option><option value="exploracao">Explorar conteúdos novos</option></select><div style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0"><button class="btn primary" id="avia7Next">Recomendar próximo estudo</button><button class="btn soft" id="avia7Overview">Painel de domínio</button><button class="btn soft" id="avia7Export">Exportar perfil</button></div><div id="avia7Status" role="status" aria-live="polite"></div><div id="avia7Work"></div>';
 const anchor=host.querySelector('.topbar');if(anchor)anchor.after(box);else host.append(box);
 $('#avia7Mode').value=db.preferences.mode;$('#avia7Mode').addEventListener('change',e=>{db.preferences.mode=e.target.value;save()});
 $('#avia7Next').addEventListener('click',recommend);$('#avia7Overview').addEventListener('click',overview);$('#avia7Export').addEventListener('click',exportData);metrics();
}
function metrics(){const a=Object.values(db.skills),attempts=a.reduce((n,x)=>n+x.seen,0),avg=a.length?Math.round(a.reduce((n,x)=>n+x.mastery,0)/a.length*100):0,due=a.filter(x=>x.due&&x.due<=Date.now()).length;const e=$('#avia7Metrics');if(e)e.textContent=lib().length+' conteúdos • '+attempts+' tentativas • domínio indicativo '+avg+'% • '+due+' revisões pendentes';}
function recommend(){const chosen=select();if(!chosen){setStatus('Biblioteca indisponível.');return}const item=chosen.item,pre=graph(item);active=item;
 $('#avia7Work').innerHTML='<article style="padding:13px;border:1px solid #d7e3ef;border-radius:12px"><div class="micro">Recomendação: '+esc(chosen.reason)+' • prioridade '+Math.round(chosen.priority)+'</div><h4>'+esc(item.title)+'</h4><p>'+esc(item.practice||('Explique o conceito: '+item.title))+'</p><p><b>Possíveis pré-requisitos relacionados:</b> '+(pre.length?pre.map(p=>esc(p.item.title)).join(' · '):'não identificados')+'</p><p class="micro">Relações inferidas por palavras-chave e disciplina; ainda não validadas por especialistas curriculares.</p><textarea id="avia7Answer" rows="4" style="width:100%;padding:10px" placeholder="Apresente sua resposta e explique como chegou a ela…"></textarea><button class="btn primary" id="avia7Analyze">Analisar evidências</button><div id="avia7Feedback"></div></article>';
 $('#avia7Analyze').addEventListener('click',()=>analyzeCurrent(item,pre));setStatus('Estudo recomendado: '+chosen.reason);}
function analyzeCurrent(item,pre){
 const answer=$('#avia7Answer').value.trim();if(answer.length<3){setStatus('Escreva uma resposta para continuar.');return}
 const d=diagnose(answer,item),r=skill(item.id),strategy=choose(item,d,pre);
 r.seen++;r.history.push({at:Date.now(),score:d.score,signals:d.signals});r.history=r.history.slice(-20);
 if(d.score>=70){r.success++;r.streak++;r.mastery=Math.min(1,r.mastery*.6+(d.score/100)*.4);r.due=Date.now()+[1,3,7,14,30][Math.min(4,r.streak-1)]*86400000}
 else{r.errors++;r.streak=0;r.mastery=Math.max(0,r.mastery*.75+(d.score/100)*.15);r.due=Date.now()+86400000}
 db.events.push({id:item.id,at:Date.now(),score:d.score,signals:d.signals,strategy:strategy.id});db.events=db.events.slice(-150);db.last=item.id;save();
 const ref=item.answer||item.concept||'Revise o conteúdo de referência.';
 $('#avia7Feedback').innerHTML='<div style="margin-top:12px;padding:12px;background:#eef5fc;border-radius:10px"><b>Estratégia selecionada: '+esc(strategy.name)+'</b><p>'+esc(strategy.text)+'</p><p><b>Correspondência textual indicativa:</b> '+d.score+'% • confiança '+d.confidence+'</p><p><b>Sinais observados:</b> '+esc(d.signals.join('; '))+'</p><p><b>Conceitos identificados:</b> '+esc(d.hit.join(', ')||'não identificados')+'</p><p><b>Para revisar:</b> '+esc(d.missing.join(', ')||'justifique e aplique a ideia em outro caso')+'</p><p><b>Referência:</b> '+esc(ref)+'</p><h5>Desafio de transferência</h5><p>Crie uma situação diferente em que a ideia de “'+esc(item.title)+'” seja necessária. Explique por que ela se aplica.</p><textarea id="avia7Transfer" rows="3" style="width:100%;padding:9px" placeholder="Sua nova situação e justificativa…"></textarea><button class="btn primary" id="avia7TransferSave">Registrar transferência</button><p class="micro">A classificação é heurística e pode errar. Uma nota alta não comprova domínio; a revisão docente continua necessária.</p></div>';
 $('#avia7TransferSave').addEventListener('click',()=>transfer(item));metrics();setStatus('Evidências registradas e revisão programada.');
}
function transfer(item){const v=$('#avia7Transfer').value.trim();if(v.length<5){setStatus('Descreva um exemplo diferente para registrar a transferência.');return}const d=diagnose(v,item),r=skill(item.id);db.events.push({id:item.id,at:Date.now(),stage:'transferencia',score:d.score,signals:d.signals});if(d.score>=55){r.mastery=Math.min(1,r.mastery+.05);r.success++}save();metrics();setStatus('Desafio de transferência registrado. Correspondência textual: '+d.score+'%. A aplicação em contexto novo ainda exige avaliação humana.')}
function overview(){const items=lib().map(x=>({x,r:skill(x.id)})).sort((a,b)=>a.r.mastery-b.r.mastery);$('#avia7Work').innerHTML='<h4>Painel de domínio por conteúdo</h4>'+items.slice(0,35).map(o=>'<div style="padding:9px;border-bottom:1px solid #dce5ef"><b>'+esc(o.x.title)+'</b><div class="micro">'+esc(o.x.subject)+' • '+Math.round(o.r.mastery*100)+'% indicativo • '+(o.r.due&&o.r.due<=Date.now()?'revisão pendente':o.r.seen?'em desenvolvimento':'não estudado')+'</div><div style="height:6px;background:#e2eaf2;border-radius:8px;overflow:hidden"><div style="height:6px;width:'+Math.round(o.r.mastery*100)+'%;background:#3c77b6"></div></div></div>').join('')+'<p class="micro">Indicador interno heurístico; não é nota, certificação ou medida psicométrica.</p>'}
function exportData(){const blob=new Blob([JSON.stringify({version:VERSION,exportedAt:new Date().toISOString(),db},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='avia-perfil-aprendizagem-v7.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus('Exportação gerada pelo navegador.')}
function init(){load();mount();metrics()}
window.AVIA_PEDAGOGY_V7={version:VERSION,diagnose:(answer,id)=>{const x=lib().find(v=>v.id===id);return x?diagnose(answer,x):null},getProfile:()=>JSON.parse(JSON.stringify(db)),export:exportData};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
document.addEventListener('avia:library-updated',()=>{mount();metrics()});
window.addEventListener('avia:account-changed',()=>{load();metrics()});
})();
