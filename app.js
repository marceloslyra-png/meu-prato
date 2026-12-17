const foods={
 'Pão francês':{kcal:270,p:9},'Ovo inteiro':{kcal:143,p:13},'Queijo muçarela':{kcal:300,p:22},
 'Arroz cozido':{kcal:130,p:2.7},'Feijão cozido':{kcal:76,p:4.8},'Frango grelhado':{kcal:165,p:31},
 'Carne bovina magra':{kcal:220,p:28},'Salada de folhas':{kcal:20,p:2},'Tomate':{kcal:18,p:.9},
 'Cenoura':{kcal:41,p:.9},'Pepino':{kcal:15,p:.7},'Azeite':{kcal:884,p:0},'Banana':{kcal:89,p:1.1},
 'Maçã':{kcal:52,p:.3},'Iogurte natural':{kcal:61,p:3.5}
};
const $=id=>document.getElementById(id); let meal=[];
Object.keys(foods).forEach(n=>{let o=document.createElement('option');o.textContent=n;$('food').appendChild(o)});
const today=new Date().toISOString().slice(0,10);$('date').value=localStorage.getItem('date')||today;
const savedGoal=JSON.parse(localStorage.getItem('goalSettings')||'null');if(savedGoal){Object.entries(savedGoal).forEach(([k,v])=>{if($(k))$(k).value=v})}
$('calcGoal').onclick=()=>{let s=$('sex').value==='M'?5:-161,bmr=10*Number($('weight').value)+6.25*Number($('height').value)-5*Number($('age').value)+s,tdee=bmr*Number($('activity').value),target=$('goal').value==='loss'?tdee*.85:tdee;let settings={sex:$('sex').value,age:$('age').value,weight:$('weight').value,height:$('height').value,activity:$('activity').value,goal:$('goal').value,target:Math.round(target)};localStorage.setItem('goalSettings',JSON.stringify(settings));$('goalText').textContent=($('goal').value==='loss'?'Indicação para emagrecimento: ':'Indicação para manutenção: ')+Math.round(target)+' kcal/dia';renderDay()};
$('photo').onchange=e=>{const f=e.target.files[0];if(f){$('preview').src=URL.createObjectURL(f);$('preview').hidden=false}};
function renderMeal(){ $('items').innerHTML='';let kcal=0;meal.forEach((x,i)=>{let v=x.g*foods[x.n].kcal/100;kcal+=v;let el=document.createElement('div');el.className='item';el.innerHTML=`<span>${x.n}<small>${x.g} g · ${Math.round(v)} kcal</small></span><button onclick="removeItem(${i})">Remover</button>`;$('items').appendChild(el)});$('mealTotal').textContent=Math.round(kcal)+' kcal'}
window.removeItem=i=>{meal.splice(i,1);renderMeal()};
$('add').onclick=()=>{let g=Number($('grams').value),n=$('food').value;if(g>0){meal.push({n,g});renderMeal()}};
function records(){return JSON.parse(localStorage.getItem('records_'+$('date').value)||'[]')}
function renderDay(){let rs=records(),k=0,p=0;$('history').innerHTML='';rs.forEach(r=>{k+=r.k;p+=r.p;let el=document.createElement('div');el.className='record';el.innerHTML=`<span>${r.name}<small>${r.items.map(x=>x.n+' '+x.g+'g').join(', ')}</small></span><strong>${Math.round(r.k)} kcal</strong>`;$('history').appendChild(el)});let gs=JSON.parse(localStorage.getItem('goalSettings')||'null'),target=gs?.target||0;$('goalKcal').textContent=target;$('dayKcal').textContent=Math.round(k);$('remainingKcal').textContent=Math.max(0,Math.round(target-k));$('dayProtein').textContent=p.toFixed(1);if(gs)$('goalText').textContent=(gs.goal==='loss'?'Indicação para emagrecimento: ':'Indicação para manutenção: ')+target+' kcal/dia'}
$('save').onclick=()=>{if(!meal.length)return alert('Adicione pelo menos um alimento.');let k=0,p=0;meal.forEach(x=>{k+=x.g*foods[x.n].kcal/100;p+=x.g*foods[x.n].p/100});let rs=records();rs.push({name:$('mealName').value,items:meal,k,p});localStorage.setItem('records_'+$('date').value,JSON.stringify(rs));meal=[];renderMeal();renderDay()};
$('date').onchange=()=>{localStorage.setItem('date',$('date').value);renderDay()};$('clear').onclick=()=>{if(confirm('Apagar todos os registros desta data?')){localStorage.removeItem('records_'+$('date').value);renderDay()}};
$('export').onclick=()=>{let backup={version:1,exportedAt:new Date().toISOString(),records:{}};for(let i=0;i<localStorage.length;i++){let k=localStorage.key(i);if(k.startsWith('records_'))backup.records[k]=JSON.parse(localStorage.getItem(k))}let blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='meu-prato-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('import').onchange=e=>{let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let b=JSON.parse(r.result);Object.entries(b.records||{}).forEach(([k,v])=>localStorage.setItem(k,JSON.stringify(v)));renderDay();alert('Backup importado com sucesso.')}catch(_){alert('Arquivo de backup inválido.')}};r.readAsText(f)};renderDay();
