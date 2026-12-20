// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='mergeStates,saveState,get state(){return state},commit,openPostInComposer,attach:setupDC'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function twoWindows(browser,localFile,source,action){
 for(const web of [false,true]){
  const context=await browser.newContext({viewport:{width:1280,height:940}})
  try{
   const target=web?'https://offline.invalid/example/index.html':localFile
   await context.route(/^https?:/,route=>route.request().url().split('?')[0]===target?route.fulfill({contentType:'text/html',body:source}):route.abort())
   const a=await context.newPage(),b=await context.newPage()
   for(const p of [a,b]){
    p.setDefaultTimeout(5800)
    p.on('dialog',d=>d.accept())
    await p.goto(target);await p.waitForTimeout(325)
   }
   const token='Synchronprobe841'
   const [menu,control]=await action(a,b,token)
   await b.bringToFront()
   await b.waitForFunction(t=>document.body.innerText.includes(t)||[...document.querySelectorAll('input,textarea')].some(e=>e.value===t),token)
   if(control==='#btnExpMd')await b.locator('[data-rec]').filter({hasText:token}).click()
   if(menu)await b.click(menu)
   const [file]=await Promise.all([b.waitForEvent('download'),b.click(control)])
   const data=fs.readFileSync(await file.path(),'utf8')
   assert.ok(data.includes(token),'Empfangener Inhalt fehlt im Export')
   if(control==='#io-exp')assert.doesNotMatch(data,/secretNote|secretIniBonus|SL-Detail/)
   console.log(web?'Gemeinsamer Testursprung OK':'Lokale Datei OK')
  }finally{await context.close()}
 }
}

