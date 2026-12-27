// @bun @bytecode
import{zs}from"./chunk-t9g223z5.js";import{Yt,hn,Eo,Gt,jl,Tt,DY,TH,Mt,si,W,ae,s,D,i,c,l,X,u,de,xe,re,me,Le,jA,h,vT,$i,uo,Ci,Nt}from"./chunk-ahnmg0q2.js";import{Za,ef,tp}from"./chunk-qc83rtgv.js";import{S}from"./chunk-dyefb7r9.js";var r8e={};S(r8e,{MigrationError:()=>Ty,fromBabelGlob:()=>y,fromGlob:()=>U,fromRecord:()=>nk,make:()=>sk});class Ty extends TH("MigrationError"){}var sk=({dumpSchema:o=()=>D})=>({loader:f,schemaDirectory:d,table:r="effect_sql_migrations"})=>i(function*(){let e=yield*zs,I=e.onDialectOrElse({mssql:()=>e`IF OBJECT_ID(N'${e.literal(r)}', N'U') IS NULL
  CREATE TABLE ${e(r)} (
    migration_id INT NOT NULL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT GETDATE()
  )`,mysql:()=>e`CREATE TABLE IF NOT EXISTS ${e(r)} (
  migration_id INTEGER UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  name VARCHAR(255) NOT NULL,
  PRIMARY KEY (migration_id)
)`,clickhouse:()=>e`CREATE TABLE IF NOT EXISTS ${e(r)} (
  migration_id Int32,
  created_at DateTime DEFAULT now(),
  name String
) ENGINE = MergeTree
ORDER BY migration_id`,pg:()=>l(_(e,r),(a)=>a?D:xe(e`CREATE TABLE ${e(r)} (
  migration_id integer primary key,
  created_at timestamp with time zone not null default now(),
  name text not null
)`).pipe(re((n)=>l(_(e,r),(E)=>E?D:c(n))))),orElse:()=>e`CREATE TABLE IF NOT EXISTS ${e(r)} (
  migration_id integer PRIMARY KEY NOT NULL,
  created_at datetime NOT NULL DEFAULT current_timestamp,
  name VARCHAR(255) NOT NULL
)`}),N=(a)=>e`INSERT INTO ${e(r)} ${e.insert(Tt(a,([n,E])=>({migration_id:n,name:E})))}`.withoutTransform,A=u(e`SELECT migration_id, name, created_at FROM ${e(r)} ORDER BY migration_id DESC`.withoutTransform,(a)=>Eo(hn(a[0]),({created_at:n,migration_id:E,name:t})=>({id:E,name:t,createdAt:n}))),M=([a,n,E])=>jA(E,(t)=>c(new Ty({kind:"ImportError",message:`Could not import migration "${a}_${n}"

${t}`}))).pipe(l((t)=>Mt(t)?s(t):t.default?s(t.default?.default??t.default):c(new Ty({kind:"ImportError",message:`Default export not found for migration "${a}_${n}"`}))),vT((t)=>Mt(t),()=>new Ty({kind:"ImportError",message:`Default export was not an Effect for migration "${a}_${n}"`}))),R=(a,n,E)=>h(E,(t)=>new Ty({cause:t,kind:"Failed",message:`Migration "${a}_${n}" failed`})),p=e.onDialectOrElse({clickhouse:()=>!1,orElse:()=>!0}),L=i(function*(){yield*e.onDialectOrElse({pg:()=>e`LOCK TABLE ${e(r)} IN ACCESS EXCLUSIVE MODE`,orElse:()=>D});let[a,n]=yield*si([u(A,Yt({onNone:()=>0,onSome:(t)=>t.id})),f]);if(new Set(n.map(([t])=>t)).size!==n.length)return yield*new Ty({kind:"Duplicates",message:"Found duplicate migration id's"});let E=[];for(let t of n){let[m,g]=t;if(m<=a)continue;E.push([m,g,yield*M(t)])}if(p&&Gt(E))yield*Za(N(Tt(E,([t,m])=>[t,m])),h((t)=>C(t)?new Ty({kind:"Locked",message:"Migrations already running"}):t));return yield*W(E,([t,m,g])=>Ci("Running migration").pipe(l(()=>R(t,m,g)),X(p?D:N([[t,m]])),Nt("migration_id",String(t)),Nt("migration_name",m),$i(`Migrator ${t}_${m}`)),{discard:!0}),yield*Za(A,l(Yt({onNone:()=>Ci("Migrations complete"),onSome:(t)=>Ci("Migrations complete").pipe(Nt("latest_migration_id",t.id.toString()),Nt("latest_migration_name",t.name))}))),E.map(([t,m])=>[t,m])});yield*I;let O=yield*Za(p?e.withTransaction(L):L,me("MigrationError",(a)=>a.kind==="Locked"?de(Ci(a.message),[]):c(a)));if(d&&O.length>0)yield*o(`${d}/_schema.sql`,r).pipe(Le((a)=>uo("Could not dump schema",a)));return O}),_=(o,f)=>{let d=o`${o(f)}`.compile(!0)[0];return u(o`SELECT 1 AS found WHERE to_regclass(${d}) IS NOT NULL`.withoutTransform,(r)=>r.length>0)},T=ef(([o],[f])=>tp(o,f)),C=(o)=>o.reason._tag==="ConstraintError"||o.reason._tag==="UniqueViolation",U=(o)=>Za(Object.keys(o),DY((f)=>f.match(/^(?:.*\/)?(\d+)_([^.]+)\.(js|ts|mjs|mts)$/)),Tt(([f,d,r])=>[Number(d),r,ae(()=>o[f]())]),jl(T),s),y=(o)=>Za(Object.keys(o),DY((f)=>f.match(/^_(\d+)_([^.]+?)(Js|Ts|Mjs|Mts)?$/)),Tt(([f,d,r])=>[Number(d),r,s(o[f])]),jl(T),s),nk=(o)=>Za(Object.keys(o),DY((f)=>f.match(/^(\d+)_(.+)$/)),Tt(([f,d,r])=>[Number(d),r,s(o[f])]),jl(T),s);
export{Ty,sk,nk,r8e};
