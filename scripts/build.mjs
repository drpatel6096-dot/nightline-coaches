import {readFileSync as read,writeFileSync as write,mkdirSync as mkdir,readdirSync,copyFileSync} from 'node:fs'
const files={}
for(let key of readdirSync('public')){
 const type={js:'text/javascript',html:'text/html',css:'text/css',jpg:'image/jpeg',txt:'text/plain'}[key.split('.').pop()]
 if(type)files['/'+key]=[type,read('public/'+key,type==='image/jpeg'?'base64':'utf8')]
}
mkdir('dist/server',{recursive:true});mkdir('dist/.openai',{recursive:true})
copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
write('dist/server/index.js',read('worker/operators.mjs','utf8').replace(/^export /gm,'')+'\n'+read('worker/index.mjs','utf8').replace(/^import .*operators\.mjs['"]\s*$/m,'')+'\nconst files='+JSON.stringify(files))
