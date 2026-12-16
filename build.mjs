import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
const file=f=>readFileSync(f,'utf8')
const js=(await build({entryPoints:['src/app.js'],bundle:true,write:false,minify:true,format:'iife',target:['safari16','chrome111'],legalComments:'none'})).outputFiles[0].text
const html=file('src/shell.html').replace('/*CSS*/',()=>file('src/style.css')).replace('/*JS*/',()=>js.replaceAll('</script','<\\/script'))
mkdirSync('release',{recursive:true})
writeFileSync('release/绿洲·溪谷村.html',html+'\n<!--\n'+file('node_modules/three/LICENSE')+'\n-->')
console.log('Built offline HTML',Buffer.byteLength(html),'bytes')
