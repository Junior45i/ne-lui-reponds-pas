import {cpSync, readFileSync, readdirSync, writeFileSync, mkdirSync} from 'node:fs'
const root='https://raw.githubusercontent.com/Junior45i/ne-lui-reponds-pas/'+process.env.GITHUB_SHA+'/'
const files=['flat.glb','tenant.glb',...readdirSync('gi').map(name=>'gi/'+name)]
const paths=Object.fromEntries(files.map(name=>[name,root+name]))
for(const dir of ['voix','sons'])for(const f of readdirSync(dir)){
 const key=dir+'/'+f
 paths[key]='./'+key+'?v=1.1.0'
}
const index=readFileSync('index.html','utf-8')
mkdirSync('site',{recursive:true})
for(const file of ['assets','voix','sons','licences','plan.json','parquet.jpg']){
 cpSync(file,'site/'+file,{recursive:true})
}
writeFileSync('site/index.html',index.replace('<script type="module"', '<script>window.interphoneFiles='+JSON.stringify(paths)+'</script>\n<script type="module"'))
