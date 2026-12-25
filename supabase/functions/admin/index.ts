import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.45.4';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, apikey, content-type, x-client-info'};
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 const out=(b:unknown,status=200)=>Response.json(b,{status,headers:cors});
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 const {data:{user}}=await db.auth.getUser(req.headers.get('Authorization')?.replace('Bearer ','')??'');
 const me=user&&(await db.from('profiles').select().eq('id',user.id).single()).data;
 if(!me?.active||me.role!=='admin')return out({error:'Заборонено'},403);
 const {action,id}=await req.json(),key=crypto.randomUUID()+'-'+crypto.randomUUID().slice(0,8);
 let uid=id,app;
 if(action==='toggle'){const p=(await db.from('profiles').select().eq('id',id).single()).data;
  if(id===user!.id)return out({error:'Не можна відкликати себе'},400);
  await db.from('profiles').update({active:!p.active}).eq('id',id);return out({ok:true})}
 if(action==='approve'){app=(await db.from('applications').select().eq('id',id).single()).data;
  const all=(await db.auth.admin.listUsers({perPage:1000})).data.users;
  uid=all.find(u=>u.email===app.email)?.id;
  if(!uid){if(app.type!=='new')return out({error:'Такого користувача немає'},400);
   const r=await db.auth.admin.createUser({email:app.email,password:key,email_confirm:true});if(r.error)return out({error:r.error.message},400);uid=r.data.user.id;
   await db.from('profiles').update({name:app.name,position:app.position}).eq('id',uid)}}
 const r=await db.auth.admin.updateUserById(uid,{password:key});if(r.error)return out({error:r.error.message},400);
 await db.from('profiles').update({must_change:true}).eq('id',uid);
 if(app)await db.from('applications').update({status:'Підтверджено'}).eq('id',id);
 return out({email:r.data.user.email,key});
});
