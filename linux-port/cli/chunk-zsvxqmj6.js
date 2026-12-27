// @bun @bytecode
import{sk,nk}from"./chunk-28j0nfr9.js";import{ig,r1,vu}from"./chunk-a34m88vs.js";import{zs}from"./chunk-t9g223z5.js";import{ul,dp,Is}from"./chunk-v1fyp7cj.js";import{fa,fA,Pie,pr,wF}from"./chunk-1qmk1d4f.js";import{Do}from"./chunk-tdecsb8z.js";import{fe,dr,o,H,z,MH,ot,$t}from"./chunk-gq5p97kr.js";import{Wl}from"./chunk-fjkmnzhm.js";import{er,V,PH,As,Hhe,Hr,dt,kt,Un,Fc,Tg,Re,Vu,mf,$f,Ip,Pt,vf,Mo,Y,wi,ii,ri,Mp,If,Qa,i8,Dt,r8,W,s,v,I,D,tr,i,c,Ke,Ef,l,X,Ye,u,de,xe,Le,lo,h,k,ki,yo,zL,ke,it,hC,Qe,GD,rt,mH,to,hi,jt,nt,na,Y0,be,p,$e,Nt}from"./chunk-ahnmg0q2.js";import{Wn}from"./chunk-qc83rtgv.js";import{S}from"./chunk-dyefb7r9.js";var wUe={};S(wUe,{ErrorTypeId:()=>Ee,PersistedQueueError:()=>ee,PersistedQueueFactory:()=>te,PersistedQueueStore:()=>P,TypeId:()=>ue,layer:()=>Ce,layerCleanup:()=>he,layerStoreMemory:()=>ge,layerStoreRedis:()=>ze,layerStoreSql:()=>je,make:()=>boe,makeFactory:()=>Te,makeStoreRedis:()=>Ae,makeStoreSql:()=>Ie});var ue="~effect/persistence/PersistedQueue";class te extends V()("effect/persistence/PersistedQueue/PersistedQueueFactory"){}var boe=(a)=>te.use((e)=>e.make(a)),Oe=If([Qa("1 second"),Dt("5 minutes")]),Ue=p(function*(a,e){let n=yield*Mp(a),d=0,m=Hr;for(let N=0;N<e;N++){let A=yield*ri(n(d,N+1),()=>tr);if(A===void 0)break;m=A[1],d+=Re(m)}return m}),Te=i(function*(){let a=yield*P;return te.of({make(e){let n=$t(e.schema),d=dr(n),m=fe(n),N=e.retrySchedule??Oe,A={name:e.name,maxAttempts:e.maxAttempts??10,retryDelay:(g)=>Ue(N,g)};return s({[ue]:ue,offer:(g,f)=>v(()=>{let O=f?.id??Wl(),C=Me(f?.delay);if(C!==void 0&&!As(C))return s(O);return l(d(g),(w)=>de(a.offer({name:e.name,id:O,element:w,isCustomId:f?.id!==void 0,delay:C}),O))}),take:(g)=>{let f=GD((O)=>a.take(A).pipe(Mo(O),l((C)=>m(C.element).pipe(Le((w)=>Pt(w)?Ke(w):c(new Ne(w))),l((w)=>g(w,{id:C.id,attempts:C.attempts})))))).pipe(lo(_e,()=>f));return f}})}})}),Ce=Y(te,Te),he=(a)=>wi(i(function*(){let e=yield*P,n={timeToLive:PH(a?.timeToLive??Tg(30)),failedTimeToLive:a?.failedTimeToLive===void 0?void 0:PH(a.failedTimeToLive)};yield*e.cleanup(n).pipe(Le((d)=>$e("Failed to clean up persisted queue",d)),na(Dt(a?.interval??Fc(1))),hi,be,Nt({module:"effect/persistence/PersistedQueue",fiber:"cleanup"}))})),Ee="~effect/persistence/PersistedQueue/PersistedQueueError";class ee extends ot("effect/persistence/PersistedQueue/PersistedQueueError")({_tag:z("PersistedQueueError"),message:H,cause:o(MH())}){[Ee]=Ee}var me=()=>{let a=new Map;return{peek:(e)=>a.get(e),get:(e)=>{let n=a.get(e);if(n===void 0)n={maxAttempts:2147483647,nudge:Do(!1)},a.set(e,n);return n}}},ye=(a)=>If([Qa(200,1.5),Dt(5000)]).pipe(r8({duration:a}));class Ne{_tag="~effect/persistence/PersistedQueue/DeadLetter";cause;constructor(a){this.cause=a}}var _e=(a)=>er(a,"~effect/persistence/PersistedQueue/DeadLetter"),Me=(a)=>{if(a===void 0)return;let e=PH(a);return Hhe(e)?e:void 0},pe=(a)=>{for(let e of a.reasons)if($f(e)&&_e(e.error))return e.error;return};class P extends V()("effect/persistence/PersistedQueue/PersistedQueueStore"){}var ge=Y(P,i(function*(){let a=yield*ii,e=new Map,n=(d)=>{let m=e.get(d);if(!m)m={latch:Do(!1),entries:new Map,pending:new Set},e.set(d,m);return m};return P.of({offer:(d)=>I(()=>{let m=a.currentTimeMillisUnsafe(),N=n(d.name);if(N.entries.has(d.id))return;let A={id:d.id,element:d.element,attempts:0,state:"pending",visibleAt:d.delay===void 0?m:m+Re(d.delay),stateChangedAt:m};N.entries.set(d.id,A),N.pending.add(A),N.latch.openUnsafe()}),take:p(function*(d){let m=n(d.name);while(!0){m.latch.closeUnsafe();let N=a.currentTimeMillisUnsafe(),A,g=1/0;for(let O of m.pending){if(O.attempts>=d.maxAttempts)continue;if(O.visibleAt<=N){A=O;break}g=Math.min(g,O.visibleAt)}if(A===void 0){yield*g===1/0?m.latch.await:hC(m.latch.await,it(dt(g-N)));continue}let f=A;return f.state="processing",f.attempts+=1,m.pending.delete(f),m.latch.openUnsafe(),yield*rt(p(function*(O){let C=a.currentTimeMillisUnsafe();if(O._tag==="Success"){f.state="completed",f.stateChangedAt=C;return}if(pe(O.cause)!==void 0){f.state="failed",f.stateChangedAt=C;return}if(Pt(O.cause))f.attempts-=1;else if(f.attempts>=d.maxAttempts){f.state="failed",f.stateChangedAt=C;return}else f.visibleAt=C+Re(yield*d.retryDelay(f.attempts));f.state="pending",m.pending.add(f),m.latch.openUnsafe()})),{id:f.id,attempts:f.attempts,element:f.element}}}),cleanup:(d)=>I(()=>{let m=a.currentTimeMillisUnsafe(),N=m-Re(d.timeToLive),A=d.failedTimeToLive===void 0?void 0:m-Re(d.failedTimeToLive);for(let g of e.values())for(let[f,O]of g.entries){let C=O.state==="completed"?N:O.state==="failed"?A:void 0;if(C!==void 0&&O.stateChangedAt<=C)g.entries.delete(f)}})})})),Ae=p(function*(a){let e=yield*r1,n=yield*ii,d=mf(a?.pollInterval?PH(a.pollInterval):kt(1),dt(1)),m=Math.max(a?.lockRefreshInterval?Re(PH(a.lockRefreshInterval)):30000,1),N=Math.max(a?.lockExpiration?Re(PH(a.lockExpiration)):90000,1),A=a?.prefix??"effectq:",g=(L)=>({queue:`${A}${L}`,pending:`${A}${L}:pending`,failed:`${A}${L}:failed`,delayed:`${A}${L}:delayed`,attempts:`${A}${L}:attempts`,ids:`${A}${L}:ids`,owners:`${A}${L}:owners`}),f=ye(N),O=e.eval(Fe),C=e.eval(Xe),w=e.eval(Ve),ce=e.eval(Pe),B=e.eval(we),le=e.eval(ve),ae=e.eval(He),Q=e.eval(Ge),J=e.eval(We),re=e.eval(Be),G=me(),oe=yield*dp({lookup:p(function*(L){let R=g(L),y=yield*fa(),_=ul(0),M=Do(),t=Do(),r=G.get(L);yield*rt(()=>k(l(Pie(y),(E)=>W(E,(U)=>O(R.queue,R.pending,U.lock,R.attempts,R.owners,U.id,U.payload),{concurrency:"unbounded",discard:!0})))),yield*v(()=>B(R.queue,R.pending,R.attempts,R.failed,R.ids,R.owners,r.maxAttempts,n.currentTimeMillisUnsafe())).pipe(X(it(m)),nt,be);let T=(E)=>v(()=>Q(R.queue,R.pending,R.delayed,R.attempts,R.owners,`${A}lock:${Wl()}:`,E,N,n.currentTimeMillisUnsafe()));return yield*i(function*(){while(!0){yield*M.await,yield*Ef,r.nudge.closeUnsafe();let E=_.current===0?null:yield*T(_.current);if(E===null||E.length===0){yield*hC(it(d),r.nudge.await);continue}t.closeUnsafe();let U=[];for(let q=0;q<E.length;q+=3){let b=E[q],j=JSON.parse(b);U.push({id:j.id,element:j.element,attempts:Number(E[q+1]),payload:b,lock:E[q+2]})}yield*fA(y,U),yield*t.await,yield*Ef}}).pipe(ki($e),zL,yo(Dt(500)),be,hi),{queue:y,takers:_,pollLatch:M,takenLatch:t}}),idleTimeToLive:kt(30)}),Z=new Map;yield*i(function*(){while(!0)yield*it(m),yield*ke(J(Z,N))}).pipe(be,hi,Nt({module:"effect/persistence/PersistedQueue",fiber:"refreshLocks"}));let ie=p(function*(L){let R=[],y="0";do{let[_,M]=yield*e.send("SCAN",y,"MATCH",L,"COUNT","100");y=_;for(let t of M)R.push(t)}while(y!=="0");return R});return P.of({offer:({delay:L,element:R,id:y,isCustomId:_,name:M})=>{let t=g(M);y=y.replace(/[\uD800-\uDFFF]/gu,"\uFFFD");let r=JSON.stringify({id:y,element:R});return v(()=>{if(L===void 0)return _?le(t.queue,t.ids,y,r):e.send("RPUSH",t.queue,r);let E=n.currentTimeMillisUnsafe()+Re(L);return _?ae(t.delayed,t.ids,y,r,E):e.send("ZADD",t.delayed,E.toString(),r)}).pipe(h(({cause:E})=>new ee({message:"Failed to offer element to persisted queue",cause:E})),Ye(()=>I(()=>{G.peek(M)?.nudge.openUnsafe()})))},take:(L)=>jt((R)=>(G.get(L.name).maxAttempts=L.maxAttempts,Is(oe,L.name).pipe(l(({pollLatch:y,queue:_,takenLatch:M,takers:t})=>{if(t.current++,t.current===1)y.openUnsafe();return to(R(pr(_)),()=>I(()=>{if(t.current--,t.current===0)y.closeUnsafe(),M.openUnsafe();else if(wF(_)===0)M.openUnsafe()}))}),Qe,Ye((y)=>{let _=g(L.name),M=y.lock;Z.set(M,{owners:_.owners,id:y.id});let t=(r)=>r.pipe(yo(f),k,mH(I(()=>Z.delete(M))));return rt((r)=>v(()=>{let T=n.currentTimeMillisUnsafe();if(r._tag==="Success")return t(C(_.pending,M,_.attempts,_.ids,_.owners,y.id,T));let E=pe(r.cause),U=(q)=>t(w(_.pending,M,_.failed,_.attempts,_.ids,_.owners,y.id,JSON.stringify({id:y.id,element:y.element,attempts:y.attempts,lastFailure:vf(q),failedAt:T})));if(E!==void 0)return U(E.cause);if(Pt(r.cause))return t(O(_.queue,_.pending,M,_.attempts,_.owners,y.id,y.payload));if(y.attempts>=L.maxAttempts)return U(r.cause);return l(L.retryDelay(y.attempts),(q)=>t(ce(_.pending,M,_.delayed,_.owners,y.id,y.payload,T+Re(q))))}))})))),cleanup:p(function*({failedTimeToLive:L,timeToLive:R}){let y=n.currentTimeMillisUnsafe(),_=yield*ie(`${A}*:ids`),M=y-Re(R);if(yield*W(_,(t)=>e.send("ZREMRANGEBYSCORE",t,"-inf",`(${M}`),{concurrency:16,discard:!0}),L!==void 0){let t=y-Re(L),r=yield*ie(`${A}*:failed`);yield*W(r,(T)=>re(T,`${T.slice(0,-7)}:ids`,t).pipe(na({while:(E)=>E>=De})),{concurrency:16,discard:!0})}},h(({cause:L})=>new ee({message:"Failed to clean up persisted queue",cause:L})))})}),ve=vu((...a)=>a,{lua:`
local key_queue = KEYS[1]
local key_ids = KEYS[2]
local id = ARGV[1]
local payload = ARGV[2]

-- park the dedupe entry outside the timeToLive trim range until the element
-- completes, so unprocessed elements never lose dedupe protection
local result = redis.call("ZADD", key_ids, "NX", "+inf", id)
if result == 1 then
  redis.call("RPUSH", key_queue, payload)
end
`,numberOfKeys:2}),He=vu((...a)=>a,{lua:`
local key_delayed = KEYS[1]
local key_ids = KEYS[2]
local id = ARGV[1]
local payload = ARGV[2]
local visible_at = ARGV[3]

local result = redis.call("ZADD", key_ids, "NX", "+inf", id)
if result == 1 then
  redis.call("ZADD", key_delayed, visible_at, payload)
end
`,numberOfKeys:2}),we=vu((...a)=>a,{lua:`
local key_queue = KEYS[1]
local key_pending = KEYS[2]
local key_attempts = KEYS[3]
local key_failed = KEYS[4]
local key_ids = KEYS[5]
local key_owners = KEYS[6]
local max_attempts = tonumber(ARGV[1])
local now = ARGV[2]

local entries = redis.call("HGETALL", key_pending)
-- recovery revokes ownership, so late settlements from the old claim are no-ops
for i = 1, #entries, 2 do
  local id = entries[i]
  local payload = entries[i + 1]
  local key_lock = redis.call("HGET", key_owners, id)
  if not key_lock or redis.call("EXISTS", key_lock) == 0 then
    local attempts = tonumber(redis.call("HGET", key_attempts, id) or "0")
    if attempts >= max_attempts then
      -- compose the failed record by hand so the element payload does not go
      -- through a lossy cjson round-trip
      local record = string.sub(payload, 1, -2) .. ',"attempts":' .. attempts ..
        ',"lastFailure":"Lock expired after final attempt","failedAt":' .. now .. '}'
      redis.call("RPUSH", key_failed, record)
      redis.call("HDEL", key_attempts, id)
      -- failed ids keep their dedupe entry until failedTimeToLive removes the
      -- dead-letter record, so park them outside the timeToLive trim range
      redis.call("ZADD", key_ids, "XX", "+inf", id)
    else
      redis.call("RPUSH", key_queue, payload)
    end
    redis.call("HDEL", key_owners, id)
    redis.call("HDEL", key_pending, id)
  end
end
`,numberOfKeys:6}),ne=`if redis.call("HGET", key_owners, id) ~= key_lock then
  return 0
end

redis.call("HDEL", key_owners, id)
redis.call("DEL", key_lock)
redis.call("HDEL", key_pending, id)
`,Fe=vu((...a)=>a,{lua:`
local key_queue = KEYS[1]
local key_pending = KEYS[2]
local key_lock = KEYS[3]
local key_attempts = KEYS[4]
local key_owners = KEYS[5]
local id = ARGV[1]
local payload = ARGV[2]

${ne}
local attempts = redis.call("HINCRBY", key_attempts, id, -1)
if attempts <= 0 then
  redis.call("HDEL", key_attempts, id)
end
redis.call("RPUSH", key_queue, payload)
`,numberOfKeys:5}),Xe=vu((...a)=>a,{lua:`
local key_pending = KEYS[1]
local key_lock = KEYS[2]
local key_attempts = KEYS[3]
local key_ids = KEYS[4]
local key_owners = KEYS[5]
local id = ARGV[1]
local now = ARGV[2]

${ne}
redis.call("HDEL", key_attempts, id)
redis.call("ZADD", key_ids, "XX", now, id)
`,numberOfKeys:5}),Pe=vu((...a)=>a,{lua:`
local key_pending = KEYS[1]
local key_lock = KEYS[2]
local key_delayed = KEYS[3]
local key_owners = KEYS[4]
local id = ARGV[1]
local payload = ARGV[2]
local visible_at = ARGV[3]

${ne}
redis.call("ZADD", key_delayed, visible_at, payload)
`,numberOfKeys:4}),Ve=vu((...a)=>a,{lua:`
local key_pending = KEYS[1]
local key_lock = KEYS[2]
local key_failed = KEYS[3]
local key_attempts = KEYS[4]
local key_ids = KEYS[5]
local key_owners = KEYS[6]
local id = ARGV[1]
local payload = ARGV[2]

${ne}
redis.call("HDEL", key_attempts, id)
redis.call("RPUSH", key_failed, payload)
-- failed ids keep their dedupe entry until failedTimeToLive removes the
-- dead-letter record, so park them outside the timeToLive trim range
redis.call("ZADD", key_ids, "XX", "+inf", id)
`,numberOfKeys:6}),Se=`
local function record_id(payload)
  assert(string.sub(payload, 1, 7) == '{"id":"', "Invalid queue record id")
  local i = 8
  while i <= #payload do
    local byte = string.byte(payload, i)
    if byte == 92 then
      -- Skip escaped characters, including escaped quotes and backslashes.
      i = i + 2
    elseif byte == 34 then
      return cjson.decode(string.sub(payload, 7, i))
    else
      i = i + 1
    end
  end
  error("Unterminated queue record id")
end
`,Ge=vu((...a)=>a,{lua:`
local key_queue = KEYS[1]
local key_pending = KEYS[2]
local key_delayed = KEYS[3]
local key_attempts = KEYS[4]
local key_owners = KEYS[5]
local lock_prefix = ARGV[1]
local batch_size = tonumber(ARGV[2])
local pttl = ARGV[3]
local now = ARGV[4]

${Se}

local due = redis.call("ZRANGEBYSCORE", key_delayed, "-inf", now, "LIMIT", 0, 100)
if #due > 0 then
  for i, payload in ipairs(due) do
    redis.call("RPUSH", key_queue, payload)
  end
  redis.call("ZREM", key_delayed, unpack(due))
end

local payloads = redis.call("LRANGE", key_queue, 0, batch_size - 1)
if #payloads == 0 then
  return nil
end

-- read every id before removing the batch, as script errors do not roll back
local ids = {}
for i, payload in ipairs(payloads) do
  ids[i] = record_id(payload)
end
redis.call("LTRIM", key_queue, #payloads, -1)

local result = {}
for i, id in ipairs(ids) do
  local payload = payloads[i]
  -- the lock key is unique per acquisition and doubles as the ownership token
  local key_lock = lock_prefix .. i
  redis.call("SET", key_lock, 1, "PX", pttl)
  redis.call("HSET", key_owners, id, key_lock)
  redis.call("HSET", key_pending, id, payload)
  local attempts = redis.call("HINCRBY", key_attempts, id, 1)
  result[i * 3 - 2] = payload
  result[i * 3 - 1] = attempts
  result[i * 3] = key_lock
end

return result
`,numberOfKeys:5}).withReturnType(),We=vu((a,e)=>{let n=[],d=[];for(let[m,{id:N,owners:A}]of a)n.push(m,A),d.push(N);return[...n,e,...d]},{numberOfKeys:(a)=>a.size*2,lua:`
local ttl = ARGV[1]
-- a lapsed lock can be recreated only while the claim has not been recovered
for i = 2, #ARGV do
  local key_lock = KEYS[i * 2 - 3]
  if redis.call("HGET", KEYS[i * 2 - 2], ARGV[i]) == key_lock then
    redis.call("SET", key_lock, 1, "PX", ttl)
  end
end
`}),De=1000,Be=vu((...a)=>a,{lua:`
local key_failed = KEYS[1]
local key_ids = KEYS[2]
local cutoff = tonumber(ARGV[1])
local removed = 0

${Se}

while removed < ${De} do
  local head = redis.call("LINDEX", key_failed, 0)
  if not head then break end
  local ok, id = pcall(record_id, head)
  if ok then
    -- failedAt is always the last field of a failed record
    local failed_at = tonumber(string.match(head, ',"failedAt":([^,}]+)%}$'))
    if failed_at ~= nil and failed_at >= cutoff then break end
    redis.call("ZREM", key_ids, id)
  end
  -- a corrupt head would otherwise block trimming of the whole list
  redis.call("LPOP", key_failed)
  removed = removed + 1
end

return removed
`,numberOfKeys:2}).withReturnType(),ze=Wn(Ae,Y(P)),Ie=p(function*(a){let e=(yield*zs).withoutTransforms(),n=a?.tableName??"effect_queue",d=e(n),m=mf(a?.pollInterval?PH(a.pollInterval):dt(1000),dt(1)),N=mf(a?.lockRefreshInterval?PH(a.lockRefreshInterval):kt(30),dt(1)),A=mf(a?.lockExpiration?PH(a.lockExpiration):Un(2),dt(1)),g=ye(A);yield*k(sk({})({loader:Ze(n),table:`${n}_migrations`}));let f=e.onDialectOrElse({mssql:()=>e.literal("SYSDATETIME()"),mysql:()=>e.literal("NOW()"),pg:()=>e.literal("NOW()"),orElse:()=>e.literal("CURRENT_TIMESTAMP")}),O=(t)=>{let r=e.literal(t.toString());return e.onDialectOrElse({pg:()=>e`${f} + INTERVAL '${r} seconds'`,mysql:()=>e`DATE_ADD(${f}, INTERVAL ${r} SECOND)`,mssql:()=>e`DATEADD(SECOND, ${r}, ${f})`,orElse:()=>e`datetime(${f}, '${r} seconds')`})},C=(t)=>O(-Math.max(Math.ceil(t),0)),w=(t)=>O(Math.max(Math.ceil(t),0)),ce=(t)=>{let r=Math.ceil(Vu(t));return e.onDialectOrElse({pg:()=>e`clock_timestamp() + INTERVAL '${e.literal(r.toString())} seconds'`,mssql:()=>O(r),orElse:()=>O(r+1)})},B=C(Vu(A)),le=e.onDialectOrElse({pg:()=>(t,r,T,E)=>e`
        INSERT INTO ${d} (id, queue_name, element, state, attempts, visible_at, created_at, updated_at)
        VALUES (${t}, ${r}, ${T}, 'pending', 0, ${E}, ${f}, ${f})
        ON CONFLICT (id, queue_name) DO NOTHING
      `,mysql:()=>(t,r,T,E)=>e`
        INSERT IGNORE INTO ${d} (id, queue_name, element, state, attempts, visible_at, created_at, updated_at)
        VALUES (${t}, ${r}, ${T}, 'pending', 0, ${E}, ${f}, ${f})
      `,mssql:()=>{let t=(E)=>`[${E.replace(/\]/g,"]]").replace(/\./g,"].[")}]`,r=t(n),T=`
        SET XACT_ABORT OFF;
        BEGIN TRY
          IF NOT EXISTS (
            SELECT 1 FROM ${r} WITH (READCOMMITTEDLOCK, FORCESEEK, INDEX(${t(`idx_${n}_id`)}))
            WHERE id = @id AND queue_name = @name
          )
            INSERT INTO ${r} (id, queue_name, element, state, attempts, visible_at, created_at, updated_at)
            VALUES (@id, @name, @element, 'pending', 0, @visible_at, SYSDATETIME(), SYSDATETIME());
        END TRY
        BEGIN CATCH
          IF ERROR_NUMBER() NOT IN (2601, 2627) OR XACT_STATE() = -1
          BEGIN
            IF @xact_abort <> 0 SET XACT_ABORT ON;
            THROW;
          END
        END CATCH`;return(E,U,q,b)=>e`
          DECLARE @visible_at DATETIME2 = ${b};
          DECLARE @xact_abort INT = @@OPTIONS & 16384;
          EXEC sp_executesql ${T},
            N'@id NVARCHAR(MAX), @name NVARCHAR(MAX), @element NVARCHAR(MAX), @visible_at DATETIME2, @xact_abort INT',
            @id = ${E}, @name = ${U}, @element = ${q}, @visible_at = @visible_at, @xact_abort = @xact_abort;
        `},orElse:()=>(t,r,T,E)=>e`
        INSERT OR IGNORE INTO ${d} (id, queue_name, element, state, attempts, visible_at, created_at, updated_at)
        VALUES (${t}, ${r}, ${T}, 'pending', 0, ${E}, ${f}, ${f})
      `}),ae=e.onDialectOrElse({mssql:()=>(t)=>`N'${t}'`,orElse:()=>(t)=>`'${t}'`}),Q=(t)=>e.literal(ae(t)),J=new Set,re=v(()=>{if(J.size===0)return D;let t=new Set,r=new Set;for(let T of J)t.add(T.sequence),r.add(ae(T.lock));return e`
      UPDATE ${d}
      SET acquired_at = ${f}
      WHERE sequence IN (${e.literal(Array.from(t).join(","))})
      AND acquired_by IN (${e.literal(Array.from(r).join(","))})
    `}),G=(t,r)=>t.pipe(yo(g),k,mH(I(()=>{J.delete(r)})),xe),oe=(t)=>G(e`
        UPDATE ${d}
        SET acquired_at = NULL, acquired_by = NULL, updated_at = ${f}, state = 'completed'
        WHERE sequence = ${t.sequence}
        AND acquired_by = ${Q(t.lock)}
      `,t),Z=(t,r)=>G(e`
        UPDATE ${d}
        SET acquired_at = NULL, acquired_by = NULL, updated_at = ${f}, state = 'failed', last_failure = ${vf(r)}
        WHERE sequence = ${t.sequence}
        AND acquired_by = ${Q(t.lock)}
      `,t),ie=(t,r,T)=>G(e`
        UPDATE ${d}
        SET acquired_at = NULL, acquired_by = NULL, updated_at = ${f}, visible_at = ${w(Vu(r))}, last_failure = ${vf(T)}
        WHERE sequence = ${t.sequence}
        AND acquired_by = ${Q(t.lock)}
      `,t),L=(t)=>G(e`
        UPDATE ${d}
        SET acquired_at = NULL, acquired_by = NULL, attempts = attempts - 1
        WHERE sequence = ${t.sequence}
        AND acquired_by = ${Q(t.lock)}
      `,t);yield*re.pipe(ki($e),yo(Dt(500)),Y0(i8(N)),Nt({package:"@effect/sql",module:"SqlPersistedQueue",fiber:"refreshLocks"}),be);let R=me(),y=yield*dp({lookup:p(function*(t){let r=R.get(t),T=r.maxAttempts,E=yield*fa(),U=ul(0),q=Do(),b=Do(),j=r.nudge;yield*rt(()=>l(Pie(E),(x)=>W(x,L,{concurrency:"unbounded",discard:!0}))),yield*e`
        UPDATE ${d}
        SET state = 'failed', acquired_at = NULL, acquired_by = NULL, updated_at = ${f},
          last_failure = COALESCE(last_failure, 'Lock expired after final attempt')
        WHERE queue_name = ${t}
        AND state = 'pending'
        AND attempts >= ${T}
        AND (acquired_at IS NULL OR acquired_at < ${B})
      `.pipe(ki($e),ke,Y0(Dt(N)),be,hi);let qe=e.onDialectOrElse({pg:()=>(x,F)=>e`
            WITH cte AS (
              UPDATE ${d}
              SET acquired_at = ${f}, acquired_by = ${F}, attempts = attempts + 1
              WHERE sequence IN (
                SELECT sequence FROM ${d}
                WHERE queue_name = ${t}
                AND state = 'pending'
                AND attempts < ${T}
                AND visible_at <= ${f}
                AND (acquired_at IS NULL OR acquired_at < ${B})
                ORDER BY visible_at ASC, sequence ASC
                FOR UPDATE SKIP LOCKED
                LIMIT ${e.literal(x.toString())}
              )
              RETURNING sequence, id, element, attempts, visible_at
            )
            SELECT sequence, id, element, attempts FROM cte
            ORDER BY visible_at ASC, sequence ASC
          `,mysql:()=>(x,F)=>e`
            SELECT sequence, id, element, attempts FROM ${d} q
            WHERE queue_name = ${t}
            AND state = 'pending'
            AND attempts < ${T}
            AND visible_at <= ${f}
            AND (acquired_at IS NULL OR acquired_at < ${B})
            ORDER BY visible_at ASC, sequence ASC
            LIMIT ${e.literal(x.toString())}
            FOR UPDATE SKIP LOCKED
          `.pipe(Ye((K)=>{if(K.length===0)return D;return e`
                UPDATE ${d}
                SET acquired_at = ${f}, acquired_by = ${F}, attempts = attempts + 1
                WHERE sequence IN (${e.literal(K.map((se)=>se.sequence).join(","))})
              `.unprepared}),u((K)=>{for(let se of K)se.attempts=Number(se.attempts)+1;return K}),e.withTransaction),mssql:()=>(x,F)=>e`
            WITH cte AS (
              SELECT TOP ${e.literal(x.toString())} sequence
              FROM ${d} WITH (UPDLOCK, READPAST, ROWLOCK)
              WHERE queue_name = ${t}
              AND state = 'pending'
              AND attempts < ${T}
              AND visible_at <= ${f}
              AND (acquired_at IS NULL OR acquired_at < ${B})
              ORDER BY visible_at ASC, sequence ASC
            )
            UPDATE q
            SET acquired_at = ${f}, acquired_by = ${F}, attempts = q.attempts + 1
            OUTPUT inserted.sequence, inserted.id, inserted.element, inserted.attempts
            FROM ${d} AS q
            INNER JOIN cte ON q.sequence = cte.sequence
          `,orElse:()=>(x,F)=>e`
            UPDATE ${d}
            SET acquired_at = ${f}, acquired_by = ${F}, attempts = attempts + 1
            WHERE sequence IN (
              SELECT sequence FROM ${d}
              WHERE queue_name = ${t}
              AND state = 'pending'
              AND attempts < ${T}
              AND visible_at <= ${f}
              AND (acquired_at IS NULL OR acquired_at < ${B})
              ORDER BY visible_at ASC, sequence ASC
              LIMIT ${e.literal(x.toString())}
            )
            RETURNING sequence, id, element, attempts
          `});return yield*i(function*(){while(!0){yield*q.await,yield*Ef,j.closeUnsafe();let x=Wl(),F=U.current===0?[]:yield*qe(U.current,Q(x));if(F.length===0){yield*hC(it(m),j.await);continue}b.closeUnsafe();for(let K of F)K.attempts=Number(K.attempts),K.lock=x,J.add(K);yield*fA(E,F),yield*b.await,yield*Ef}}).pipe(ki($e),zL,yo(Dt(500)),be),{queue:E,takers:U,pollLatch:q,takenLatch:b}}),idleTimeToLive:kt(30)}),_=e.onDialectOrElse({pg:()=>(t,r)=>e`
        WITH deleted_entries AS (
          DELETE FROM ${d}
          WHERE sequence IN (
            SELECT sequence FROM ${d}
            WHERE state = ${t} AND updated_at <= ${C(r)}
            LIMIT ${e.literal(String(ig))}
          )
          RETURNING 1
        )
        SELECT COUNT(*)::INT AS count FROM deleted_entries
      `.pipe(u((T)=>T[0].count)),mysql:()=>p(function*(t,r){let T=yield*e.reserve,[E,U]=e`
            DELETE FROM ${d}
            WHERE state = ${t} AND updated_at <= ${C(r)}
            LIMIT ${e.literal(String(ig))}
          `.compile();yield*T.execute(E,U,void 0);let q=yield*T.executeValues("SELECT ROW_COUNT()",[]);return Number(q[0][0])},Qe),mssql:()=>(t,r)=>e`
        DELETE TOP (${e.literal(String(ig))}) FROM ${d}
        OUTPUT DELETED.sequence
        WHERE state = ${t} AND updated_at <= ${C(r)}
      `.pipe(u((T)=>T.length)),orElse:()=>(t,r)=>e`
        DELETE FROM ${d}
        WHERE sequence IN (
          SELECT sequence FROM ${d}
          WHERE state = ${t} AND updated_at <= ${C(r)}
          LIMIT ${e.literal(String(ig))}
        )
        RETURNING 1 AS deleted
      `.pipe(u((T)=>T.length))}),M=(t,r)=>_(t,Vu(r)).pipe(na({while:(T)=>T===ig,schedule:Dt(dt(10))}));return P.of({offer:({delay:t,element:r,id:T,name:E})=>Le(v(()=>le(T,E,JSON.stringify(r),t===void 0?f:ce(t))),(U)=>c(new ee({message:"Failed to offer element to persisted queue",cause:U}))).pipe(Ye(()=>e.afterCommit(I(()=>{R.peek(E)?.nudge.openUnsafe()})))),take:(t)=>{R.get(t.name).maxAttempts=t.maxAttempts;let r=jt((T)=>Is(y,t.name).pipe(l(({pollLatch:E,queue:U,takenLatch:q,takers:b})=>{if(b.current++,b.current===1)E.openUnsafe();return to(T(pr(U)),()=>I(()=>{if(b.current--,b.current===0)E.closeUnsafe(),q.openUnsafe();else if(wF(U)===0)q.openUnsafe()}))}),Qe,T,l((E)=>{let U;try{U=JSON.parse(E.element)}catch(q){return X(Z(E,Ip(q)),r)}return de(rt((q)=>{if(q._tag==="Success")return oe(E);let b=pe(q.cause);if(b!==void 0)return Z(E,b.cause);if(Pt(q.cause))return L(E);if(E.attempts>=t.maxAttempts)return Z(E,q.cause);return l(t.retryDelay(E.attempts),(j)=>ie(E,j,q.cause))}),{id:E.id,attempts:E.attempts,element:U})})));return r},cleanup:p(function*({failedTimeToLive:t,timeToLive:r}){if(yield*M("completed",r),t!==void 0)yield*M("failed",t)},Le((t)=>c(new ee({message:"Failed to clean up persisted queue",cause:t}))))})}),Ze=(a)=>nk({"0001_create_table":i(function*(){let e=(yield*zs).withoutTransforms(),n=e(a);yield*e.onDialectOrElse({mysql:()=>e`CREATE TABLE IF NOT EXISTS ${n} (
            sequence BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
            id VARCHAR(36) NOT NULL,
            queue_name VARCHAR(100) NOT NULL,
            element TEXT NOT NULL,
            completed BOOLEAN NOT NULL,
            attempts INT NOT NULL DEFAULT 0,
            last_failure TEXT NULL,
            acquired_at DATETIME NULL,
            acquired_by VARCHAR(36) NULL,
            created_at DATETIME NOT NULL,
            updated_at DATETIME NOT NULL
          )`,pg:()=>e`CREATE TABLE IF NOT EXISTS ${n} (
            sequence SERIAL PRIMARY KEY,
            id VARCHAR(36) NOT NULL,
            queue_name VARCHAR(100) NOT NULL,
            element TEXT NOT NULL,
            completed BOOLEAN NOT NULL,
            attempts INTEGER NOT NULL DEFAULT 0,
            last_failure TEXT NULL,
            acquired_at TIMESTAMP NULL,
            acquired_by UUID NULL,
            created_at TIMESTAMP NOT NULL,
            updated_at TIMESTAMP NOT NULL
          )`,mssql:()=>e`IF NOT EXISTS (SELECT * FROM sysobjects WHERE name=${a} AND xtype='U')
          CREATE TABLE ${n} (
            sequence INT IDENTITY(1,1) PRIMARY KEY,
            id NVARCHAR(36) NOT NULL,
            queue_name NVARCHAR(100) NOT NULL,
            element NVARCHAR(MAX) NOT NULL,
            completed BIT NOT NULL,
            attempts INT NOT NULL DEFAULT 0,
            last_failure NVARCHAR(MAX) NULL,
            acquired_at DATETIME2 NULL,
            acquired_by UNIQUEIDENTIFIER NULL,
            created_at DATETIME2 NOT NULL,
            updated_at DATETIME2 NOT NULL
          )`,orElse:()=>e`CREATE TABLE IF NOT EXISTS ${n} (
            sequence INTEGER PRIMARY KEY AUTOINCREMENT,
            id TEXT NOT NULL,
            queue_name TEXT NOT NULL,
            element TEXT NOT NULL,
            completed BOOLEAN NOT NULL,
            attempts INTEGER NOT NULL DEFAULT 0,
            last_failure TEXT NULL,
            acquired_at DATETIME NULL,
            acquired_by TEXT NULL,
            created_at DATETIME NOT NULL,
            updated_at DATETIME NOT NULL
          )`}),yield*e.onDialectOrElse({mssql:()=>e`IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'idx_${a}_id')
            CREATE UNIQUE INDEX ${e(`idx_${a}_id`)} ON ${n} (id, queue_name)`,mysql:()=>e`CREATE UNIQUE INDEX ${e(`idx_${a}_id`)} ON ${n} (id, queue_name)`.pipe(ke),orElse:()=>e`CREATE UNIQUE INDEX IF NOT EXISTS ${e(`idx_${a}_id`)} ON ${n} (id, queue_name)`}),yield*e.onDialectOrElse({mssql:()=>e`IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'idx_${a}_take')
            CREATE INDEX ${e(`idx_${a}_take`)} ON ${n} (queue_name, completed, attempts, acquired_at)`,mysql:()=>e`CREATE INDEX ${e(`idx_${a}_take`)} ON ${n} (queue_name, completed, attempts, acquired_at)`.pipe(ke),orElse:()=>e`CREATE INDEX IF NOT EXISTS ${e(`idx_${a}_take`)} ON ${n} (queue_name, completed, attempts, acquired_at)`}),yield*e.onDialectOrElse({mssql:()=>e`IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = N'idx_${a}_update')
            CREATE INDEX ${e(`idx_${a}_update`)} ON ${n} (sequence, acquired_by)`,mysql:()=>e`CREATE INDEX ${e(`idx_${a}_update`)} ON ${n} (sequence, acquired_by)`.pipe(ke),orElse:()=>e`CREATE INDEX IF NOT EXISTS ${e(`idx_${a}_update`)} ON ${n} (sequence, acquired_by)`})}),"0002_upgrade_schema":i(function*(){let e=(yield*zs).withoutTransforms(),n=e(a),d=e(`idx_${a}_take`);yield*e.onDialectOrElse({pg:p(function*(){yield*e`DROP INDEX IF EXISTS ${d}`,yield*e`ALTER TABLE ${n}
              ADD COLUMN state VARCHAR(10),
              ADD COLUMN visible_at TIMESTAMP`,yield*e`UPDATE ${n}
              SET state = CASE WHEN completed THEN 'completed' ELSE 'pending' END,
                  visible_at = updated_at`,yield*e`ALTER TABLE ${n}
              ALTER COLUMN sequence TYPE BIGINT,
              ALTER COLUMN id TYPE VARCHAR(255),
              ALTER COLUMN queue_name TYPE VARCHAR(255),
              ALTER COLUMN state SET NOT NULL,
              ALTER COLUMN visible_at SET NOT NULL,
              DROP COLUMN completed`}),mysql:p(function*(){yield*e`DROP INDEX ${d} ON ${n}`,yield*e`ALTER TABLE ${n}
              MODIFY COLUMN id VARCHAR(255) NOT NULL,
              MODIFY COLUMN queue_name VARCHAR(255) NOT NULL,
              MODIFY COLUMN element MEDIUMTEXT NOT NULL,
              MODIFY COLUMN last_failure MEDIUMTEXT NULL,
              ADD COLUMN state VARCHAR(10) NULL,
              ADD COLUMN visible_at DATETIME NULL`,yield*e`UPDATE ${n}
              SET state = CASE WHEN completed THEN 'completed' ELSE 'pending' END,
                  visible_at = updated_at`,yield*e`ALTER TABLE ${n}
              MODIFY COLUMN state VARCHAR(10) NOT NULL,
              MODIFY COLUMN visible_at DATETIME NOT NULL,
              DROP COLUMN completed`}),mssql:p(function*(){let m=`${a}_upgrade`,N=e(m);yield*e`CREATE TABLE ${N} (
              sequence BIGINT IDENTITY(1,1) PRIMARY KEY,
              id NVARCHAR(255) NOT NULL,
              queue_name NVARCHAR(255) NOT NULL,
              element NVARCHAR(MAX) NOT NULL,
              state NVARCHAR(10) NOT NULL,
              attempts INT NOT NULL DEFAULT 0,
              last_failure NVARCHAR(MAX) NULL,
              visible_at DATETIME2 NOT NULL,
              acquired_at DATETIME2 NULL,
              acquired_by UNIQUEIDENTIFIER NULL,
              created_at DATETIME2 NOT NULL,
              updated_at DATETIME2 NOT NULL
            )`,yield*e`SET IDENTITY_INSERT ${N} ON;
              INSERT INTO ${N}
              (sequence, id, queue_name, element, state, attempts, last_failure, visible_at,
                acquired_at, acquired_by, created_at, updated_at)
              SELECT sequence, id, queue_name, element,
                CASE WHEN completed = 1 THEN 'completed' ELSE 'pending' END,
                attempts, last_failure, updated_at, acquired_at, acquired_by, created_at, updated_at
              FROM ${n};
              SET IDENTITY_INSERT ${N} OFF`,yield*e`DROP TABLE ${n}`,yield*e`EXEC sp_rename ${m}, ${a}`,yield*e`CREATE UNIQUE INDEX ${e(`idx_${a}_id`)} ON ${n} (id, queue_name)`,yield*e`CREATE INDEX ${e(`idx_${a}_update`)} ON ${n} (sequence, acquired_by)`}),orElse:p(function*(){let m=`${a}_upgrade`,N=e(m);yield*e`DROP INDEX IF EXISTS ${d}`,yield*e`CREATE TABLE ${N} (
              sequence INTEGER PRIMARY KEY AUTOINCREMENT,
              id TEXT NOT NULL,
              queue_name TEXT NOT NULL,
              element TEXT NOT NULL,
              state TEXT NOT NULL,
              attempts INTEGER NOT NULL DEFAULT 0,
              last_failure TEXT NULL,
              visible_at DATETIME NOT NULL,
              acquired_at DATETIME NULL,
              acquired_by TEXT NULL,
              created_at DATETIME NOT NULL,
              updated_at DATETIME NOT NULL
            )`,yield*e`INSERT INTO ${N}
              (sequence, id, queue_name, element, state, attempts, last_failure, visible_at,
                acquired_at, acquired_by, created_at, updated_at)
              SELECT sequence, id, queue_name, element,
                CASE WHEN completed THEN 'completed' ELSE 'pending' END,
                attempts, last_failure, updated_at, acquired_at, acquired_by, created_at, updated_at
              FROM ${n}`,yield*e`DROP TABLE ${n}`,yield*e`ALTER TABLE ${N} RENAME TO ${n}`,yield*e`CREATE UNIQUE INDEX ${e(`idx_${a}_id`)} ON ${n} (id, queue_name)`,yield*e`CREATE INDEX ${e(`idx_${a}_update`)} ON ${n} (sequence, acquired_by)`})}),yield*e.onDialectOrElse({mssql:()=>e`CREATE INDEX ${d} ON ${n} (queue_name, visible_at)
            WHERE state = 'pending'`,mysql:()=>e`CREATE INDEX ${d} ON ${n} (queue_name, state, visible_at)`,pg:()=>e`CREATE INDEX ${d} ON ${n} (queue_name, visible_at)
            WHERE state = 'pending'`,orElse:()=>e`CREATE INDEX ${d} ON ${n} (queue_name, visible_at)
            WHERE state = 'pending'`})})}),je=Wn(Ie,Y(P));
export{boe,wUe};
