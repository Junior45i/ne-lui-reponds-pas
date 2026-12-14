import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const channel=process.argv[2]
const b=await chromium.launch({channel,args:['--use-angle=swiftshader']})
console.log(process.platform,channel,b.version())
try{
 for(const [mode,source] of Object.entries({web:'https://junior45i.github.io/ne-lui-reponds-pas/?v=2.0.0-rc.6',zip:pathToFileURL('jeu/Ne-lui-reponds-pas.html').href})){
  const page=await b.newPage({viewport:{width:720,height:450},reducedMotion:'reduce'})
  page.setDefaultTimeout(105000)
  const errors=[],requests=[]
  page.on('pageerror',err=>{errors.push(err.message);console.log(err.message)})
  page.on('request',req=>{if(/^https?:/.test(req.url())) requests.push(req.url())})
  page.on('response',res=>{if(res.status()>=400)errors.push(res.status()+' '+res.url())})
  page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,320))})
  await page.addInitScript(()=>{
   localStorage.setItem('NL.quality','.55')
   const decode=AudioContext.prototype.decodeAudioData
   window.decoded=0
   AudioContext.prototype.decodeAudioData=async function(...args){
    const value=await decode.apply(this,args)
    if(value.duration>0)window.decoded++
    return value
   }
  })
  if(mode==='zip')await page.context().setOffline(true)
  await page.goto(source)
  await page.waitForFunction(()=>!document.querySelector('#play').disabled||/WebGL|Indisponible/.test(document.querySelector('#play').textContent))
  assert.equal(await page.textContent('#play'),'Entrer')
  const renderer=await page.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2')
   const ext=gl.getExtension('WEBGL_debug_renderer_info')
   return [gl.getParameter(gl.VERSION),gl.getParameter(ext?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)]
  })
  console.log(mode,renderer)
  assert.equal(await page.textContent('#buildID'),'V2 RC6')
  await page.click('#settings')
  assert.equal(await page.inputValue('#frights'),'1')
  await page.selectOption('#frights','0.4')
  await page.check('#assist')
  await page.click('#options .back')
  await page.click('#play')
  await page.waitForSelector('#hud:visible')
  await page.waitForFunction(()=>window.decoded===120)
  await page.keyboard.press('e')
  await page.keyboard.down('w')
  await page.evaluate(async()=>{for(let i=0;i<24;i++)await new Promise(requestAnimationFrame)})
  await page.keyboard.up('w')
  await page.keyboard.press('f')
  const bytes=(await page.screenshot({type:'png'})).length
  assert.ok(bytes>11000)
  await page.keyboard.press('j')
  await page.waitForSelector('#journal:visible')
  assert.equal(await page.textContent('#bookTitle'),'Carnet de Louis')
  assert.equal(await page.locator('#evidence [data-page=signal]').count(),0)
  await page.click('#closeBook')
  await page.waitForSelector('#hud:visible')
  await page.keyboard.press('p')
  await page.waitForSelector('#pause:visible')
  await page.click('#setPause')
  assert.equal(await page.inputValue('#frights'),'0.4')
  assert.ok(await page.isChecked('#assist'))
  await page.selectOption('#frights','0')
  await page.click('#options .back')
  await page.click('#resume')
  await page.waitForSelector('#hud:visible')
  if(mode==='zip')assert.equal(requests.length,0)
  else{
   for(const name of ['bris.glb','rampante.glb','doublure.glb','muette.glb','toile.glb','chut.mp3','held.mp3','carreau.mp3','ruee.mp3','ensemble.mp3','place.mp3','miroir.mp3','cisaille.mp3','devore.mp3','amorce.mp3','placard.mp3','etouffe.mp3']){
    assert.ok(requests.some(url=>new URL(url).pathname.endsWith('/'+name)),name)
   }
  }
  assert.deepEqual(errors,[])
  console.log(mode,'OK',await page.evaluate(()=>window.decoded),'sons décodés',bytes,'octets image',requests.length,'requêtes HTTP')
  await page.close()
 }
}finally{await b.close()}
