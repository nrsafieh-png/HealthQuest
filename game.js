'use strict';
const app=document.getElementById('app');
const key='healthquest.progress.v1';
let storageOK=true;
function load(){
  try{
    const raw=JSON.parse(localStorage.getItem(key)||'{}');
    return Object.fromEntries(HQ.filter(x=>Number.isInteger(raw?.[x.id])&&raw[x.id]>=0&&raw[x.id]<=x.q.length).map(x=>[x.id,raw[x.id]]));
  }catch(e){storageOK=false;return {};}
}
let best=load(),stage=null,index=0,score=0,pending=false;
function save(){try{localStorage.setItem(key,JSON.stringify(best));storageOK=true;}catch(e){storageOK=false;}}
function node(tag,txt='',cls='',parent=app){const e=document.createElement(tag);e.textContent=txt;if(cls)e.className=cls;parent.append(e);return e;}
function button(txt,fn,cls='',parent=app){const b=node('button',txt,cls,parent);b.type='button';b.addEventListener('click',fn);return b;}
function clear(color){app.replaceChildren();document.documentElement.style.setProperty('--c',color||'#17684e');window.scrollTo(0,0);}
function progress(parent,value,total,label){const box=node('div','','',parent);const row=node('div','','progress-label',box);node('span',label,'',row);node('strong',value+' / '+total,'',row);const bar=node('div','','bar',box);bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',label);bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax',String(total));bar.setAttribute('aria-valuenow',String(value));const fill=node('i','','',bar);fill.style.width=(total?100*value/total:0)+'%';return {bar,fill,row};}
function confirmLeave(){return !stage||!pending||window.confirm('العودة الآن لن تحفظ تقدم الأسئلة غير المكتملة. هل تريد المتابعة؟');}
function home(){stage=null;pending=false;clear();
 const hero=node('section','','hero');const intro=node('div','','',hero);node('div','الصحة العامة والتغذية','kicker',intro);node('h1','رحلة الصحة', '',intro);node('p','سبع مراحل تفاعلية لتختبر معلوماتك الصحية وتتعلم من كل إجابة.','',intro);node('div','🌿','hero-symbol',hero).setAttribute('aria-hidden','true');
 const done=Object.keys(best).length,total=Object.values(best).reduce((a,b)=>a+b,0),max=HQ.reduce((a,x)=>a+x.q.length,0);
 const stats=node('div','','stats');for(const [label,value] of [['المراحل المكتملة',done+' / '+HQ.length],['مجموع أفضل النقاط',total+' / '+max]]){const s=node('div','','stat',stats);node('span',label,'',s);node('strong',value,'',s);}
 const p=node('section','','progress-box');progress(p,done,HQ.length,'التقدم الكلي');
 node('h2','اختر مرحلة','section-title');const grid=node('section','','stage-grid');
 HQ.forEach(x=>{const b=button('',()=>start(x),'stage-card',grid);node('span',x.icon,'stage-icon',b).setAttribute('aria-hidden','true');node('strong',x.title,'',b);const bottom=node('div','','stage-bottom',b);node('small',x.id in best?'أفضل نتيجة: '+best[x.id]+'/'+x.q.length+' ⭐':x.q.length+' أسئلة','',bottom);node('small',x.id in best?'✓ مكتملة':'ابدأ  ←',x.id in best?'done':'',bottom);});
 const actions=node('div','','actions');node('small',storageOK?'يُحفظ أفضل تقدم على هذا المتصفح.':'الحفظ المحلي غير متاح، سيبقى التقدم خلال الجلسة فقط.','muted',actions);
 button('مسح التقدم',()=>{if(window.confirm('هل تريد مسح جميع نتائج المراحل؟')){best={};save();home();}},'quiet danger',actions);
}
function start(x){stage=x;index=0;score=0;pending=true;ask();}
function shuffle(values){const a=[...values];for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]];}return a;}
function sourceLink(id,parent){const ref=HQ_SOURCES[id];if(!ref)return;const a=node('a','المصدر: '+ref[0],'source-link',parent);a.href=ref[1];a.target='_blank';a.rel='noopener noreferrer';}
function ask(){clear(stage.color);const [question,opts,why,ref]=stage.q[index];const wrap=node('div','','quiz-wrap');button('← العودة للمراحل',()=>{if(confirmLeave())home();},'back',wrap);const panel=node('section','','panel',wrap);const title=node('div','','quiz-title',panel);node('span',stage.icon,'stage-icon',title);node('h2',stage.title,'',title);const meter=progress(panel,index,stage.q.length,'الأسئلة المجاب عنها');node('p','السؤال '+(index+1)+' من '+stage.q.length,'muted',panel);node('h3',question,'question',panel);
 const list=node('div','','answers',panel);const order=shuffle(opts);let answered=false;
 const buttons=order.map(o=>button(o,()=>answer(o),'option',list));
 function answer(o){if(answered)return;answered=true;const correct=o===opts[0];if(correct)score++;buttons.forEach((b,j)=>{b.disabled=true;if(order[j]===opts[0]){b.classList.add('ok');b.textContent='✓ '+order[j];}else if(order[j]===o){b.classList.add('no');b.textContent='✕ '+order[j];}});
 meter.bar.setAttribute('aria-valuenow',String(index+1));meter.fill.style.width=(100*(index+1)/stage.q.length)+'%';meter.row.lastElementChild.textContent=(index+1)+' / '+stage.q.length;
 const feedback=node('div','','why',panel);feedback.setAttribute('role','status');node('p',(correct?'إجابة صحيحة! ':'إجابة غير صحيحة. ')+why,'',feedback);sourceLink(ref,feedback);
 button(index+1===stage.q.length?'عرض النتيجة':'السؤال التالي',()=>{index++;if(index<stage.q.length)ask();else end();},'main',panel).focus();
 }
}
function end(){pending=false;best[stage.id]=Math.max(score,best[stage.id]??0);save();clear(stage.color);const wrap=node('div','','quiz-wrap');const panel=node('section','','panel result',wrap);node('div',score>=6?'🏆':score>=4?'⭐':'🌱','badge-symbol',panel);node('h2',score>=6?'إنجاز رائع!':score>=4?'أداء جيد!':'فرصة لتتعلم أكثر!','',panel);node('h1',score+' / '+stage.q.length,'',panel);node('p','أفضل نتيجة في المرحلة: '+best[stage.id]+' / '+stage.q.length,'muted',panel);progress(panel,stage.q.length,stage.q.length,'اكتمال المرحلة');node('p',stage.tip,'why',panel);if(Object.keys(best).length===HQ.length)node('p','🏅 أكملت رحلة الصحة بجميع مراحلها!','done',panel);button('العودة للمراحل',home,'main',panel);button('إعادة المرحلة',()=>start(stage),'secondary',panel);}
function sources(){if(!confirmLeave())return;stage=null;pending=false;clear();const wrap=node('div','','quiz-wrap');button('← العودة للمراحل',home,'back',wrap);const panel=node('section','','panel',wrap);node('h1','المراجع العلمية','',panel);node('p','تظهر الإحالة المناسبة بعد كل إجابة. الروابط أدناه تقود إلى الجهات المرجعية.','',panel);const list=node('ul','','refs',panel);for(const [name,url] of Object.values(HQ_SOURCES)){const li=node('li','','',list);const a=node('a',name,'',li);a.href=url;a.target='_blank';a.rel='noopener noreferrer';}}
document.getElementById('brand').addEventListener('click',()=>{if(confirmLeave())home();});
document.getElementById('resources').addEventListener('click',sources);
home();