const fileAction=async(a,b,token)=>{
  await b.click('[data-view=pipeline]')
  await a.click('#btn-new-post');await a.fill('#f-title',token);await a.fill('#f-content',token)
  await a.fill('#f-date','2026-12-19');await a.click('#comp-save')
  return ['[data-view=analytics]','#exp-json']
}
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  p.on('dialog',d=>d.dismiss())
  if(profile==='absent')await p.addInitScript(()=>{
    Object.defineProperty(window,'toolManager',{value:undefined})
    Object.defineProperty(document,'modelContext',{value:undefined})
  })
  if(['draft','chrome','both'].includes(profile))await p.addInitScript(mode=>{
    // Testdoubles für die beiden Plattformprofile, niemals in der Anwendung
    window.registered=[]
    if(mode!=='chrome')Object.defineProperty(window,'toolManager',{value:{registerTool:t=>registered.push(['draft',t])}})
    if(mode!=='draft')Object.defineProperty(document,'modelContext',{value:{registerTool:t=>registered.push(['chrome',t])}})
  },profile)
  await p.goto(url);await p.waitForTimeout(150)
  assert.ok(await p.evaluate(()=>!!window.testApi),errors.join('\n'))
  return p
 }
 try{
 {
  const ui=await page()
  const icon=async name=>{
   const button=ui.getByRole('button',{name,exact:true})
   assert.equal(await button.locator('svg').getAttribute('width'),'20')
   await button.press('Enter')
  }

  await ui.click('[data-view=pipeline]')
  const post=id=>ui.evaluate(id=>JSON.stringify(testApi.state.posts.find(p=>p.id===id)),id)
  const drag=async id=>ui.dragAndDrop('.k-card[data-post-id='+id+']','.k-col[data-status=geplant]')
  await drag('p_demo_3')
  assert.match(await ui.innerText('#toast'),/Review.*Freigabe/)
  assert.equal(JSON.parse(await post('p_demo_3')).status,'review')
  const before=await post('p_demo_2')
  await drag('p_demo_2');assert.match(await ui.innerText('#toast'),/Bleibt im Review.*Freigabe/)
  assert.equal(await post('p_demo_2'),before)
  await icon('Rückgängig')
  assert.equal(JSON.parse(await post('p_demo_3')).status,'entwurf')
  await icon('Wiederholen')
  assert.equal(JSON.parse(await post('p_demo_3')).status,'review')
  await ui.setViewportSize({width:320,height:820})
  await ui.press('.k-card[data-post-id=p_demo_2]','Enter')
  const original=await post('p_demo_2')
  await ui.selectOption('#f-status','geplant');await ui.press('#comp-save','Enter')
  assert.match(await ui.innerText('#toast'),/Bleibt im Review.*Freigabe/)
  assert.equal(await post('p_demo_2'),original)
  assert.equal(await ui.inputValue('#f-status'),'review')
  const box=await ui.locator('#toast').boundingBox()
  assert.ok(box.x>=0&&box.x+box.width<=320)
  await ui.selectOption('#f-status','approved');await ui.click('#comp-save')
  await ui.selectOption('#f-status','geplant');await ui.click('#comp-save')
  assert.equal(JSON.parse(await post('p_demo_2')).status,'geplant')
  await ui.fill('#f-title','Neue Version');await ui.click('#comp-save')
  assert.match(await ui.innerText('#toast'),/Review.*Freigabe/)
  assert.equal(JSON.parse(await post('p_demo_2')).status,'review')
  await ui.context().close()
 }
 await twoWindows(browser,url,src,fileAction)
 {
  const leader=await page('rtc'),visitor=await page('rtc')

  for(const tab of [leader,visitor]){
   await tab.setViewportSize({width:320,height:820})
   await tab.click('#btn-collab');await tab.fill('#c-ice','')
   assert.match(await tab.textContent('#rtcProgress'),/Nicht verbunden/)
   assert.ok(await tab.isDisabled('#rtcDisconnect'))
  }
  const local=async tab=>assert.match(await tab.innerText("#c-status-box"),/^Lokaler Raum/)
  for(const tab of [leader,visitor])await local(tab)
  await visitor.fill('#rtc-sdp','{}');await visitor.click('#rtc-answer')
  await visitor.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.includes('vollständige Angebot'))
  for(let i=0;i<2;i++){
   await leader.click('#rtc-offer');await leader.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Angebot bereit'))
   await visitor.fill('#rtc-sdp',await leader.inputValue('#rtc-sdp'))
   await visitor.click('#rtc-answer');await visitor.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Antwort bereit'))
   for(const tab of [leader,visitor])await local(tab)
   await leader.fill('#rtc-sdp',await visitor.inputValue('#rtc-sdp'));await leader.click('#rtc-accept')
   await leader.waitForFunction(()=>/aufgebaut|Nachrichtenkanal offen/.test(document.querySelector('#rtcProgress').innerText))
   for(const tab of [leader,visitor]){
    await local(tab)
    if(engine==='chromium')await tab.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Nachrichtenkanal offen'))
    assert.equal(await tab.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true)
   }
   await leader.click('#rtcDisconnect')
   if(engine==='webkit'&&await visitor.isEnabled('#rtcDisconnect'))await visitor.click('#rtcDisconnect')
   for(const tab of [leader,visitor]){
    await tab.waitForFunction(()=>document.querySelector('#rtcProgress').textContent.startsWith('Nicht verbunden'))
    await local(tab)
   }
  }
  console.log('Lokaler Raum und zwei Verbindungsversuche OK')
  await visitor.context().close();await leader.context().close()
 }
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 const localDay=await page()
 await localDay.clock.setFixedTime(new Date('2027-01-01T00:01:00+01:00'))
 await localDay.setViewportSize({width:320,height:820})
 await localDay.click('#cal-today')
 assert.equal(await localDay.locator('.today').getAttribute('data-date'),'2027-01-01')
 assert.equal(await localDay.locator('.today .day-pick').innerText().then(s=>parseInt(s)) ,1)
 await localDay.click('[data-pick="2027-01-31"]')
 await localDay.click('#cal-next')
 assert.equal(await localDay.innerText('#cal-label'),'Februar 2027')
 await localDay.click('#cal-today');await localDay.click('#dayList [data-add-date]')
 assert.equal(await localDay.inputValue('#f-date'),'2027-01-01')
 await localDay.context().close()
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.setViewportSize({width:320,height:840})
 assert.ok(await p.evaluate(()=>document.querySelector('.nav').offsetHeight<210))
 await p.setViewportSize({width:1280,height:840})
 await p.keyboard.press('Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 const expected={"get_calendar_summary": ["posts", "approved"], "create_draft_post": ["requested"]}
 const absent=await page('absent')
 assert.equal(await absent.evaluate(()=>!!window.toolManager||!!document.modelContext),false)
 await absent.context().close()
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    const data=[]
    for(const [kind,x] of registered){
      const props=kind==='draft'?x.naturalLanguageProperties:x
      const input=x.name==='check_json'?{json:'{"private":"SYNTHETIC_1729"}'}:{}
      const value=await x.execute(input)
      data.push({kind,name:x.name,props:JSON.parse(JSON.stringify(props)),value})
      if(x.name==='check_json'&&(await x.execute({json:'{'})).valid!==false)throw Error('JSON')
    }
    return data
  })
  assert.deepEqual(results.map(x=>x.name).sort(),Object.keys(expected).sort())
  for(const {kind,name,props,value} of results){
   assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(props.description.length)
   const {inputSchema:input,outputSchema:output}=props
   assert.equal(input.type,'object');assert.equal(input.additionalProperties,false)
   assert.deepEqual(input.required,name==='check_json'?['json']:[])
   assert.deepEqual(Object.keys(input.properties),input.required)
   assert.equal(output.type,'object');assert.equal(output.additionalProperties,false)
   assert.deepEqual(Object.keys(output.properties).sort(),[...expected[name]].sort())
   assert.deepEqual(output.required.sort(),[...expected[name]].sort())
   assert.deepEqual(Object.keys(value).sort(),[...expected[name]].sort())
   for(const key of expected[name]){
    const flag=key==='requested'||key==='valid'
    assert.equal(output.properties[key].type,flag?'boolean':'integer')
    if(flag)assert.equal(value[key],key==='valid')
    else assert.ok(Number.isSafeInteger(value[key])&&value[key]>=0)
   }
   assert.equal(props.annotations.readOnlyHint,!('requested' in value))
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
 await p.setViewportSize({width:320,height:840})
 assert.ok(await p.evaluate(()=>{
   const grid=document.querySelector('.month-grid,.cal-grid')
   return grid.scrollWidth<=grid.clientWidth+1&&grid.parentElement.scrollWidth<=grid.parentElement.clientWidth+1
 }))
 for(const width of [320,390]){
  await p.setViewportSize({width,height:820})
  const count=await p.locator('.day-pick').count()
  assert.equal(count,42)
  assert.ok(await p.locator('.day-pick').nth(6).evaluate(el=>el.getBoundingClientRect().right<=innerWidth))
  const day=p.locator('.day-pick:has(span)').first()
  await day.click()
  const date=await day.getAttribute('data-pick')
  await p.locator('[data-day-post]').first().press('Enter')
  assert.equal(await val('#f-date'),date)
  await click('[data-view=calendar]');await day.click()
  await p.click('#dayList [data-add-date]')
  assert.equal(await val('#f-date'),date)
  assert.equal(await val('#f-title'),'')
  await click('[data-view=calendar]')
 }
 await p.setViewportSize({width:1366,height:840})
 for(const [view,query,key] of [['calendar','.cal-item','Enter'],['pipeline','.k-card','Space']]){
  await click('[data-view='+view+']')
  const card=p.locator(query).first()
  assert.match(await card.ariaSnapshot(),/button .*Beitrag bearbeiten/)
  const id=await card.getAttribute('data-post-id')
  await card.press(key)
  assert.equal(await val('#f-title'),await p.evaluate(id=>testApi.state.posts.find(x=>x.id===id).title,id))
 }
 await p.setViewportSize({width:320,height:840})
 await click('[data-view=composer]')
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.setViewportSize({width:1280,height:840})
 const drafts=await page()
 await drafts.click('#btn-new-post');await drafts.fill('#f-content','Ungesichert')
 await drafts.click('#comp-reset');assert.equal(await drafts.inputValue('#f-content'),'Ungesichert')
 await drafts.click('[data-view=library]')
 const pic=await drafts.evaluate(()=>document.createElement('canvas').toDataURL().split(',')[1])
 await drafts.setInputFiles('#lib-upload',{name:'Probe.png',mimeType:'image/png',buffer:Buffer.from(pic,'base64')})
 const remove=drafts.getByRole('button',{name:'Bild löschen · Probe.png'})
 await remove.press('Enter');assert.equal(await remove.count(),1)
 drafts.removeAllListeners('dialog');drafts.on('dialog',d=>d.accept())
 await remove.click();assert.equal(await remove.count(),0)
 await drafts.setInputFiles('#lib-upload',{name:'Version.png',mimeType:'image/png',buffer:Buffer.from(pic,'base64')})
 const historical=drafts.getByRole('button',{name:'Bild löschen · Version.png'})
 await historical.waitFor()
 const media=await historical.getAttribute('data-del-media')
 await drafts.evaluate(media=>{
  const a=testApi
  a.commit(s=>s.posts[0].mediaId=media)
  a.commit(s=>s.posts[0].status='approved')
  a.commit(s=>s.posts[0].mediaId='')
 },media)
 await historical.click()
 assert.equal(await historical.count(),1)
 await drafts.click('[data-view=analytics]')
 const pending=drafts.waitForEvent('download');await drafts.click('#exp-json')
 const backup=JSON.parse(fs.readFileSync(await (await pending).path(),'utf8'))
 assert.ok(backup.posts[0].history.some(v=>v.mediaId===media&&v.approval))
 assert.ok(backup.media.some(v=>v.id===media&&v.dataUrl))
 await drafts.context().close()
 const stale=await page()
 await stale.evaluate(()=>{const a=testApi;a.openPostInComposer(a.state.posts[0].id);a.commit(s=>s.posts.shift())})
 await stale.fill('#f-title','Bleibt erhalten')
 await stale.click('#variants')
 assert.equal(await stale.inputValue('#f-title'),'Bleibt erhalten')
 await stale.context().close()
 const source=await page()
 await source.click('#btn-new-post');await source.fill('#f-title','Linkprobe');await source.fill('#f-content','Nur Text')
 await source.click('#comp-save');await source.click('#btn-collab');await source.click('#btn-share-url')
 await source.waitForFunction(()=>document.querySelector('#share-url-out').value.includes('#snap='))
 const share=await source.inputValue('#share-url-out')
 for(const accept of [false,true]){
   const receiver=await page()
   await receiver.goto('about:blank')
   receiver.removeAllListeners('dialog')
   receiver.on('dialog',d=>accept?d.accept():d.dismiss())
   await receiver.goto(share)
   await receiver.waitForFunction(()=>!location.hash)
   await receiver.reload();await receiver.waitForTimeout(300)
   assert.equal(await receiver.evaluate(()=>testApi.state.posts.some(x=>x.title==='Linkprobe')),accept)
   await receiver.context().close()
 }
 await source.context().close()
 await click('#btn-new-post');await fill('#f-title','Kampagne');await fill('#f-content','Text');await click('#variants')
 const variants=await p.evaluate(()=>testApi.state.posts.filter(x=>x.title==='Kampagne').map(x=>x.id))
 assert.equal(variants.length,4)
 for(const id of variants.slice(0,2)){await p.evaluate(id=>testApi.openPostInComposer(id),id);await p.selectOption('#f-status','approved');await click('#comp-save')}
 await p.evaluate(id=>testApi.commit(s=>s.posts.find(x=>x.id===id).mediaId='image'),variants[0])
 assert.deepEqual(await p.evaluate(()=>testApi.state.posts.filter(x=>x.title==='Kampagne').slice(0,2).map(x=>x.status)),['review','approved'])
 const conflict=await p.evaluate(id=>{
   const a=testApi,get=()=>a.state.posts.find(x=>x.id===id)
   a.commit(()=>get().status='approved')
   const original=structuredClone(get())
   a.commit(()=>get().title='Neuer Titel')
   const mine=get(),parallel={...mine,title:'Andere Fassung',versionId:'parallel',updatedAt:mine.updatedAt+1,
      history:[...original.history,{...mine.history.at(-1),title:'Andere Fassung',id:'version-b',versionId:'parallel'}]}
   a.mergeStates({posts:[parallel]});a.mergeStates({posts:[parallel]})
   const h=get().history
   return [h.at(-3).title,h.at(-3).channel===original.channel,h.at(-3).approval.versionId===original.versionId,h.slice(-2).map(x=>x.title).sort(),get().status]
 },variants[2])
 assert.deepEqual(conflict,['Kampagne',true,true,['Andere Fassung','Neuer Titel'],'review'])
 await fill('#comment-input','Review');await click('#btn-add-comment')
 await p.waitForFunction(()=>document.querySelector('#localStatus').textContent==='Lokal gespeichert')
 await p.reload();await p.waitForFunction(()=>testApi.state.posts.some(x=>x.comments?.some(c=>c.text==='Review')))

 await p.evaluate(id=>testApi.commit(s=>Object.assign(s.posts.find(x=>x.id===id),{scheduledDate:'2026-03-26',scheduledTime:'08:15',status:'geplant'})),variants[1])
 await click('[data-view=analytics]')
 const exports={}
 for(const kind of ['json','csv','ics']){
   const dl=p.waitForEvent('download');await click('#exp-'+kind)
   exports[kind]=fs.readFileSync(await (await dl).path(),'utf8')
 }
 const scheduled=JSON.parse(exports.json).posts.find(x=>x.id===variants[1])
 assert.equal(scheduled.status,'geplant');assert.equal(scheduled.scheduledTime,'08:15')
 assert.match(exports.csv,/"geplant";"2026-03-26";"08:15"/)
 assert.match(exports.ics,/DTSTART:20260326T081500/)
 const long='Serie, Titel; '+ 'ÖÄÜ🎲'.repeat(38)
 await p.evaluate(({id,long})=>testApi.commit(s=>{s.posts.find(x=>x.id===id).title=long}),{id:variants[1],long})
 const series=p.waitForEvent('download');await click('#exp-ics')
 const text=fs.readFileSync(await (await series).path(),'utf8')
 assert.ok(text.includes('\r\n ')&&text.split('\r\n').every(l=>Buffer.byteLength(l)<=75))
 assert.ok(text.replace(/\r\n /g,'').includes('SUMMARY:'+long.replace(',','\\,').replace(';','\\;')))
 const imported=await page()
 await imported.setInputFiles('#imp-json',{name:'Export.json',mimeType:'application/json',buffer:Buffer.from(exports.json)})
 await imported.waitForFunction(id=>testApi.state.posts.find(x=>x.id===id)?.status==='geplant',variants[1])

 if(engine==='chromium'){
  const host=await page('rtc'),guest=await page('rtc')
  const connect=async()=>{
   for(const [p,init] of [[host,true],[guest,false]])await p.evaluate(init=>{
    const pc=window.peer=new RTCPeerConnection({iceServers:[]})
    const attach=ch=>{window.link=ch;window.packets=[];ch.addEventListener('message',e=>packets.push(e.data));testApi.attach(ch)}
    if(init)attach(pc.createDataChannel('offline'));else pc.ondatachannel=e=>attach(e.channel)
    window.negotiate=async desc=>{
     if(desc)await pc.setRemoteDescription(desc)
     await pc.setLocalDescription(desc?await pc.createAnswer():await pc.createOffer())
     if(pc.iceGatheringState!=='complete')await new Promise(r=>pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()})
     return pc.localDescription.toJSON()
    }
   },init)
   const offer=await host.evaluate(()=>negotiate()),answer=await guest.evaluate(d=>negotiate(d),offer)
   await host.evaluate(d=>peer.setRemoteDescription(d),answer)
   for(const p of [host,guest])await p.waitForFunction(()=>window.link?.readyState==='open')
  }
  await connect()
  await host.evaluate(()=>link.send('{'))
  await host.waitForTimeout(140)
  await host.evaluate(()=>testApi.commit(s=>s.posts.push({...s.posts[0],id:"fixture",updatedAt:Date.now()})))
  await guest.waitForFunction(()=>testApi.state.posts.some(x=>x.id==="fixture"))
  await host.evaluate(()=>testApi.commit(s=>s.media.push({id:'big',name:'Test',dataUrl:'data:image/png;base64,'+'A'.repeat(310000)})))
  await guest.waitForFunction(()=>testApi.state.media.some(m=>m.id==='big'&&m.dataUrl.length>310000))
  await host.evaluate(()=>link.close());await guest.waitForFunction(()=>link.readyState==='closed')
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
  await connect()
  await guest.waitForFunction(()=>packets.length>0)
  for(const p of [host,guest])await p.evaluate(()=>peer.close())
 }

 if(engine==='chromium')for(const network of ['tabs','rtc']){
  const host=await page(network),guest=await page(network,network==='tabs'?host.context():undefined)
  host.removeAllListeners('dialog');host.on('dialog',d=>d.accept())
  const connect=async()=>{
   for(const [p,init] of [[host,true],[guest,false]])await p.evaluate(init=>{
    const pc=window.peer=new RTCPeerConnection({iceServers:[]})
    const attach=ch=>{window.link=ch;window.packets=[];ch.addEventListener('message',e=>packets.push(e.data));testApi.attach(ch)}
    if(init)attach(pc.createDataChannel('offline'));else pc.ondatachannel=e=>attach(e.channel)
    window.negotiate=async desc=>{
     if(desc)await pc.setRemoteDescription(desc)
     await pc.setLocalDescription(desc?await pc.createAnswer():await pc.createOffer())
     if(pc.iceGatheringState!=='complete')await new Promise(r=>pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')r()})
     return pc.localDescription.toJSON()
    }
   },init)
   const offer=await host.evaluate(()=>negotiate()),answer=await guest.evaluate(d=>negotiate(d),offer)
   await host.evaluate(d=>peer.setRemoteDescription(d),answer)
   for(const p of [host,guest])await p.waitForFunction(()=>window.link?.readyState==='open')
  }
  if(network==='rtc')await connect()
  const editRow=t=>t.evaluate(()=>testApi.openPostInComposer('p_demo_1'))
  const checkBoth=t=>t.waitForFunction(()=>testApi.state.posts.some(r=>r.id==='p_demo_1'&&r.title==='Gemeinsamer Titel'&&r.content==='Neuer Inhalt'))
  for(const t of [host,guest])await editRow(t)
  await host.fill('#f-title','Gemeinsamer Titel');await host.click('#comp-save')
  await guest.waitForFunction(()=>testApi.state.posts.some(r=>r.id==='p_demo_1'&&r.title==='Gemeinsamer Titel'))
  await guest.fill('#f-content','Neuer Inhalt');await guest.click('#comp-save')
  for(const t of [host,guest]){await checkBoth(t);await editRow(t)}
  await host.fill('#f-title','Links');await guest.fill('#f-title','Rechts')
  await host.click('#comp-save');await guest.click('#comp-save')
  for(const t of [host,guest])await t.waitForSelector('[data-resolve=title]')
  await host.locator('[data-resolve=title]').filter({hasText:'Links'}).click()
  for(const t of [host,guest])await t.waitForFunction(()=>testApi.state.posts.some(r=>r.id==='p_demo_1'&&r.title==='Links'&&r.content==='Neuer Inhalt')&&!document.querySelector('[data-resolve=title]'))
  const write=(tab,id)=>tab.evaluate(id=>{
    const fn=s=>{
      const list=s.posts
      const old=list.find(x=>x.id===id)
      const update={id,title:'Änderung '+id,updatedAt:Math.max((old?.updatedAt||0)+1,Date.now())}
      if(old)Object.assign(old,update)
      else list.push({...structuredClone(list[0]),...update})
    }
    testApi.commit(fn)
  },id)
  const remove=id=>host.evaluate(id=>{testApi.openPostInComposer(id);document.querySelector("#comp-delete").click()},id)
  const wait=(tab,id)=>tab.waitForFunction(id=>testApi.state.posts.some(x=>x.id===id),id)
  const exists=(tab,id)=>tab.evaluate(id=>testApi.state.posts.some(x=>x.id===id),id)
  await write(host,'gone');await wait(guest,'gone')
  const old=await guest.evaluate(()=>structuredClone(testApi.state))
  await remove('gone');await guest.waitForTimeout(300)
  await write(guest,'other');await wait(host,'other')
  const bad=[await exists(host,'gone'),await exists(guest,'gone')]
  console.log('Reproduktion',network,JSON.stringify(bad))
  assert.deepEqual(bad,[false,false])
  await host.evaluate(s=>testApi.mergeStates(s),old)
  assert.equal(await exists(host,'gone'),false)
  if(network==='rtc'){
   await write(host,'conflict');await wait(guest,'conflict')
   for(const t of [host,guest])await t.evaluate(()=>peer.close())
   await guest.waitForFunction(()=>link.readyState==='closed')
   await remove('conflict');await write(guest,'conflict')
   await connect()
   await guest.waitForFunction(()=>!testApi.state.posts.some(x=>x.id==='conflict'))
   await guest.waitForSelector('#syncConflicts')
   for(const t of [host,guest])await t.evaluate(()=>peer.close())
  }
  await host.waitForTimeout(380)
  for(const t of [host,guest]){
   await t.reload();await wait(t,'other');assert.equal(await exists(t,'gone'),false)
   if(network==='rtc')assert.equal(await exists(t,'conflict'),false)
  }
  if(network==='rtc')await guest.waitForSelector('#syncConflicts')
  await host.context().close();if(network==='rtc')await guest.context().close()
 }

 // Testdoubles for both storage backends, scoped to this temporary page.
 const denied=await page()
 await denied.evaluate(async()=>{
   const fail=()=>{throw new DOMException('Test','QuotaExceededError')}
   IDBDatabase.prototype.transaction=fail
   Storage.prototype.setItem=fail
   await testApi.saveState(testApi.state)
 })
 assert.ok(await denied.isVisible('#writeProblem'))
 assert.doesNotMatch(await denied.locator('body').innerText(),/Lokal gespeichert/)
 await denied.context().close()
 assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
 console.log(engine,'OK')
 }finally{await browser.close()}
}
;(async()=>{try{for(const engine of (process.argv.slice(2).length?process.argv.slice(2):['chromium','webkit']))await main(engine)}finally{fs.rmSync(dir,{recursive:true,force:true})}})().catch(e=>{console.error(e);process.exitCode=1})
