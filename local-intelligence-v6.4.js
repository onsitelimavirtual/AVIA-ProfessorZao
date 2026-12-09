/* AVIA ProfessorZão 6.4 — motor local de recuperação e recomendação.
 * Indexação e ranking executados no dispositivo; não envia consultas à nuvem.
 * Não é um LLM: usa normalização, expansão lexical, TF-IDF simplificado e sinais de aprendizagem.
 */
(function(){
'use strict';
const VERSION='6.4', stop=new Set('para com uma uns umas dos das que como por pela pelo entre sobre quando onde qual quais mais menos muito muito sua seu seus suas este esta esse essa isso são ser tem pode podem deve devem'.split(' '));
const aliases={matematica:['cálculo','numero','número','conta','equação','fração','geometria'],ciencias:['biologia','fisica','física','quimica','química','natureza','experimento'],portugues:['leitura','gramatica','gramática','texto','escrita','linguagem'],tecnologia:['computador','digital','programação','programacao','internet','segurança','seguranca'],historia:['passado','sociedade','tempo','histórico','historico'],geografia:['mapa','território','territorio','espaço','espaco','clima']};
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const tokenize=s=>normalize(s).split(/\s+/).filter(t=>t.length>1&&!stop.has(t));
let docs=[],df=new Map(),avgLen=1,ready=false,indexing=false;
function fields(x){return [x.title,x.subject,x.level,(x.keys||[]).join(' '),x.concept,x.steps,x.example,x.practice,x.answer].join(' ')}
function build(){
 if(indexing||ready)return;indexing=true;docs=[];df=new Map();const src=window.AVIA_LIBRARY||[];let i=0;
 const batch=()=>{const end=Math.min(i+20,src.length);for(;i<end;i++){const x=src[i],tokens=tokenize(fields(x)),freq=new Map();tokens.forEach(t=>freq.set(t,(freq.get(t)||0)+1));freq.forEach((_,t)=>df.set(t,(df.get(t)||0)+1));docs.push({item:x,tokens,freq,len:tokens.length})}
 if(i<src.length){(window.requestIdleCallback||((f)=>setTimeout(f,0)))(batch)}else{avgLen=docs.reduce((s,d)=>s+d.len,0)/Math.max(1,docs.length);ready=true;indexing=false;document.dispatchEvent(new CustomEvent('avia:local-index-ready',{detail:{count:docs.length}}));}
 };batch();
}
function expand(tokens){const out=new Set(tokens);tokens.forEach(t=>{const k=Object.keys(aliases).find(k=>normalize(k)===t);if(k)aliases[k].forEach(v=>out.add(normalize(v)));for(const [key,vals] of Object.entries(aliases))if(vals.map(normalize).includes(t)){out.add(key);vals.forEach(v=>out.add(normalize(v)))}});return [...out]}
function rank(query){
 if(!ready)build();const q=expand(tokenize(query));if(!q.length)return [];
 const N=docs.length;
 return docs.map(d=>{let score=0,matched=0;for(const t of q){const tf=d.freq.get(t)||0;if(!tf)continue;matched++;const idf=Math.log(1+(N-(df.get(t)||0)+.5)/((df.get(t)||0)+.5));score+=idf*(tf*2.2)/(tf+1.2*(.25+.75*d.len/Math.max(1,avgLen)));if(normalize(d.item.title).includes(t))score+=1.7;if(normalize(d.item.subject).includes(t))score+=.5}
 const coverage=matched/q.length;return {item:d.item,score:score*(.75+.25*coverage),coverage,matched}}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,12);
}
function mount(){
 const section=document.querySelector('#biblioteca');if(!section||document.querySelector('#aviaLocalIntelligence64'))return;
 const panel=document.createElement('div');panel.id='aviaLocalIntelligence64';panel.style.cssText='margin:18px 0;padding:16px;border:1px solid #9bb8d2;border-radius:16px;background:linear-gradient(135deg,#f5f9ff,#fff)';
 panel.innerHTML='<div class="kicker">MOTOR LOCAL 6.4 • PROCESSAMENTO NO DISPOSITIVO</div><h3>Busca inteligente na biblioteca</h3><p>Pesquisa por assunto, conceito, exemplo e palavras relacionadas. Funciona localmente após o carregamento do acervo.</p><label for="aviaLocalQuery">O que deseja aprender?</label><input id="aviaLocalQuery" type="search" placeholder="Ex.: porcentagem, energia, interpretação de texto…" style="width:100%;padding:12px;border:1px solid #aabbd0;border-radius:10px"><p id="aviaLocalStatus" class="micro" aria-live="polite">Preparando índice local…</p><div id="aviaLocalResults" aria-live="polite"></div>';
 const top=section.querySelector('.topbar');if(top)top.after(panel);else section.prepend(panel);
 const input=panel.querySelector('#aviaLocalQuery'),status=panel.querySelector('#aviaLocalStatus'),results=panel.querySelector('#aviaLocalResults');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(){const q=input.value.trim();if(!q){results.innerHTML='';return}if(!ready){status.textContent='Indexando conteúdos localmente…';return}
 const found=rank(q);status.textContent=found.length+' conteúdo(s) relacionado(s) • índice processado no dispositivo • '+docs.length+' documentos';
 results.innerHTML=found.length?found.map((r,i)=>'<article style="padding:12px;margin:9px 0;border:1px solid #dce5ef;border-radius:12px"><div class="micro">'+esc(r.item.subject)+' • '+esc(r.item.level||'')+' • relevância '+Math.round(r.coverage*100)+'%</div><h4>'+esc(r.item.title)+'</h4><p>'+esc((r.item.concept||'').slice(0,360))+'</p><details><summary>Ver exemplo, exercício e resposta</summary><p><b>Exemplo:</b> '+esc(r.item.example||'')+'</p><p><b>Prática:</b> '+esc(r.item.practice||'')+'</p><p><b>Resposta orientadora:</b> '+esc(r.item.answer||'')+'</p></details></article>').join(''):'<p>Nenhum resultado direto. Tente sinônimos, disciplina ou conceito mais amplo.</p>';
 }
 input.addEventListener('input',render);
 document.addEventListener('avia:local-index-ready',()=>{status.textContent=docs.length+' conteúdos indexados localmente.';render()});
 build();
 if(ready)status.textContent=docs.length+' conteúdos indexados localmente.';
}
window.AVIA_LOCAL_INTELLIGENCE={version:VERSION,search:rank,rebuild:()=>{ready=false;build()},getStats:()=>({version:VERSION,documents:docs.length,vocabulary:df.size,ready,localOnly:true})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
document.addEventListener('avia:library-updated',()=>{ready=false;build()});
})();
