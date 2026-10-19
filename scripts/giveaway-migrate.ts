import postgres from 'postgres'
import { readFile } from 'node:fs/promises'

process.loadEnvFile('.env.local')
const url=process.env.DATABASE_URL
if(!url) throw new Error('DATABASE_URL is required.')
const parsed=new URL(url)
if(!['postgres:','postgresql:'].includes(parsed.protocol)) throw new Error('DATABASE_URL must point to PostgreSQL.')
if(process.env.CONFIRM_GIVEAWAY_MIGRATION!=='yes') throw new Error('Set CONFIRM_GIVEAWAY_MIGRATION=yes after reviewing db/migrations/manual_giveaway.sql. This is an additive schema change.')
const sql=postgres(url,{max:1,prepare:false,connect_timeout:10})
try {
  await sql.begin(async tx=>{
    await tx.unsafe(await readFile('db/migrations/manual_giveaway.sql','utf8'))
    const [{phase}]=await tx`select phase from giveaway_campaigns where id='golden-ticket-v1'`
    console.log(`Giveaway schema ready; campaign phase is ${phase}.`)
  })
} finally { await sql.end() }
