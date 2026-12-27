// @bun @bytecode
import{i1,t$e}from"./chunk-a39pbtqb.js";import{ig,o$e,a8e,r1,vu}from"./chunk-a34m88vs.js";import{zs}from"./chunk-t9g223z5.js";import{b$,PD}from"./chunk-sc3b6tjt.js";import{fe,Gi,o,Ki,H,Ia,z,MH,UA,ot,$t}from"./chunk-gq5p97kr.js";import{AP,V,Gt,Jo,Tt,PH,As,Of,$T,_a,dt,Un,Re,Ou,ct,Ru,Y,Xe,ii,tH,Dt,tN,W,s,v,I,D,tr,i,c,l,Lt,u,de,xe,re,h,k,ke,Ct,Qe,na,_H,be,p,Lu,$e}from"./chunk-ahnmg0q2.js";import{Ae}from"./chunk-qc83rtgv.js";import{S}from"./chunk-dyefb7r9.js";var H$e={};S(H$e,{BackingPersistence:()=>XI,Persistence:()=>rU,PersistenceError:()=>Gn,layer:()=>A,layerBackingKvs:()=>G,layerBackingMemory:()=>w,layerBackingRedis:()=>q,layerBackingSql:()=>K,layerBackingSqlMultiTable:()=>X,layerKvs:()=>Z,layerMemory:()=>Q,layerRedis:()=>ee,layerSql:()=>ie,layerSqlMultiTable:()=>te,unsafeTtlToExpires:()=>g});var e$e={};S(e$e,{Class:()=>P,deserializeExit:()=>M,exitSchema:()=>U,serializeExit:()=>O,symbol:()=>L});var L="~effect/persistence/Persistable",P=()=>(r,f)=>{function x(T){if(this._tag=r,T)AP(this,T)}return x.prototype={...tN,[b$](){return f.primaryKey(this)},[L]:{success:f.success??Ia,error:f.error??Ki}},x},U=(r)=>{let f=b.get(r);if(f)return f;return f=UA(r[L].success,r[L].error,MH()),b.set(r,f),f},b=new WeakMap,O=(r,f)=>{let x=$t(U(r));return Gi(x)(f)},M=(r,f)=>{let x=$t(U(r));return fe(x)(f)};var F="~effect/persistence/Persistence/PersistenceError";class Gn extends ot(F)({_tag:z("PersistenceError"),message:H,cause:o(MH())}){[F]=F}class rU extends V()("effect/persistence/Persistence"){}class XI extends V()("effect/persistence/BackingPersistence"){}var A=Y(rU)(i(function*(){let r=yield*XI,f=yield*Ct;return rU.of({make:p(function*(x){let T=yield*r.make(x.storeId),m=x.timeToLive??(()=>_a);return Ae({get:(d)=>l(T.get(PD(d)),(t)=>t?M(d,t):tr),getMany:p(function*(d){let t=Jo(),e=Jo();for(let N of d)t.push(PD(N)),e.push(N);if(!Gt(t))return[];let a=yield*T.getMany(t);if(a.length!==t.length)return yield*new Gn({message:`Expected ${t.length} results but got ${a.length} from backing store`});let n=Array(t.length),E;for(let N=0;N<a.length;N++){let y=e[N],R=a[N];if(R===void 0){n[N]=void 0;continue}let C=M(y,R),_=Ou(C)?C:yield*Lt(C);if(ct(_)){E??=[],E.push(PD(y)),n[N]=void 0;continue}n[N]=_.value}if(E)for(let N=0;N<E.length;N++)yield*_H(T.remove(E[N]),f);return n}),set(d,t){let e=PH(m(t,d));if(Of(e)||$T(e))return D;return O(d,t).pipe(l((a)=>T.set(PD(d),a,As(e)?e:void 0)))},setMany:p(function*(d){let t=Jo();for(let[e,a]of d){let n=PH(m(a,e));if(Of(n)||$T(n))continue;let E=O(e,a),N=Ou(E)?E:yield*Lt(E);if(ct(N))return yield*N;t.push([PD(e),N.value,As(n)?n:void 0])}if(!Gt(t))return;return yield*T.setMany(t)}),remove:(d)=>T.remove(PD(d)),clear:T.clear})})})})),w=Ru(XI)(()=>{let r=new Map,f=(x)=>{let T=r.get(x);if(T===void 0)T=new Map,r.set(x,T);return T};return XI.of({make:(x)=>Lu((T)=>{let m=f(x),d=(t)=>{let e=m.get(t);if(e===void 0)return;else if(e[1]!==null&&e[1]<=T.currentTimeMillisUnsafe()){m.delete(t);return}return e[0]};return s({get:(t)=>I(()=>d(t)),getMany:(t)=>I(()=>Tt(t,d)),set:(t,e,a)=>I(()=>m.set(t,[e,g(T,a)])),setMany:(t)=>I(()=>{for(let[e,a,n]of t)m.set(e,[a,g(T,n)])}),remove:(t)=>I(()=>m.delete(t)),clear:I(()=>m.clear())})})})}),X=Y(XI)(i(function*(){let r=(yield*zs).withoutTransforms();return XI.of({make:p(function*(f){let x=yield*ii,T=`effect_persistence_${f}`,m=r(T);yield*r.onDialectOrElse({mysql:()=>r`
            CREATE TABLE IF NOT EXISTS ${m} (
              id VARCHAR(191) PRIMARY KEY,
              value TEXT NOT NULL,
              expires BIGINT
            )
          `,pg:()=>r`
            CREATE TABLE IF NOT EXISTS ${m} (
              id TEXT PRIMARY KEY,
              value TEXT NOT NULL,
              expires BIGINT
            )
          `,mssql:()=>r`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name=${T} AND xtype='U')
            CREATE TABLE ${m} (
              id NVARCHAR(450) PRIMARY KEY,
              value NVARCHAR(MAX) NOT NULL,
              expires BIGINT
            )
          `,orElse:()=>r`
            CREATE TABLE IF NOT EXISTS ${m} (
              id TEXT PRIMARY KEY,
              value TEXT NOT NULL,
              expires INTEGER
            )
          `}).pipe(k),yield*ke(r`DELETE FROM ${m} WHERE expires IS NOT NULL AND expires <= ${x.currentTimeMillisUnsafe()}`);let d=r.onDialectOrElse({pg:()=>(t)=>r`
            INSERT INTO ${m} ${r.insert(t)}
            ON CONFLICT (id) DO UPDATE SET value=EXCLUDED.value, expires=EXCLUDED.expires
          `.unprepared,mysql:()=>(t)=>r`
            INSERT INTO ${m} ${r.insert(t)}
            ON DUPLICATE KEY UPDATE value=VALUES(value), expires=VALUES(expires)
          `.unprepared,mssql:()=>(t)=>W(t,(e)=>r`
                MERGE ${m} AS target
                USING (SELECT ${e.id} AS id, ${e.value} AS value, ${e.expires} AS expires) AS source
                ON target.id = source.id
                WHEN MATCHED THEN UPDATE SET value = source.value, expires = source.expires
                WHEN NOT MATCHED THEN INSERT (id, value, expires)
                VALUES (source.id, source.value, source.expires);
              `,{discard:!0}),orElse:()=>(t)=>r`
            INSERT INTO ${m} ${r.insert(t)}
            ON CONFLICT(id) DO UPDATE SET value=excluded.value, expires=excluded.expires
          `.unprepared});return Ae({get:(t)=>v(()=>r`SELECT value FROM ${m} WHERE id = ${t} AND (expires IS NULL OR expires > ${x.currentTimeMillisUnsafe()})`).pipe(h((e)=>new Gn({message:`Failed to get key ${t} from backing store`,cause:e})),l((e)=>{if(e.length===0)return tr;try{return s(JSON.parse(e[0].value))}catch(a){return c(new Gn({message:`Failed to parse value for key ${t} from backing store`,cause:a}))}})),getMany:(t)=>v(()=>r`SELECT id, value FROM ${m} WHERE ${r.in("id",t)} AND (expires IS NULL OR expires > ${x.currentTimeMillisUnsafe()})`.unprepared).pipe(h((e)=>new Gn({message:"Failed to getMany from backing store",cause:e})),l((e)=>{let a=new Map;for(let n=0;n<e.length;n++){let E=e[n];try{a.set(E.id,JSON.parse(E.value))}catch{}}return s(t.map((n)=>a.get(n)))})),set:(t,e,a)=>v(()=>{try{return d([{id:t,value:JSON.stringify(e),expires:g(x,a)}]).pipe(h((n)=>new Gn({message:`Failed to set key ${t} in backing store`,cause:n})),xe)}catch(n){return c(new Gn({message:`Failed to serialize value for key ${t} to backing store`,cause:n}))}}),setMany:(t)=>v(()=>{try{let e=Tt(t,([a,n,E])=>({id:a,value:JSON.stringify(n),expires:g(x,E)}));return d(e).pipe(h((a)=>new Gn({message:"Failed to setMany in backing store",cause:a})),xe)}catch(e){return c(new Gn({message:"Failed to serialize values into backing store",cause:e}))}}),remove:(t)=>r`DELETE FROM ${m} WHERE id = ${t}`.pipe(h((e)=>new Gn({message:`Failed to remove key ${t} from backing store`,cause:e})),xe),clear:r`DELETE FROM ${m}`.pipe(h((t)=>new Gn({message:"Failed to clear backing store",cause:t})),xe)})})})})),K=Y(XI)(i(function*(){let r=(yield*zs).withoutTransforms(),f=r("effect_persistence");yield*r.onDialectOrElse({mysql:()=>r`
        CREATE TABLE IF NOT EXISTS ${f} (
          store_id VARCHAR(191) NOT NULL,
          id VARCHAR(191) NOT NULL,
          value TEXT NOT NULL,
          expires BIGINT,
          PRIMARY KEY (store_id, id)
        )
      `,pg:()=>r`
        CREATE TABLE IF NOT EXISTS ${f} (
          store_id TEXT NOT NULL,
          id TEXT NOT NULL,
          value TEXT NOT NULL,
          expires BIGINT,
          PRIMARY KEY (store_id, id)
        )
      `,mssql:()=>r`
        IF NOT EXISTS (SELECT * FROM sysobjects WHERE name=${"effect_persistence"} AND xtype='U')
        CREATE TABLE ${f} (
          store_id NVARCHAR(191) NOT NULL,
          id NVARCHAR(191) NOT NULL,
          value NVARCHAR(MAX) NOT NULL,
          expires BIGINT,
          PRIMARY KEY (store_id, id)
        )
      `,orElse:()=>r`
        CREATE TABLE IF NOT EXISTS ${f} (
          store_id TEXT NOT NULL,
          id TEXT NOT NULL,
          value TEXT NOT NULL,
          expires INTEGER,
          PRIMARY KEY (store_id, id)
        )
      `}).pipe(k),yield*r.onDialectOrElse({pg:()=>r`CREATE INDEX IF NOT EXISTS effect_persistence_expires_idx ON ${f} (expires) WHERE expires IS NOT NULL`.pipe(k,xe),mysql:p(function*(){let e=r`
          SELECT COUNT(*) AS count FROM information_schema.statistics
          WHERE table_schema = DATABASE()
            AND table_name = 'effect_persistence'
            AND index_name = 'effect_persistence_expires_idx'
        `.pipe(u((a)=>Number(a[0].count)>0));yield*r`CREATE INDEX effect_persistence_expires_idx ON ${f} (expires)`.pipe(re((a)=>l(e,(n)=>n?D:c(a))))},(e)=>k(e)),mssql:p(function*(){let e=r`
          SELECT COUNT(*) AS count FROM sys.indexes
          WHERE name = N'effect_persistence_expires_idx'
            AND object_id = OBJECT_ID(N'effect_persistence')
        `.pipe(u((a)=>Number(a[0].count)>0));yield*r`CREATE INDEX effect_persistence_expires_idx ON ${f} (expires) WHERE expires IS NOT NULL`.pipe(re((a)=>l(e,(n)=>n?D:c(a))))},(e)=>k(e)),orElse:()=>r`CREATE INDEX IF NOT EXISTS effect_persistence_expires_idx ON ${f} (expires) WHERE expires IS NOT NULL`.pipe(k,xe)});let x=dt(10),T=Un(5),m=r.onDialectOrElse({pg:()=>(e)=>r`
        WITH deleted_entries AS (
          DELETE FROM ${f}
          WHERE ctid IN (
            SELECT ctid FROM ${f}
            WHERE expires IS NOT NULL AND expires <= ${e}
            LIMIT ${r.literal(String(ig))}
          )
          RETURNING 1
        )
        SELECT COUNT(*)::INT AS count FROM deleted_entries
      `.pipe(u((a)=>a[0].count)),mysql:()=>p(function*(e){let a=yield*r.reserve,[n,E]=r`
            DELETE FROM ${f}
            WHERE expires IS NOT NULL AND expires <= ${e}
            LIMIT ${r.literal(String(ig))}
          `.compile();yield*a.execute(n,E,void 0);let N=yield*a.executeValues("SELECT ROW_COUNT()",[]);return Number(N[0][0])},Qe),mssql:()=>(e)=>r`
        WITH expired_entries AS (
          SELECT TOP ${r.literal(String(ig))} store_id, id FROM ${f}
          WITH (UPDLOCK, READPAST, READCOMMITTEDLOCK)
          WHERE expires IS NOT NULL AND expires <= ${e}
        )
        DELETE persistence
        OUTPUT DELETED.store_id
        FROM ${f} AS persistence
        INNER JOIN expired_entries
          ON persistence.store_id = expired_entries.store_id
          AND persistence.id = expired_entries.id
      `.pipe(u((a)=>a.length)),orElse:()=>(e)=>r`
        DELETE FROM ${f}
        WHERE rowid IN (
          SELECT rowid FROM ${f}
          WHERE expires IS NOT NULL AND expires <= ${e}
          LIMIT ${r.literal(String(ig))}
        )
        RETURNING 1 AS deleted
      `.pipe(u((a)=>a.length))});yield*i(function*(){let e=yield*tH;return yield*m(e).pipe(na({while:(a)=>a===ig,schedule:Dt(x)}))}).pipe(re((e)=>$e("Failed to clean up expired persistence entries",e)),na(Dt(T)),be);let t=r.onDialectOrElse({pg:()=>(e)=>r`
        INSERT INTO ${f} ${r.insert(e)}
        ON CONFLICT (store_id, id) DO UPDATE SET value=EXCLUDED.value, expires=EXCLUDED.expires
      `.unprepared,mysql:()=>(e)=>r`
        INSERT INTO ${f} ${r.insert(e)}
        ON DUPLICATE KEY UPDATE value=VALUES(value), expires=VALUES(expires)
      `.unprepared,mssql:()=>(e)=>W(e,(a)=>r`
            MERGE ${f} AS target
            USING (SELECT ${a.store_id} AS store_id, ${a.id} AS id, ${a.value} AS value, ${a.expires} AS expires) AS source
            ON target.store_id = source.store_id AND target.id = source.id
            WHEN MATCHED THEN UPDATE SET value = source.value, expires = source.expires
            WHEN NOT MATCHED THEN INSERT (store_id, id, value, expires)
            VALUES (source.store_id, source.id, source.value, source.expires);
          `,{discard:!0}),orElse:()=>(e)=>r`
        INSERT INTO ${f} ${r.insert(e)}
        ON CONFLICT(store_id, id) DO UPDATE SET value=excluded.value, expires=excluded.expires
      `.unprepared});return XI.of({make:p(function*(e){let a=yield*ii;return Ae({get:(n)=>v(()=>r`SELECT value FROM ${f} WHERE store_id = ${e} AND id = ${n} AND (expires IS NULL OR expires > ${a.currentTimeMillisUnsafe()})`).pipe(h((E)=>new Gn({message:`Failed to get key ${n} from backing store`,cause:E})),l((E)=>{if(E.length===0)return tr;try{return s(JSON.parse(E[0].value))}catch(N){return c(new Gn({message:`Failed to parse value for key ${n} from backing store`,cause:N}))}})),getMany:(n)=>v(()=>r`SELECT id, value FROM ${f} WHERE store_id = ${e} AND ${r.in("id",n)} AND (expires IS NULL OR expires > ${a.currentTimeMillisUnsafe()})`.unprepared).pipe(h((E)=>new Gn({message:"Failed to getMany from backing store",cause:E})),l((E)=>{let N=new Map;for(let y=0;y<E.length;y++){let R=E[y];try{N.set(R.id,JSON.parse(R.value))}catch{}}return s(n.map((y)=>N.get(y)))})),set:(n,E,N)=>v(()=>{try{return t([{store_id:e,id:n,value:JSON.stringify(E),expires:g(a,N)}]).pipe(h((y)=>new Gn({message:`Failed to set key ${n} in backing store`,cause:y})),xe)}catch(y){return c(new Gn({message:`Failed to serialize value for key ${n} to backing store`,cause:y}))}}),setMany:(n)=>v(()=>{try{let E=Tt(n,([N,y,R])=>({store_id:e,id:N,value:JSON.stringify(y),expires:g(a,R)}));return t(E).pipe(h((N)=>new Gn({message:"Failed to setMany in backing store",cause:N})),xe)}catch(E){return c(new Gn({message:"Failed to serialize values into backing store",cause:E}))}}),remove:(n)=>r`DELETE FROM ${f} WHERE store_id = ${e} AND id = ${n}`.pipe(h((E)=>new Gn({message:`Failed to remove key ${n} from backing store`,cause:E})),xe),clear:r`DELETE FROM ${f} WHERE store_id = ${e}`.pipe(h((n)=>new Gn({message:"Failed to clear backing store",cause:n})),xe)})})})})),q=Y(XI)(i(function*(){let r=yield*r1,f=r.eval(j);return XI.of({make:(x)=>I(()=>{let T=o$e(x),m=(t)=>`${T}${t}`,d=(t)=>{if(t===null)return tr;try{return s(JSON.parse(t))}catch(e){return c(new Gn({message:"Failed to parse value from Redis",cause:e}))}};return Ae({get:(t)=>l(h(r.send("GET",m(t)),({cause:e})=>new Gn({message:`Failed to get key ${t} from Redis`,cause:e})),d),getMany:(t)=>l(h(r.send("mget",...t.map(m)),({cause:e})=>new Gn({message:"Failed to getMany from Redis",cause:e})),(e)=>{let a=Array(t.length);for(let n=0;n<t.length;n++){let E=e[n];try{a[n]=E===null?void 0:JSON.parse(E)}catch{a[n]=void 0}}return s(a)}),set:(t,e,a)=>h(a===void 0?r.send("SET",m(t),JSON.stringify(e)):r.send("SET",m(t),JSON.stringify(e),"PX",String(Math.ceil(Re(a)))),({cause:n})=>new Gn({message:`Failed to set key ${t} in Redis`,cause:n})),setMany:(t)=>v(()=>{let e=new Map,a=new Map;for(let[n,E,N]of t){let y=m(n);if(e.set(y,JSON.stringify(E)),N)a.set(y,Math.ceil(Re(N)))}return h(f({sets:e,expires:a}),({cause:n})=>new Gn({message:"Failed to setMany in Redis",cause:n}))}),remove:(t)=>h(r.send("DEL",m(t)),({cause:e})=>new Gn({message:`Failed to remove key ${t} from Redis`,cause:e})),clear:r.send("KEYS",`${a8e(T)}*`).pipe(l((t)=>t.length===0?D:r.send("DEL",...t)),h(({cause:t})=>new Gn({message:"Failed to clear keys from Redis",cause:t})))})})})})),j=vu((r)=>[...r.sets.keys(),...r.expires.keys(),r.sets.size,r.expires.size,...r.sets.values(),...r.expires.values()],{numberOfKeys:(r)=>r.sets.size+r.expires.size,lua:`
local num_sets = tonumber(ARGV[1])
local num_expires = tonumber(ARGV[2])
local index = 3

for i = 1, num_sets do
  local key = KEYS[i]
  local value = ARGV[index]
  redis.call("SET", key, value)
  index = index + 1
end

for i = 1, num_expires do
  local key = KEYS[num_sets + i]
  local expire = tonumber(ARGV[index])
  redis.call("PEXPIRE", key, expire)
  index = index + 1
end
`}),G=Y(XI)(i(function*(){let r=yield*i1,f=yield*ii;return XI.of({make:(x)=>I(()=>{let T=t$e(r,o$e(x)),m=(d)=>l(h(T.get(d),(t)=>new Gn({message:`Failed to get key ${d} from backing store`,cause:t})),(t)=>{if(t===void 0)return tr;try{let e=JSON.parse(t);if(!Array.isArray(e))return tr;let[a,n]=e;if(n!==null&&n<=f.currentTimeMillisUnsafe())return de(ke(T.remove(d)),void 0);return s(a)}catch(e){return c(new Gn({message:`Failed to parse value for key ${d} from backing store`,cause:e}))}});return Ae({get:m,getMany:(d)=>W(d,m,{concurrency:"unbounded"}),set:(d,t,e)=>v(()=>{try{return h(T.set(d,JSON.stringify([t,g(f,e)])),(a)=>new Gn({message:`Failed to set key ${d} in backing store`,cause:a}))}catch(a){return c(new Gn({message:`Failed to serialize value for key ${d} to backing store`,cause:a}))}}),setMany:(d)=>W(d,([t,e,a])=>{let n=g(f,a),E=JSON.stringify([e,n]);return T.set(t,E)},{concurrency:"unbounded",discard:!0}).pipe(h((t)=>new Gn({message:"Failed to setMany in backing store",cause:t}))),remove:(d)=>h(T.remove(d),(t)=>new Gn({message:`Failed to remove key ${d} from backing store`,cause:t})),clear:h(T.clear,(d)=>new Gn({message:"Failed to clear backing store",cause:d}))})})})})),Z=A.pipe(Xe(G)),Q=A.pipe(Xe(w)),ee=A.pipe(Xe(q)),te=A.pipe(Xe(X)),ie=A.pipe(Xe(K)),g=(r,f)=>f?r.currentTimeMillisUnsafe()+Re(f):null;
export{e$e,Gn,rU,XI,H$e};
