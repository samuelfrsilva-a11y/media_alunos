/* Cálculos e dados do boletim. Os períodos vazios ficam fora das médias parciais. */
(function (root) {
  'use strict';
  const subjects = [
    ['MAT','Matemática','geometry',6.5,7,5,17],
    ['LPL','Língua Portuguesa','book',8.5,8,8,12],
    ['BIL','Biologia','leaf',7,8,4,5],
    ['FIS','Física','atom',7,8.5,3,1],
    ['HIS','História','columns',9,8,5,3],
    ['QUI','Química','flask',7,9.5,1,4],
    ['GEO','Geografia','globe',8,8,3,2],
    ['FIL','Filosofia','thought',6.5,8.5,5,3],
    ['SOC','Sociologia','people',7,6.5,3,3],
    ['ATE','Arte','palette',8.5,10,2,2],
    ['EFI','Educação Física','pulse',8,8.5,4,7],
    ['LEE','Espanhol','language',7.5,9.5,0,3],
    ['LEI','Inglês','language',7,10,2,1]
  ].map(([id,name,icon,first,second,absence1,absence2]) => ({id,name,icon,first,second,absence1,absence2}));
  const emptyTerm = (reported = null, absences = null) => ({reported,absences,grades:[]});
  function initialState() {
    return {version:1,goal:7,records:Object.fromEntries(subjects.map(s => [
      s.id,[emptyTerm(s.first,s.absence1),emptyTerm(s.second,s.absence2),emptyTerm()]
    ]))};
  }
  const validGrade = value => Number.isFinite(value) && value >= 0 && value <= 10;
  function isValidState(state) {
    return state?.version === 1 && validGrade(state.goal) && subjects.every(({id}) => {
      const terms = state.records?.[id];
      return Array.isArray(terms) && terms.length === 3 && terms.every(t =>
        t && (t.reported === null || validGrade(t.reported)) &&
        (t.absences === null || (Number.isInteger(t.absences) && t.absences >= 0)) &&
        Array.isArray(t.grades) && t.grades.every(g => g && typeof g.id === 'string' &&
        typeof g.name === 'string' && validGrade(g.value)));
    });
  }
  function mean(values) {
    const filled = values.filter(Number.isFinite);
    return filled.length ? filled.reduce((a,b) => a+b,0)/filled.length : null;
  }
  const termMean = term => term.grades.length ? mean(term.grades.map(g => g.value)) : term.reported;
  function summary(terms, goal) {
    const values = terms.map(termMean);
    const average = mean(values);
    const status = average === null ? 'empty' : average+1e-9 >= goal ? 'ok' : 'attention';
    return {values,average,status};
  }
  function overview(state) {
    const rows = subjects.map(s => summary(state.records[s.id],state.goal));
    return {average:mean(rows.map(r=>r.average)),terms:[0,1,2].map(t=>mean(rows.map(r=>r.values[t])))};
  }
  // Se há trimestres em aberto, a projeção distribui a meta entre eles por igual.
  function termTarget(values, goal, current) {
    const others = values.filter((v,i)=>i!==current && v!==null);
    return Math.max(0,(3*goal-others.reduce((a,b)=>a+b,0))/(3-others.length));
  }
  function nextGrade(grades, target) {
    return Math.max(0,target*(grades.length+1)-grades.reduce((total,g)=>total+g.value,0));
  }
  function parseGrade(raw) {
    const text=String(raw).trim();
    if (!/^\d{1,2}([.,]\d{1,2})?$/.test(text)) return null;
    const n=Number(text.replace(',','.'));
    return validGrade(n) ? n : null;
  }
  root.Pauta = {subjects,initialState,isValidState,mean,termMean,summary,overview,termTarget,nextGrade,parseGrade};
})(typeof window === 'undefined' ? globalThis : window);
