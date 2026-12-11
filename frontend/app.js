const api=new URL('/api/apps/',location.href);
api.port=location.port==='8766'?'8765':'8000';
const result=document.querySelector('#resultado'),run=document.querySelector('#testar'),copy=document.querySelector('#copiar');
let report='';
async function check(label,path,describe){
  let message;
  try{
    const response=await fetch(new URL(path,api),{credentials:'include',cache:'no-store',signal:AbortSignal.timeout(20000)});
    const json=response.headers.get('content-type')?.includes('application/json');
    const data=json?await response.json():null;
    const detail=response.ok&&json?describe(data):typeof data?.detail==='string'?data.detail:json?'Verifique o registro do módulo.':'Resposta sem JSON.';
    message='HTTP '+response.status+' · '+detail;
  }catch(error){message='Falha de comunicação · '+error.message;}
  const box=document.createElement('article'),title=document.createElement('h2'),body=document.createElement('p');
  title.textContent=label;body.textContent=message;box.append(title,body);result.append(box);
  report+='\n'+label+' — '+message;
}
async function test(){
  run.disabled=true;copy.disabled=true;result.replaceChildren();document.querySelector('#mensagem').textContent='';
  report='Suporte Tribo · '+new Date().toISOString();
  try{
    await check('Ambiente','service-system.diagnostics/diagnostico',d=>[d.ambiente,d.sistema,d.release,d.edicao?.perfil,d.edicao?.versao].filter(Boolean).join(' · '));
    await check('Conta do gestor','service-workspace.files/home',d=>'Pasta pessoal: '+d.path);
    await check('Início','service-workspace.files/pastas',d=>Array.isArray(d)?d.length+' itens retornados.':'Formato inesperado da listagem.');
  }finally{run.disabled=false;copy.disabled=false;}
}
run.onclick=test;
copy.onclick=async()=>{try{await navigator.clipboard.writeText(report);document.querySelector('#mensagem').textContent='Diagnóstico copiado.';}catch{document.querySelector('#mensagem').textContent=report;}};
test();
