'use strict'
const fs=require('node:fs')
const url=process.env.DATABASE_URL
const pg=!!url
let pool,db
if(pg){
 const connection=new URL(url)
 const local=['localhost','127.0.0.1'].includes(connection.hostname)
 for(const key of ['ssl','sslmode','sslkey','sslcert','sslrootcert','channel_binding'])connection.searchParams.delete(key)
 pool=new (require('pg').Pool)({
   connectionString:connection.href,ssl:local?false:{rejectUnauthorized:true},
   enableChannelBinding:!local,max:6,connectionTimeoutMillis:12000,idleTimeoutMillis:20000
 })
 pool.on('error',e=>console.error('Conexão interrompida',e.code))
}else{
 if(process.env.NODE_ENV==='production'||process.env.RENDER||!process.env.DATA_DIR)
   throw Error('Defina DATABASE_URL do Neon.')
 fs.mkdirSync(process.env.DATA_DIR,{recursive:true})
 db=new (require('node:sqlite').DatabaseSync)(process.env.DATA_DIR+'/local.db')
 db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON')
}
function adapter(client){
 const all=async(sql,...values)=>{
  if(!pg)return db.prepare(sql).all(...values)
  let n=0
  return (await client.query(sql.replace(/\?/g,()=>'$'+(++n)),values)).rows
 }
 return {all,one:async(...args)=>(await all(...args))[0]}
}
const read=adapter(pool)
let tail=Promise.resolve()
async function transaction(job){
 if(!pg){
   const go=tail.then(async()=>{
    db.exec('BEGIN IMMEDIATE')
    try{const result=await job(read);db.exec('COMMIT');return result}
    catch(e){db.exec('ROLLBACK');throw e}
   })
   tail=go.catch(()=>{})
   return go
 }
 const client=await pool.connect()
 try{
   await client.query('BEGIN')
   // One writer per property. The lock ends with the transaction, even on pooled Neon.
   await client.query('SELECT v FROM changes WHERE id=1 FOR UPDATE')
   const result=await job(adapter(client))
   await client.query('COMMIT')
   return result
 }catch(e){await client.query('ROLLBACK');throw e}
 finally{client.release()}
}
async function init(){
 const sql=fs.readFileSync('schema.sql','utf8')
 if(pg)await pool.query(sql)
 else db.exec(sql.replace('doc JSONB','doc TEXT'))
}
module.exports={init,read,transaction}
