import {cpSync, readFileSync, readdirSync, writeFileSync, mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const sha=process.env.GITHUB_SHA
assert.match(sha,/^[a-f0-9]{40}$/)
const raw='https://raw.githubusercontent.com/Junior45i/ne-lui-reponds-pas/'+sha+'/'
const paths={}
for(const key of ['parquet.jpg','flat.glb','tenant.glb','figures.glb','rampante.glb','doublure.glb','muette.glb','toile.glb','cour.glb',...readdirSync('gi').map(name=>'gi/'+name)]){
 paths[key]=raw+key
}
mkdirSync('site',{recursive:true})
for(const dir of ['voix','sons','lectures','visions','licences','assets']){
 cpSync(dir,'site/'+dir,{recursive:true})
 for(const f of readdirSync(dir))paths[dir+'/'+f]='./'+dir+'/'+f+'?v='+sha
}
for(const key of ['cour.json','plan.json','bris.glb']){
 cpSync(key,'site/'+key)
 paths[key]='./'+key+'?v='+sha
}
const index=readFileSync('index.html','utf-8')
assert.ok(index.includes('<script type="module"'))
writeFileSync('site/index.html',index.replace('<script type="module"', '<script>window.interphoneFiles='+JSON.stringify(paths)+'</script>\n<script type="module"'))
