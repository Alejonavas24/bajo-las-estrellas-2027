import { createClient } from 'npm:@supabase/supabase-js@2.99.2'
import { release, phase } from './time.mjs'
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type, apikey, authorization, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'private, no-store',
  'Referrer-Policy': 'no-referrer'
}
const reply = (data: unknown, status = 200) => Response.json(data, { headers, status })
const table = 'estrellas_2027'
const bucket = 'estrellas-2027'
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const fail = () => reply({error:'No se pudo abrir esta invitación.'}, 403)

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', {headers})
  if (req.method !== 'POST') return reply({},405)
  try {
    if (Number(req.headers.get('content-length')) > 3000) return reply({},413)
    const body = await req.json().catch(()=>null)
    const now = Date.now()
    const clock = { now, release }
    if (body?.action === 'clock') return reply(clock)
    if (!body || typeof body.token !== 'string' || !uuid.test(body.token)) return fail()
    const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      {auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}})
    const row = () => db.from(table)
    if (body.action === 'activate') {
      // La activación requiere el UUID privado de un solo uso, nunca el de invitación.
      if(typeof body.user!=='string' || !/^[a-z0-9-]{4,40}$/.test(body.user) ||
         typeof body.password!=='string' || body.password.length<12 || body.password.length>72) return reply({},400)
      const {data, error:readError} = await row().select('id').eq('id',1).is('owner_id',null)
        .eq('activation',body.token).maybeSingle()
      if (readError) throw readError
      if (!data) return fail()
      // Alias interno de Auth, sin correo real ni envíos de email.
      const {data:created,error} = await db.auth.admin.createUser({
        email:body.user+'@autor.estrellas.example.com', password:body.password, email_confirm:true
      })
      if (error || !created.user) return reply({error:'Revisa el usuario y la contraseña o elige otro nombre.'},409)
      const owner = created.user.id
      const {data:claimed,error:updateError} = await row().update({owner_id:owner,activation:null})
        .eq('id',1).is('owner_id',null).eq('activation',body.token).select('id').maybeSingle()
      if (updateError) throw updateError
      if (!claimed) { await db.auth.admin.deleteUser(owner);return fail() }
      return reply({ok:true})
    }
    if (body.action !== 'read') return fail()
    // El servidor nunca acepta una hora enviada por el navegador.
    const state = phase(now)
    if (state === 'locked') return reply({...clock,state})
    const {data,error} = await row().select('story').eq('id',1).eq('invitation',body.token).maybeSingle()
    if(error) throw error
    if(!data) return fail()
    const story = data.story
    if (!story?.chapters?.length) return reply({...clock,state:'empty'})
    const paths: string[] = [...new Set<string>(story.chapters.flatMap((chapter: {photos:string[]})=>chapter.photos))]
    const urls: Record<string,string> = {}
    for(let i=0;i<paths.length;i+=40) {
      const {data:signed,error:signError} = await db.storage.from(bucket).createSignedUrls(paths.slice(i,i+40),3600)
      if(signError) throw signError
      for (const item of signed||[]) if(item.path && item.signedUrl) urls[item.path]=item.signedUrl
    }
    return reply({...clock,state,story,urls})
  } catch {
    return reply({error:'Vuelve a intentarlo en un momento.'},503)
  }
})
