const {chromium,openStudio,errors}=require('./studio-test-page.cjs');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch();
 try{
  const p=await openStudio(browser,360,740,true);
  await p.click('#vdAcademy');
  await p.click('#routeWorkshops');await p.waitForSelector('#t-go',{state:'attached'});
  const ui=p.locator('#vdLearn');
  let count=0;
  for(const [id,total] of [['one',24],['two',100],['arr',50],['sound',100],['production',40],['mixing',50],['mastering',50],['remixing',50],['identity',50],['workflow',50]]){
   if(id!=='one')await ui.locator('#'+id).evaluate(el=>el.click());
   await p.waitForFunction(([id,total])=>{
    const root=document.getElementById('vdLearn').shadowRoot;
    return root.getElementById('lesson').length===total&&
     root.getElementById(({one:'t-go',sound:'sd-style',production:'pl-class',mixing:'mx-class',mastering:'ma-class',remixing:'rx-class',identity:'dna-class',workflow:'wf-class'})[id]||'lesson')!==null;
   },[id,total]);
   const report=await ui.evaluate((host,id)=>{
    const root=host.shadowRoot,q=k=>root.getElementById(k),main=root.querySelector('main');
    const errors=[],unique=new Set(),views={6:12,22:6,27:9,39:13,42:14,43:15,45:16,67:14,68:14,87:13,113:13};
    const check=n=>{
     const top=main.getBoundingClientRect().top;
     let end=top-2;
     for(const field of ['title','meaning','why','scene','objective','toWorkshop','primer','theory']){
      const node=q(field),rect=node.getBoundingClientRect();
      if(!rect.width||rect.top<end-1||node.closest('details:not([open])')&&field!=='primer')errors.push([n,field,'order or visibility']);
      end=rect.bottom;
     }
     for(const field of ['why','scene','objective']){
      const text=q(field).innerText;
      if(text.length<25||unique.has(text)||/undefined|\[object Object\]/.test(text))errors.push([n,field,text]);
      unique.add(text);
     }
     if(q('opening').scrollWidth>q('opening').clientWidth+1||q('why').getBoundingClientRect().top>=main.getBoundingClientRect().bottom)errors.push([n,'layout']);
     const chart={production:['pl-view',{1:1,4:3,19:2,43:2,50:3}],mixing:['mx-graph',{5:1}],mastering:['ma-view',{3:5,4:8,7:2,20:4,34:1,40:7}]}[id];
     if(chart){
      const [name,expected]=chart;
      if(q(name).selectedIndex<0||expected[n]!=null&&q(name).selectedIndex!==expected[n])errors.push([n,name,q(name).value]);
     }
     if(id==='workflow'||id==='identity'){
      const key=id==='identity'?'dna-view':'wf-view',a=q(key);
      const caption=q(key.replace('view','caption')).textContent;
      if(!caption||!a.getAttribute('aria-label')||/undefined|NaN/.test(caption))errors.push([n,key,caption])
     }
     if(id==='remixing'){
      const a=q('rx-shape'),input=q('rx-focus').querySelector('input'),old=input.value;
      const before=a.getAttribute('aria-label');
      input.value=old===input.min?input.max:input.min;input.oninput();
      if(a.getAttribute('aria-label')===before||/undefined|NaN/.test(before))errors.push([n,'remix',before]);
      input.value=old;input.oninput();
     }
     if(id==='sound'){
      if(views[n]!=null&&+q('sd-view').value!==views[n])errors.push([n,'diagram']);
      if(/NaN|undefined|Infinity/.test(q('sd-caption').textContent))errors.push([n,'units']);
     }
    };
    const menu=q('lesson');
    for(let i=0;i<menu.length;i++){
     main.scrollTop=main.scrollHeight;
     menu.selectedIndex=i;menu.onchange();check(i+1);
    }
    const styles=q('theory').querySelector('#sd-style,#pl-class,#mx-class,#ma-class,#rx-class,#dna-class,#wf-class');
    if(styles){
     const title=q('title').textContent;
     for(let i=1;i<styles.length;i++){
      styles.selectedIndex=i;styles.onchange();check(menu.length+i);
     }
     styles.selectedIndex=0;styles.onchange();
     if(q('title').textContent!==title)errors.push('return');
    }
    return {errors,count:unique.size/3}
   },id);
   assert.deepEqual(report.errors,[],id+' '+JSON.stringify(report.errors.slice(0,6)));
   count+=report.count;
   await ui.locator('#toWorkshop').click();
   assert.ok(await ui.locator('#theory').evaluate(el=>el.getRootNode().activeElement===el));
  }
  assert.equal(count,656);
  await ui.locator('#sound').evaluate(el=>el.click());
  await p.waitForSelector('#sd-style',{state:'attached'});
  await ui.locator('#lesson').selectOption('21');
  for(const index of [1,2,4,0]){
   await ui.locator('#mode').selectOption({index});
   assert.match(await ui.locator('#opening').innerText(),/Low Frequency Oscillator/);
   assert.ok(await ui.locator('#objective').isVisible());
  }
  assert.deepEqual(errors,[]);
  console.log(count,'lessons open with a definition, a distinct example and a goal before the workshop');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
