// Publica exclusivamente dist, conservando el historial independiente de gh-pages.
import {execFileSync} from 'node:child_process'
import {join,resolve} from 'node:path'
import {rmSync,mkdtempSync,readFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
const git=(args,opts={})=>execFileSync('git',args,{encoding:'utf8',...opts}).trim()
const dist=resolve('dist')
const names=readdirSync(dist)
if(!names.includes('index.html')||names.some(n=>!['assets','index.html','.nojekyll','licenses'].includes(n)))throw Error('Revisa el directorio dist antes de publicar.')
const scripts=readdirSync(join(dist,'assets')).filter(n=>n.endsWith('.js')).map(n=>readFileSync(join(dist,'assets',n),'utf8')).join('')
if(!scripts.includes('sb_publishable_')||/sb_secret_|#activar=[a-f0-9-]{36}|#regalo=[a-f0-9-]{36}/.test(scripts))throw Error('Revisa las variables y el contenido de dist.')
const branch='refs/heads/gh-pages'
const parent=git(['ls-remote','origin',branch]).split(/\s/)[0]
if(parent)git(['fetch','--no-tags','origin',branch])
const scratch=mkdtempSync(join(tmpdir(),'estrellas-build-'))
try{
 const options={cwd:dist,env:{...process.env,GIT_DIR:git(['rev-parse','--absolute-git-dir']),GIT_WORK_TREE:dist,GIT_INDEX_FILE:join(scratch,'index')}}
 git(['add','--force','--all','.'],options)
 const tree=git(['write-tree'],options)
 if(parent&&git(['rev-parse',parent+'^{tree}'])===tree) console.log('Esta versión ya está publicada.')
 else{
  const args=['commit-tree',tree,'-m','Publicar Bajo las estrellas · '+git(['rev-parse','--short','HEAD'])]
  if(parent)args.push('-p',parent)
  const commit=git(args)
  git(['push','origin',commit+':'+branch])
 }
}finally{rmSync(scratch,{recursive:true,force:true})}
