'use strict';
const {subjects,initialState,isValidState,mean,termMean,summary,overview,termTarget,nextGrade,parseGrade} = Pauta;
const icons = {
  moon:'<path d="M20.8 13.4A8.7 8.7 0 0 1 10.6 3.2a8.9 8.9 0 1 0 10.2 10.2Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  layout:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  activity:'<path d="M3 3v17h18M7 15l4-5 3 2 6-7"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  cap:'<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v6c4 3 8 3 12 0v-6m4-2v7"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', trend:'<path d="m3 16 6-6 4 4 8-9M15 5h6v6"/>',down:'<path d="m3 8 6 6 4-4 8 9m-6 0h6v-6"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.7"/><path d="m16 16 4.4 4.4"/>',
  geometry:'<path d="m3 19 16-16v16H3Zm8-4h4v-4M4 8l2 2m1-5 2 2"/>',
  book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
  leaf:'<path d="M5 19c-5-7 0-14 15-15 0 11-5 17-12 14m-5 3L16 9m-8 8v-4m4 0h4"/>',
  atom:'<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(46 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-46 12 12)"/><circle cx="12" cy="12" r="1"/>',
  columns:'<path d="m2 8 10-5 10 5H2Zm2 12h16M6 10v7m4-7v7m4-7v7m4-7v7"/>',
  flask:'<path d="M8 3h8m-6 0v6L4.5 18a2 2 0 0 0 1.8 3h11.4a2 2 0 0 0 1.8-3L14 9V3M8 14h8"/>',
  globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  thought:'<path d="M9 18H7v-4H4l2-4a7 7 0 1 1 13 4l-1 2v5h-7"/><path d="M11 8c0-2 4-2 4 0 0 1-2 1-2 3m0 2h.01"/>',
  people:'<circle cx="10" cy="8" r="3.5"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3.5 3.5 0 0 1 0 7m2 2a5 5 0 0 1 3 5"/>',
  palette:'<path d="M12 3a9 9 0 1 0 0 18c3 0 3-2 2-3s-1-3 1-3h2c5 0 5-6 2-9-2-2-4-3-7-3Z"/><circle cx="7" cy="11" r=".8"/><circle cx="10" cy="7" r=".8"/><circle cx="15" cy="7" r=".8"/>',
  pulse:'<path d="M2 12h5l3-8 4 16 3-8h5"/>',language:'<path d="M2 5h12M8 3v2m-4 3c1 4 4 7 7 9m2-12c-1 5-4 10-10 13m11 2 4-11 4 11m-7-3h6"/>',
  check:'<path d="m5 12 4 4 9-9"/>',warn:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v6m0 3h.01"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',edit:'<path d="m4 16-1 5 5-1L20 8l-4-4L4 16Zm9-9 4 4"/>',
  trash:'<path d="M3 6h18M8 6V3h8v3M6 6l1 15h10l1-15m-8 3v8m4-8v8"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  sliders:'<path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'
};
const svg = key => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" class="ui-icon" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[key]||'')+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=svg(el.dataset.icon)});
const $ = selector => document.querySelector(selector);
const escapeHtml = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format = value => value === null ? '—' : value.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
const atLeast = value => format(Math.ceil((value-1e-9)*100)/100);
const shortTerm = i => (i+1)+'º tri.';
const fullTerm = i => (i+1)+'º trimestre';
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const byId = id => subjects.find(s=>s.id===id);
const iconBox = s => '<span class="subject-icon">'+svg(s.icon)+'</span>';
const storageKey='pauta.boletim.2026.v1';
let memoryOnly=false;
function storageMessage(message){
  let el=$('.storage-problem');
  if(!el){el=document.createElement('p');el.className='storage-problem';el.setAttribute('role','alert');document.body.prepend(el)}
  el.textContent=message;
}
function readState(){
  try{
    const raw=localStorage.getItem(storageKey);
    if(raw===null)return null;
    const parsed=JSON.parse(raw);
    if(!isValidState(parsed))throw Error('invalid');
    return parsed;
  }catch{
    memoryOnly=true;
    storageMessage('O armazenamento deste navegador está indisponível. As alterações desta sessão duram até fechar a página.');
    return null;
  }
}
let state=readState()||initialState();
let filter='all', selection=null, toastTimer;
const dialog=$('#dialog');
const body=$('#dialog-body');
function commit(update){
  if(!memoryOnly)state=readState()||state;
  update(state);
  if(!memoryOnly){
    try{localStorage.setItem(storageKey,JSON.stringify(state))}
    catch{memoryOnly=true;storageMessage('Não foi possível salvar neste navegador. As alterações estão disponíveis nesta sessão.')}
  }
  render();
}
function announce(message){const el=$('#toast');clearTimeout(toastTimer);el.textContent=message;el.classList.add('show');toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
function chip(status){
  const label={ok:'Na meta',attention:'Atenção',empty:'Sem notas'}[status];
  return '<span class="chip '+status+'">'+(status==='empty'?'':svg(status==='ok'?'check':'warn'))+label+'</span>';
}
function cells(values,current=-1){
  return '<div class="period-cells">'+values.map((v,i)=>'<div class="cell '+(i===current?'selected':'')+'"><small>'+shortTerm(i)+'</small><strong class="'+(v===null?'unfilled':'')+'">'+format(v)+'</strong></div>').join('')+'</div>';
}
function renderHero(){
  const stats=overview(state);
  $('#general-mean').textContent=format(stats.average);
  $('#target-label').textContent='Meta '+format(state.goal);
  const available=stats.terms.map((v,i)=>v===null?null:i).filter(v=>v!==null);
  const last=available.at(-1);
  const prev=available.at(-2);
  const comparable=prev===undefined?[]:subjects.map(s=>state.records[s.id].map(termMean)).filter(v=>v[prev]!==null&&v[last]!==null);
  const diff=mean(comparable.map(v=>v[last]-v[prev]));
  const sample=comparable.length===subjects.length?'':' · '+comparable.length+(comparable.length===1?' matéria':' matérias');
  $('#hero-delta').innerHTML=diff===null ? 'Média das disciplinas com notas' :
    '<span class="gain">'+svg(diff>=0?'trend':'down')+(diff>=0?'+':'−')+format(Math.abs(diff))+'</span><span>do '+(prev+1)+'º ao '+(last+1)+'º trimestre'+sample+'</span>';
  const grid=[0,5,10].map(t=>'<div class="gridline" style="bottom:'+t*10+'%"><span>'+t+'</span></div>').join('');
  const bars=stats.terms.map((v,i)=>'<div class="bar-lane"><div class="bar '+(v===null?'missing':i===last?'latest':'')+'" style="--value:'+((v??0)*10)+'%"><span class="bar-value">'+format(v)+'</span></div><span class="bar-caption"><span class="full-term">'+fullTerm(i)+'</span><span class="short-term">'+shortTerm(i)+'</span></span></div>').join('');
  const alt=stats.terms.map((v,i)=>fullTerm(i)+', '+(v===null?'sem notas':format(v))).join('. ');
  $('#chart').innerHTML='<div class="chart-wrap" role="img" aria-label="'+alt+'. Meta '+format(state.goal)+'"><div class="plot">'+grid+'<div class="bars">'+bars+'</div><div class="goal-line" style="bottom:'+state.goal*10+'%"></div></div></div>';
}
function renderCards(){
  const query=norm($('#search').value);
  const list=subjects.filter(s=>norm(s.name+' '+s.id).includes(query)).map(s=>({s,...summary(state.records[s.id],state.goal)})).filter(r=>filter==='all'||r.status===filter);
  $('#subject-count').textContent=list.length;
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
  $('#cards').innerHTML=list.map(({s,average,status,values})=>'<button type="button" class="card" data-subject="'+s.id+'" aria-label="Abrir '+s.name+', média '+format(average)+'"><span class="card-top"><span class="code-group">'+iconBox(s)+'<span class="subject-code">'+s.id+'</span></span>'+chip(status)+'</span><h3>'+s.name+'</h3>'+cells(values)+'<span class="card-footer"><span>Média '+(values.includes(null)?'parcial':'anual')+'</span><strong>'+format(average)+'</strong></span></button>').join('') || '<div class="empty-message">Nenhuma disciplina encontrada.<button type="button" class="secondary" data-clear>Limpar filtros</button></div>';
}
function renderPerformance(){
  const rows=subjects.map(s=>({s,...summary(state.records[s.id],state.goal)})).sort((a,b)=>(a.average??Infinity)-(b.average??Infinity));
  const count=rows.filter(r=>r.status==='attention').length;
  const rowsHtml=rows.map(({s,average,values,status})=>{
    const missing=values.indexOf(null);
    const t=missing===-1?2:missing;
    const required=termTarget(values,state.goal,t);
    const pending=values.filter(x=>x===null).length;
    const context=pending>1?'nos '+pending+' sem nota':'no '+shortTerm(t);
    return '<tr><td><button type="button" class="table-subject" data-subject="'+s.id+'">'+iconBox(s)+s.name+'</button></td><td>'+format(average)+'</td><td>'+chip(status)+'</td><td class="required">'+(required>10?'Acima de 10':atLeast(required))+' <small>'+context+'</small></td></tr>';
  }).join('');
  $('#performance').innerHTML='<div class="performance-info"><strong>'+count+(count===1?' disciplina está':' disciplinas estão')+' abaixo da meta de '+format(state.goal)+'.</strong> A projeção considera três trimestres com o mesmo peso. Se houver mais de um trimestre em aberto, mostra a média necessária em cada um deles.</div><div class="performance-header"><h2>Metas por disciplina</h2><button type="button" class="secondary" data-goal>'+svg('sliders')+'Ajustar meta</button></div><div class="table-wrap"><table><thead><tr><th>Disciplina</th><th>Média atual</th><th>Situação</th><th>Média necessária</th></tr></thead><tbody>'+rowsHtml+'</tbody></table></div>';
}
function render(){
  const perf=location.hash==='#desempenho';
  $('#overview').hidden=perf;$('#performance').hidden=!perf;
  $('#page-title').textContent=perf?'Meu desempenho':'Meu boletim';
  $('#page-intro').textContent=perf?'Veja o que precisa em cada disciplina para atingir sua meta anual.':'Acompanhe suas notas e sua evolução ao longo do ano.';
  document.querySelectorAll('[data-page]').forEach(a=>{
    const active=(a.dataset.page==='performance')===perf;
    a.classList.toggle('active',active);
    if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
  renderHero();renderCards();if(perf)renderPerformance();
}
function defaultTerm(id){
  const values=state.records[id].map(termMean);
  const vacant=values.indexOf(null);
  return vacant===-1?2:vacant;
}
function closeDialog(){if(dialog.open)dialog.close()}
function openDialog(content, focus){
  body.innerHTML='<div class="dialog-pad">'+content+'</div>';
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  (focus?body.querySelector(focus):body.querySelector('[data-close]'))?.focus({preventScroll:true});
}
const closeButton = '<button type="button" class="icon-btn" data-close aria-label="Fechar">'+svg('close')+'</button>';
function heading(title,description=''){
  return '<div class="dialog-heading"><div><h2 id="dialog-title">'+title+'</h2>'+(description?'<p>'+description+'</p>':'')+'</div>'+closeButton+'</div>';
}
function projection(id,t){
  const terms=state.records[id],values=terms.map(termMean),target=termTarget(values,state.goal,t);
  const otherMissing=values.some((v,i)=>i!==t&&v===null);
  let message;
  if(target>10+1e-9)message='Com as outras médias atuais, mesmo 10,00 neste trimestre não basta para atingir '+format(state.goal)+' no ano.';
  else if(otherMissing)message='Com média <b>'+atLeast(target)+'</b> neste trimestre e nos demais sem nota, você atinge a meta anual de '+format(state.goal)+'.';
  else message='Para fechar o ano com '+format(state.goal)+', a média deste trimestre precisa ser de pelo menos <b>'+atLeast(target)+'</b>.';
  if(terms[t].grades.length&&target<=10){
    const gap=target-values[t];
    if(gap>1e-9){
      const next=nextGrade(terms[t].grades,target);
      message+=' Faltam <b>'+format(gap)+'</b> na média trimestral. '+(next<=10+1e-9?'Com mais uma avaliação, você precisa tirar <b>'+atLeast(next)+'</b>.':'Uma única avaliação de peso igual já não basta para cobrir essa diferença.');
    }else message+=' Sua média atual já alcança esse valor.';
  }
  return '<div class="projection"><div class="icon-label">'+svg('target')+'Meta para o trimestre</div><p>'+message+'</p></div>';
}
function showSubject(id,t=defaultTerm(id),focus){
  selection={id,t};const s=byId(id),terms=state.records[id],term=terms[t],values=terms.map(termMean);
  const tabs=[0,1,2].map(i=>'<button type="button" data-term="'+i+'" aria-pressed="'+(t===i)+'">'+fullTerm(i)+'</button>').join('');
  const grades=term.grades.map((g,i)=>'<div class="grade-row"><span class="grade-name">'+escapeHtml(g.name||'Avaliação '+(i+1))+'</span><strong>'+format(g.value)+'</strong><span class="grade-icons"><button type="button" class="icon-btn" data-edit="'+escapeHtml(g.id)+'" aria-label="Editar avaliação '+(i+1)+'">'+svg('edit')+'</button><button type="button" class="icon-btn" data-delete="'+escapeHtml(g.id)+'" aria-label="Remover avaliação '+(i+1)+'">'+svg('trash')+'</button></span></div>').join('');
  const msg=term.reported===null?'Lance a primeira nota para calcular a média deste trimestre.':'A média de '+format(term.reported)+' veio do boletim. As avaliações individuais ainda não foram lançadas.';
  const ref=term.reported===null?'Sem média informada':'Boletim · '+format(term.reported);
  const abs=term.absences===null?'Faltas a informar':term.absences+(term.absences===1?' falta':' faltas');
  openDialog('<div class="dialog-heading"><div class="detail-title">'+iconBox(s)+'<div><span class="subject-code">'+id+'</span><h2 id="dialog-title">'+s.name+'</h2></div></div>'+closeButton+'</div><div class="mini-comparison">'+cells(values,t)+'</div><div class="term-tabs" role="group" aria-label="Selecionar trimestre">'+tabs+'</div><div class="dialog-tools"><h3>Avaliações</h3><button type="button" class="secondary" data-add-here>'+svg('plus')+'Lançar nota</button></div>'+(grades||'<p class="empty-note">'+msg+'</p>')+projection(id,t)+'<div class="report-note"><span>'+ref+' · '+abs+'</span><button type="button" class="text-btn" data-report>Editar boletim</button></div>',focus);
}
function gradeForm(id,t,gradeId=null,fromDetail=false){
  const grade=gradeId?state.records[id][t].grades.find(g=>g.id===gradeId):null;
  if(gradeId&&!grade){showSubject(id,t);return}
  const fixed=fromDetail||!!gradeId;
  const picker=fixed?'<p class="notice">'+byId(id).name+' · '+fullTerm(t)+'</p>':'<div class="form-row"><label class="form-field">Disciplina<select name="subject">'+subjects.map(s=>'<option value="'+s.id+'" '+(s.id===id?'selected':'')+'>'+s.name+'</option>').join('')+'</select></label><label class="form-field">Trimestre<select name="term">'+[0,1,2].map(i=>'<option value="'+i+'" '+(i===t?'selected':'')+'>'+fullTerm(i)+'</option>').join('')+'</select></label></div>';
  openDialog(heading(grade?'Editar nota':'Lançar nota')+'<form id="grade-form" novalidate>'+picker+'<label class="form-field">Nota (0 a 10)<input name="score" type="text" inputmode="decimal" autocomplete="off" placeholder="Ex. 7,50" maxlength="8" required value="'+(grade?format(grade.value):'')+'"></label><label class="form-field">Nome da avaliação <span class="hint">(opcional)</span><input name="name" maxlength="80" placeholder="Ex. Prova de álgebra" value="'+escapeHtml(grade?.name||'')+'"></label><p class="notice" id="report-warning" hidden></p><p class="form-error" role="alert"></p><div class="form-actions"><button class="secondary" type="button" data-cancel>Cancelar</button><button class="primary" type="submit">Salvar nota</button></div></form>',fixed?'[name="score"]':'[name="subject"]');
  const form=$('#grade-form');
  const warning=()=>{
    const term=state.records[id][t];
    const warn=$('#report-warning');
    warn.hidden=term.reported===null||term.grades.length>0;
    warn.textContent='A média do boletim ('+format(term.reported)+') ficará como referência. A partir desta nota, a média do trimestre será calculada pelas avaliações lançadas.';
  };
  if(!fixed){
    form.elements.subject.onchange=e=>{id=e.target.value;t=defaultTerm(id);form.elements.term.value=t;warning()};
    form.elements.term.onchange=e=>{t=Number(e.target.value);warning()};
  }
  warning();
  form.querySelector('[data-cancel]').onclick=()=>fromDetail?showSubject(id,t):closeDialog();
  form.onsubmit=e=>{
    e.preventDefault();const value=parseGrade(form.elements.score.value);
    if(value===null){form.querySelector('.form-error').textContent='Digite uma nota de 0 a 10 com até duas casas decimais.';form.elements.score.focus();return}
    const name=form.elements.name.value.trim();
    commit(db=>{
      const grades=db.records[id][t].grades;
      if(gradeId){const item=grades.find(g=>g.id===gradeId);if(item)Object.assign(item,{name,value})}
      else grades.push({id:crypto.randomUUID?.()||('g'+Date.now()+'-'+Math.random().toString(36).slice(2)),name,value});
    });
    showSubject(id,t,'[data-add-here]');announce('Nota salva.');
  };
}
function goalForm(){
  openDialog(heading('Meta de média anual','Escolha a média que você deseja alcançar em cada disciplina.')+'<form id="goal-form" novalidate><label class="form-field">Meta (0 a 10)<input name="goal" inputmode="decimal" value="'+format(state.goal)+'" required></label><p class="hint">As avaliações têm o mesmo peso dentro do trimestre. A média anual dá o mesmo peso a cada um dos três trimestres.</p><p class="form-error" role="alert"></p><div class="form-actions"><button type="button" class="secondary" data-close>Cancelar</button><button type="submit" class="primary">Salvar meta</button></div></form>','[name="goal"]');
  $('#goal-form').onsubmit=e=>{
    e.preventDefault();const form=e.currentTarget, value=parseGrade(form.elements.goal.value);
    if(value===null){form.querySelector('.form-error').textContent='Informe uma meta de 0 a 10.';form.elements.goal.focus();return}
    commit(db=>{db.goal=value});closeDialog();announce('Meta atualizada.');
  };
}
function reportForm(){
  const {id,t}=selection, term=state.records[id][t];
  openDialog(heading('Editar boletim',byId(id).name+' · '+fullTerm(t))+'<form id="report-form" novalidate><label class="form-field">Média informada pela escola<input name="reported" inputmode="decimal" placeholder="Sem média" value="'+(term.reported===null?'':format(term.reported))+'"></label><label class="form-field">Total de faltas<input name="absences" inputmode="numeric" placeholder="Sem registro" value="'+(term.absences??'')+'"></label><p class="hint">Deixe um campo vazio para remover seu registro. Se houver avaliações lançadas, elas determinam a média deste trimestre.</p><p class="form-error" role="alert"></p><div class="form-actions"><button type="button" class="secondary" data-back>Cancelar</button><button type="submit" class="primary">Salvar alterações</button></div></form>','[name="reported"]');
  $('#report-form').onsubmit=e=>{
    e.preventDefault();const f=e.currentTarget,raw=f.elements.reported.value.trim(),ab=f.elements.absences.value.trim(),reported=parseGrade(raw);
    if(raw&&reported===null){f.querySelector('.form-error').textContent='Informe uma média de 0 a 10.';f.elements.reported.focus();return}
    if(ab&&(!/^\d+$/.test(ab)||!Number.isSafeInteger(Number(ab)))){f.querySelector('.form-error').textContent='Informe um número inteiro de faltas.';f.elements.absences.focus();return}
    commit(db=>Object.assign(db.records[id][t],{reported,absences:ab?Number(ab):null}));showSubject(id,t);announce('Boletim atualizado.');
  };
}
function confirmDelete(gradeId){
  const {id,t}=selection,term=state.records[id][t],idx=term.grades.findIndex(g=>g.id===gradeId);
  if(idx<0)return;
  const item=term.grades[idx],label=escapeHtml(item.name||'Avaliação '+(idx+1));
  const restored=term.grades.length===1&&term.reported!==null?' A média do boletim ('+format(term.reported)+') voltará a valer.':'';
  openDialog(heading('Remover nota?')+'<p class="hint">'+label+' · '+format(item.value)+'. A média será recalculada.'+restored+'</p><div class="form-actions"><button class="secondary" type="button" data-back>Cancelar</button><button class="primary danger" type="button" id="confirm-delete">Remover nota</button></div>','[data-back]');
  $('#confirm-delete').onclick=()=>{
    commit(db=>{const term=db.records[id][t];term.grades=term.grades.filter(g=>g.id!==gradeId)});
    showSubject(id,t);announce('Nota removida.');
  };
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button');
  if(!el)return;
  if(el.hasAttribute('data-close'))closeDialog();
  else if(el.hasAttribute('data-back'))showSubject(selection.id,selection.t);
  else if(el.hasAttribute('data-subject'))showSubject(el.dataset.subject);
  else if(el.hasAttribute('data-term'))showSubject(selection.id,Number(el.dataset.term),'[data-term="'+el.dataset.term+'"]');
  else if(el.hasAttribute('data-goal'))goalForm();
  else if(el.hasAttribute('data-add-here'))gradeForm(selection.id,selection.t,null,true);
  else if(el.hasAttribute('data-edit'))gradeForm(selection.id,selection.t,el.dataset.edit,true);
  else if(el.hasAttribute('data-delete'))confirmDelete(el.dataset.delete);
  else if(el.hasAttribute('data-report'))reportForm();
  else if(el.hasAttribute('data-filter')){filter=el.dataset.filter;renderCards()}
  else if(el.hasAttribute('data-clear')){filter='all';$('#search').value='';renderCards()}
});
$('#new-grade').onclick=()=>gradeForm('MAT',defaultTerm('MAT'));
$('#search').addEventListener('input',renderCards);
dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog()});
window.addEventListener('hashchange',()=>{closeDialog();render();window.scrollTo(0,0)});
window.addEventListener('storage',e=>{if(e.key!==storageKey&&e.key!==null)return;state=readState()||initialState();render();if(dialog.open&&!body.querySelector('form')&&selection)showSubject(selection.id,selection.t)});
render();

