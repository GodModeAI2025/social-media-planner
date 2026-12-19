// Playwright. Isolierte Browserkontexte, ausschließlich synthetische Daten.
const assert=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{pathToFileURL}=require('node:url')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'offline-test-')),src=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8'),file=path.join(dir,'index.html'),url=pathToFileURL(file).href
const errors=[],requests=[]
const hooks='saveState,get state(){return state},commit,openPostInComposer,attach:setupDC'
const cut=src.lastIndexOf('})();',src.indexOf('// Native Schaltflächen')-1)
assert.ok(cut>0)
fs.writeFileSync(file,src.slice(0,cut)+'\nwindow.testApi={'+hooks+'};\n'+src.slice(cut))
async function main(engine){
 const browser=await pw[engine].launch(engine==='chromium'?{executablePath:process.env.CHROMIUM_PATH}:{})
 async function page(profile='',context){
  const c=context||await browser.newContext({offline:engine==='chromium'&&profile!=='rtc',timezoneId:'Europe/Berlin'})
  await c.route(/^https?:/,r=>r.abort())
  const p=await c.newPage();p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(String(e)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
  p.on('dialog',d=>d.dismiss())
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
 const p=await page(),click=s=>p.locator(s).click(),fill=(s,v)=>p.locator(s).fill(v),val=s=>p.inputValue(s),txt=s=>p.locator(s).textContent()
 for(const width of [320,390,768,1280]){
  await p.setViewportSize({width,height:860});await p.emulateMedia({colorScheme:width%3?'dark':'light'})
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Breite '+width)
 }
 await p.setViewportSize({width:320,height:840})
 assert.ok(await p.evaluate(()=>document.querySelector('.nav').offsetHeight<210))
 await p.setViewportSize({width:1280,height:840})
 await p.keyboard.press('Tab');assert.notEqual(await p.evaluate(()=>document.activeElement.tagName),'BODY')
 for(const profile of ['both','draft','chrome']){
  const t=await page(profile),results=await t.evaluate(async()=>{
    let data=[]
    for(const [kind,x] of registered){
      const schema=(kind==='draft'?x.naturalLanguageProperties:x).inputSchema
      data.push([kind,x.name,schema.type,await x.execute({json:'{"demo":1}'})])
    }
    return data
  })
  assert.equal(results.length,2)
  assert.equal(new Set(results.map(r=>r[1])).size,results.length)
  for(const [kind,name,type,result] of results){
   assert.equal(type,'object');assert.equal(kind,profile==='chrome'?'chrome':'draft')
   assert.ok(result&&Object.values(result).every(v=>['number','boolean'].includes(typeof v)),name)
  }
  await t.context().close()
 }
 await p.emulateMedia({colorScheme:'light'})
 await p.setViewportSize({width:320,height:840})
 assert.ok(await p.evaluate(()=>{
   const grid=document.querySelector('.month-grid,.cal-grid')
   return grid.scrollWidth<=grid.clientWidth+1&&grid.parentElement.scrollWidth>grid.parentElement.clientWidth
 }))
 await click('[data-view=composer]')
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.setViewportSize({width:1280,height:840})
 await click('#btn-new-post');await fill('#f-title','Kampagne');await fill('#f-content','Text');await click('#variants')
 const variants=await p.evaluate(()=>testApi.state.posts.filter(x=>x.title==='Kampagne').map(x=>x.id))
 assert.equal(variants.length,4)
 for(const id of variants.slice(0,2)){await p.evaluate(id=>testApi.openPostInComposer(id),id);await p.selectOption('#f-status','approved');await click('#comp-save')}
 await p.evaluate(id=>testApi.commit(s=>s.posts.find(x=>x.id===id).mediaId='image'),variants[0])
 assert.deepEqual(await p.evaluate(()=>testApi.state.posts.filter(x=>x.title==='Kampagne').slice(0,2).map(x=>x.status)),['review','approved'])
 await fill('#comment-input','Review');await click('#btn-add-comment')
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
