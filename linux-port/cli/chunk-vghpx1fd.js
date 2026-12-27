// @bun @bytecode
import{vl,ra,QO,lc}from"./chunk-hb8pp2dy.js";import{wUe}from"./chunk-zsvxqmj6.js";import{e$e,rU,H$e}from"./chunk-pb1qndsp.js";import{i8e}from"./chunk-a39pbtqb.js";import{r1,vu,uie}from"./chunk-a34m88vs.js";import{qI,m0,a1}from"./chunk-nhb4z00m.js";import{au}from"./chunk-7qydc86j.js";import{Pm,SF,un,$ie}from"./chunk-v1fyp7cj.js";import{o,H,y,z,_e,MH,xk,ot}from"./chunk-gq5p97kr.js";import{V,PH,Of,Hr,dt,kt,Re,FD,mf,VR,Om,Pt,G$,gT,fr,at,gH,ct,The,Mo,wt,Ru,Y,tH,o8,Mp,Mt,s,v,I,D,tr,i,c,Ke,xH,l,Lt,u,de,xe,me,n8,h,tn,it,Ct,GD,hi,jt,be,p,Lu,gge}from"./chunk-ahnmg0q2.js";import{r,Ae,qo,Wn}from"./chunk-qc83rtgv.js";import{S}from"./chunk-dyefb7r9.js";var Me={};S(Me,{CircuitBreaker:()=>ie,CircuitBreakerError:()=>P,CircuitBreakerErrorReason:()=>Se,CircuitBreakerStore:()=>G,CircuitBreakerStoreError:()=>Z,CircuitHalfOpen:()=>B,CircuitOpen:()=>N,ErrorTypeId:()=>K,TypeId:()=>j,consecutive:()=>ze,failure:()=>ve,ignored:()=>oe,layer:()=>We,layerStoreMemory:()=>Xe,layerStoreRedis:()=>Ye,layerStoreRedisConfig:()=>je,make:()=>ke,rate:()=>Be,success:()=>ye});var De={};S(De,{make:()=>et});var Fe={};S(Fe,{ErrorTypeId:()=>Q,RateLimitExceeded:()=>W,RateLimitStoreError:()=>L,RateLimiter:()=>le,RateLimiterError:()=>U,RateLimiterErrorReason:()=>Ge,RateLimiterStore:()=>F,TypeId:()=>J,layer:()=>tt,layerStoreMemory:()=>rt,layerStoreRedis:()=>mt,layerStoreRedisConfig:()=>pt,make:()=>Oe,makeStoreRedis:()=>se,makeWithRateLimiter:()=>nt,sleep:()=>Ue});var Ie={};S(Ie,{TypeId:()=>ee,UserDirectories:()=>ce,layer:()=>_t,layerPlatform:()=>bt,make:()=>fe});var j="~effect/persistence/CircuitBreaker",ie=V(j),ke=p(function*(e){let n=yield*G,m=yield*Ct,g=yield*Pm(128);yield*wt(m,SF(g,at));let k=PH(e.maxOpenDuration??"1 hour"),x=e.onStoreError??"allow",A=$e(e.openDuration),a=(f)=>f===void 0?D:un(g,[f]),_=(f,d)=>f._tag==="Ignored"||f._tag==="Success"&&(d.probe||e.tripPolicy._tag==="Consecutive")?s(Hr):u(A(d.consecutiveOpenings+1),(t)=>f._tag==="Failure"&&f.retryAfter!==void 0?mf(t,FD(f.retryAfter,k)):t),E=(f,{classify:d,key:t})=>jt((w)=>GD(p(function*(T){let R=yield*Lt(Mo(n.admit(t),T));if(ct(R)){let te=gT(R.cause);if(x==="fail"||te._tag==="None"||te.value.reason._tag!=="CircuitBreakerStoreError")return yield*Ke(R.cause);return yield*ne("CircuitBreaker store unavailable, running the call unrecorded",R.cause),yield*w(f)}let M=R.value;yield*a(M.transition);let b=yield*Lt(w(f)),C=yield*Ne(b,d,w),ue=gH(C)?C.value:oe;if(yield*n.record({key:t,generation:M.generation,outcome:ue._tag,tripPolicy:e.tripPolicy,openFor:yield*_(ue,M)}).pipe(l(a),n8(Om,(te,Le)=>ne("CircuitBreaker failed to record an outcome",Le))),gH(C))return yield*b;return yield*Ke(ct(b)?G$(b.cause,C.cause):C.cause)})));return ie.of({[j]:j,execute:r(2,E),state:n.state,transitions:$ie(g)})}),We=(e)=>Y(ie,ke(e)),ne=(e,n)=>xH((m)=>{let g=m.getRef(The);return g===void 0?D:gge(g)(e,n)}),Ne=(e,n,m)=>{if(ct(e)&&Pt(e.cause))return s(fr(oe));if(n===void 0)return s(fr(gH(e)?ye:ve()));return Lt(m(v(()=>{let g=n(e);return Mt(g)?g:s(g)})))},$e=(e)=>{if(!o8(e)){let n=s(PH(e));return()=>n}return(n)=>i(function*(){let m=yield*Mp(e),g=yield*tH,k=Hr;for(let x=1;x<=n;x++){let A=yield*Lt(m(g,x));if(ct(A))break;k=A.value[1],g+=Re(k)}return k})},ze=(e)=>{if(!Number.isInteger(e)||e<1)throw RangeError(`CircuitBreaker.consecutive: failures must be an integer >= 1, got ${e}`);return{_tag:"Consecutive",failures:e}},Be=(e)=>{let n=e.threshold??0.5,m=e.size??100,g=e.minimumCalls??m;if(!(n>=0&&n<=1))throw RangeError(`CircuitBreaker.rate: threshold must be in [0, 1], got ${n}`);if(!Number.isInteger(m)||m<1)throw RangeError(`CircuitBreaker.rate: size must be an integer >= 1, got ${m}`);if(!Number.isInteger(g)||g<1||g>m)throw RangeError(`CircuitBreaker.rate: minimumCalls must be an integer in [1, size], got ${g}`);return{_tag:"Rate",threshold:n,minimumCalls:g,size:m}},ye={_tag:"Success"},oe={_tag:"Ignored"},ve=(e)=>({_tag:"Failure",retryAfter:e?.retryAfter===void 0?void 0:PH(e.retryAfter)});class N extends ot("effect/persistence/CircuitBreaker/CircuitOpen")({_tag:z("CircuitOpen"),key:H,retryAfter:xk}){get message(){return"Circuit open"}}class B extends ot("effect/persistence/CircuitBreaker/CircuitHalfOpen")({_tag:z("CircuitHalfOpen"),key:H}){get message(){return"Circuit half-open"}}class Z extends ot("effect/persistence/CircuitBreaker/CircuitBreakerStoreError")({_tag:z("CircuitBreakerStoreError"),message:H,cause:o(MH())}){}var Se=y([N,B,Z]),K="~effect/persistence/CircuitBreaker/CircuitBreakerError";class P extends ot(K)({_tag:z("CircuitBreakerError"),reason:Se}){constructor(e){if("cause"in e.reason)super({...e,cause:e.reason.cause});else super(e)}[K]=K;get message(){return this.reason.message}}class G extends V()("effect/persistence/CircuitBreaker/CircuitBreakerStore"){}var Xe=(e)=>Ru(G,()=>{let n=Re(PH(e?.idleTimeToLive??"1 hour")),m=new Map,g=0,k=0,x=(d,t)=>{switch(d.state){case"Closed":return t-d.lastActivity>=n;case"Open":return t-Math.max(d.lastActivity,d.openUntil)>=n;case"HalfOpen":return!d.probing&&t-d.lastActivity>=n}},A=(d)=>{if(d-k<n)return;k=d;for(let[t,w]of m)if(x(w,d))m.delete(t)},a=(d,t)=>{let w=m.get(d);return w!==void 0&&!x(w,t)?w:void 0},_=(d)=>{d.streak=0,d.ring=[],d.ringFailures=0},E=(d,t,w,T,R)=>(t.state="Open",t.generation=g++,t.lastOpenFor=Re(T),t.openUntil=R+t.lastOpenFor,t.consecutiveOpenings++,t.probing=!1,_(t),{key:d,from:w,to:"Open",retryAfter:T,consecutiveOpenings:t.consecutiveOpenings}),f=(d,t)=>{if(t._tag==="Consecutive")return d.streak>=t.failures;return d.ring.length>=t.minimumCalls&&d.ringFailures>0&&d.ringFailures/d.ring.length>=t.threshold};return G.of({admit:(d)=>l(tH,(t)=>{A(t);let w=a(d,t);if(w===void 0)w={state:"Closed",generation:g++,lastActivity:t,streak:0,ring:[],ringFailures:0,openUntil:0,consecutiveOpenings:0,lastOpenFor:0,resetAt:0,probing:!1},m.set(d,w);let T;switch(w.state){case"Closed":{if(w.consecutiveOpenings>0&&t>=w.resetAt)w.consecutiveOpenings=0;break}case"Open":{if(t<w.openUntil)return c(new P({reason:new N({key:d,retryAfter:dt(w.openUntil-t)})}));w.state="HalfOpen",T={key:d,from:"Open",to:"HalfOpen"};break}case"HalfOpen":{if(w.probing)return c(new P({reason:new B({key:d})}));break}}if(w.lastActivity=t,w.state==="HalfOpen")w.probing=!0,w.generation=g++;return s({generation:w.generation,probe:w.state==="HalfOpen",consecutiveOpenings:w.consecutiveOpenings,transition:T})}),record:({generation:d,key:t,openFor:w,outcome:T,tripPolicy:R})=>u(tH,(M)=>{let b=a(t,M);if(b===void 0||b.generation!==d)return;if(b.lastActivity=M,b.state==="HalfOpen")switch(T){case"Ignored":{b.probing=!1;return}case"Failure":return E(t,b,"HalfOpen",w,M);case"Success":return b.state="Closed",b.generation=g++,b.resetAt=M+b.lastOpenFor,b.probing=!1,_(b),{key:t,from:"HalfOpen",to:"Closed"}}if(b.state!=="Closed"||T==="Ignored")return;let C=T==="Failure";if(b.streak=C?b.streak+1:0,R._tag==="Rate"){if(b.ring.push(C),C)b.ringFailures++;while(b.ring.length>R.size)if(b.ring.shift())b.ringFailures--}return f(b,R)?E(t,b,"Closed",w,M):void 0}),state:(d)=>u(tH,(t)=>{let w=a(d,t);if(w===void 0)return{_tag:"Closed",key:d};switch(w.state){case"Closed":return{_tag:"Closed",key:d};case"Open":return{_tag:"Open",key:d,retryAfter:dt(Math.max(0,w.openUntil-t)),consecutiveOpenings:w.consecutiveOpenings};case"HalfOpen":return{_tag:"HalfOpen",key:d,probing:w.probing,consecutiveOpenings:w.consecutiveOpenings}}})})}),Ye=(e)=>Y(G,Te(e)),je=(e)=>Y(G,l(QO(e),Te)),Te=p(function*(e){let n=yield*r1,m=e?.prefix??"circuitbreaker:",g=pe(e?.probeLease??"10 seconds"),k=pe(e?.idleTimeToLive??"1 hour"),x=dt(g/3),A=n.eval(Ze),a=n.eval(qe),_=n.eval(Qe),E=n.eval(Je),f=(t)=>(w)=>new P({reason:new Z({message:t,cause:w.cause})}),d=p(function*(t,w){while(!0)if(yield*it(x),(yield*E(t,w,g,k).pipe(n8(Om,(R,M)=>de(ne("CircuitBreaker failed to renew a probe lease, retrying",M),1))))!==1)return});return G.of({admit:p(function*(t){let w=`${m}${t}`,T=yield*A(w,g,k).pipe(h(f("Failed to admit a call through the circuit")));switch(T[0]){case"open":return yield*new P({reason:new N({key:t,retryAfter:dt(Math.max(0,Number(T[1])))})});case"halfopen":return yield*new P({reason:new B({key:t})})}let[,R,M,b,C]=T;if(M===1)yield*d(w,R).pipe(hi,be);return{generation:Number(R),probe:M===1,consecutiveOpenings:Number(b),transition:C===1?{key:t,from:"Open",to:"HalfOpen"}:void 0}}),record:({generation:t,key:w,openFor:T,outcome:R,tripPolicy:M})=>a(`${m}${w}`,String(t),R,M,Math.max(0,Math.ceil(Re(T))),k).pipe(h(f("Failed to record an outcome")),u(([b,C])=>{switch(b){case"closed-open":case"halfopen-open":return{key:w,from:b==="closed-open"?"Closed":"HalfOpen",to:"Open",retryAfter:T,consecutiveOpenings:Number(C)};case"halfopen-closed":return{key:w,from:"HalfOpen",to:"Closed"};default:return}})),state:(t)=>_(`${m}${t}`).pipe(h(f("Failed to read the circuit state")),u(([w,T,R,M])=>{switch(w){case"Open":return{_tag:"Open",key:t,retryAfter:dt(Math.max(0,Number(T))),consecutiveOpenings:Number(R)};case"HalfOpen":return{_tag:"HalfOpen",key:t,probing:M===1,consecutiveOpenings:Number(R)};default:return{_tag:"Closed",key:t}}}))})}),pe=(e)=>Math.max(1,Math.ceil(Re(PH(e)))),q=`
local maxValue = 1125899906842624
local function bounded(value, min)
  local n = tonumber(value)
  if n == nil or n ~= n or n < min or n > maxValue then return nil end
  return n
end
local function positive(value) return bounded(value, 1) end
local function nonNegative(value) return bounded(value, 0) end
local function int(n) return string.format("%.0f", n) end
local time = redis.call("TIME")
local nowMicros = tonumber(time[1]) * 1000000 + tonumber(time[2])
local now = math.floor(nowMicros / 1000)
local function nextGeneration(current)
  return int(math.max((tonumber(current) or 0) + 1, nowMicros))
end
`,Ze=vu((e,n,m)=>[e,n,m],{numberOfKeys:1,lua:`${q}
local key = KEYS[1]
local lease = positive(ARGV[1])
local idle = positive(ARGV[2])
if not lease or not idle then
  return redis.error_reply("CircuitBreaker admit: invalid arguments")
end

local fields = redis.call("HMGET", key, "state", "generation", "openUntil", "openings", "leaseUntil", "resetAt")
local state = fields[1]
local generation = fields[2]
local openings = tonumber(fields[4]) or 0

if not state then
  generation = nextGeneration(0)
  redis.call("HSET", key, "state", "Closed", "generation", generation)
  redis.call("PEXPIRE", key, int(idle))
  return { "ok", generation, 0, 0, 0 }
end

if state == "Closed" then
  -- A call admitted before this reset can still trip the circuit. It opens
  -- with the openFor it computed from its older count, and the stored count
  -- restarts at 1.
  if openings > 0 and now >= (tonumber(fields[6]) or 0) then
    openings = 0
    redis.call("HSET", key, "openings", 0)
  end
  redis.call("PEXPIRE", key, int(idle))
  return { "ok", generation, 0, openings, 0 }
end

local moved = 0
if state == "Open" then
  local openUntil = tonumber(fields[3]) or 0
  if now < openUntil then
    return { "open", openUntil - now }
  end
  moved = 1
elseif (tonumber(fields[5]) or 0) > now then
  return { "halfopen" }
end

-- Every probe admission, including a takeover of a lapsed lease, starts a
-- new generation.
generation = nextGeneration(generation)
redis.call("HSET", key, "state", "HalfOpen", "generation", generation, "leaseUntil", int(now + lease))
redis.call("PEXPIRE", key, int(lease + idle))
return { "ok", generation, 1, openings, moved }
`}).withReturnType(),qe=vu((e,n,m,g,k,x)=>[e,n,m,g._tag,...g._tag==="Consecutive"?[g.failures,0,0]:[g.threshold,g.minimumCalls,g.size],k,x],{numberOfKeys:1,lua:`${q}
local key = KEYS[1]
local expected = ARGV[1]
local outcome = ARGV[2]
local policy = ARGV[3]
local openFor = nonNegative(ARGV[7])
local idle = positive(ARGV[8])
local valid = openFor ~= nil and idle ~= nil and
  (outcome == "Success" or outcome == "Failure" or outcome == "Ignored")
local failuresNeeded, threshold, minimumCalls, size
if policy == "Consecutive" then
  failuresNeeded = positive(ARGV[4])
  valid = valid and failuresNeeded ~= nil
elseif policy == "Rate" then
  threshold = nonNegative(ARGV[4])
  minimumCalls = positive(ARGV[5])
  size = positive(ARGV[6])
  valid = valid and threshold ~= nil and threshold <= 1 and minimumCalls ~= nil and size ~= nil and
    minimumCalls <= size
else
  valid = false
end
if not valid then
  return redis.error_reply("CircuitBreaker record: invalid arguments")
end

local fields = redis.call("HMGET", key, "state", "generation", "streak", "ring", "failures", "openings", "lastOpenFor")
local state = fields[1]
if not state or fields[2] ~= expected then
  return { "none", 0 }
end
local openings = tonumber(fields[6]) or 0

local function open()
  openings = openings + 1
  redis.call(
    "HSET", key,
    "state", "Open",
    "generation", nextGeneration(fields[2]),
    "openUntil", int(now + openFor),
    "openings", openings,
    "lastOpenFor", int(openFor),
    "streak", 0,
    "ring", "",
    "failures", 0,
    "leaseUntil", 0
  )
  redis.call("PEXPIRE", key, int(openFor + idle))
end

if state == "HalfOpen" then
  if outcome == "Ignored" then
    -- A new generation fences a renewal already on its way, so the freed slot
    -- stays free.
    redis.call("HSET", key, "generation", nextGeneration(fields[2]), "leaseUntil", 0)
    redis.call("PEXPIRE", key, int(idle))
    return { "none", openings }
  end
  if outcome == "Failure" then
    open()
    return { "halfopen-open", openings }
  end
  redis.call(
    "HSET", key,
    "state", "Closed",
    "generation", nextGeneration(fields[2]),
    "resetAt", int(now + (tonumber(fields[7]) or 0)),
    "streak", 0,
    "ring", "",
    "failures", 0,
    "leaseUntil", 0
  )
  redis.call("PEXPIRE", key, int(idle))
  return { "halfopen-closed", openings }
end

if state ~= "Closed" then
  return { "none", openings }
end
if outcome == "Ignored" then
  redis.call("PEXPIRE", key, int(idle))
  return { "none", openings }
end

local failed = outcome == "Failure"
local streak = failed and (tonumber(fields[3]) or 0) + 1 or 0
local trips
local ring = fields[4] or ""
local failures = tonumber(fields[5]) or 0
if policy == "Consecutive" then
  trips = streak >= failuresNeeded
else
  ring = ring .. (failed and "1" or "0")
  if failed then failures = failures + 1 end
  if #ring > size then
    local _, dropped = string.gsub(string.sub(ring, 1, #ring - size), "1", "")
    failures = failures - dropped
    ring = string.sub(ring, #ring - size + 1)
  end
  trips = #ring >= minimumCalls and failures > 0 and failures / #ring >= threshold
end

if trips then
  open()
  return { "closed-open", openings }
end
redis.call("HSET", key, "streak", streak, "ring", ring, "failures", failures)
redis.call("PEXPIRE", key, int(idle))
return { "none", openings }
`}).withReturnType(),Qe=vu((e)=>[e],{numberOfKeys:1,lua:`${q}
local fields = redis.call("HMGET", KEYS[1], "state", "openUntil", "openings", "leaseUntil")
local state = fields[1]
if not state then
  return { "Closed", 0, 0, 0 }
end
local remaining = math.max(0, (tonumber(fields[2]) or 0) - now)
local probing = (tonumber(fields[4]) or 0) > now and 1 or 0
return { state, remaining, tonumber(fields[3]) or 0, probing }
`}).withReturnType(),Je=vu((e,n,m,g)=>[e,n,m,g],{numberOfKeys:1,lua:`${q}
local key = KEYS[1]
local lease = positive(ARGV[2])
local idle = positive(ARGV[3])
if not lease or not idle then
  return redis.error_reply("CircuitBreaker renew: invalid arguments")
end
local fields = redis.call("HMGET", key, "state", "generation")
if fields[1] ~= "HalfOpen" or fields[2] ~= ARGV[1] then
  return 0
end
redis.call("HSET", key, "leaseUntil", int(now + lease))
redis.call("PEXPIRE", key, int(lease + idle))
return 1
`}).withReturnType();var Ce="~effect/persistence/PersistedCache",et=p(function*(e,n){let m=yield*(yield*rU).make({storeId:n.storeId,timeToLive:n.timeToLive}),g=yield*qI(p(function*(k){let x=yield*m.get(k).pipe(me("SchemaError",()=>tr));if(x)return yield*x;let A=yield*Lt(v(()=>e(k)));return yield*m.set(k,A),yield*A}),{timeToLive:n.inMemoryTTL??qo(kt(10)),capacity:n.inMemoryCapacity??1024,requireServicesAt:n.requireServicesAt});return Ae({[Ce]:Ce,inMemory:g,get:(k)=>m0(g,k),invalidate:(k)=>l(m.remove(k),()=>a1(g,k))})});var J="~effect/persistence/RateLimiter",le=V(J),Oe=i(function*(){let e=yield*F;return Ae({[J]:J,adaptiveConsume:e.adaptiveConsume,adaptiveFeedback:e.adaptiveFeedback,consume(n){let m=n.tokens??1,g=n.onExceeded??"fail",k=n.algorithm??"fixed-window",x=mf(PH(n.window),dt(1)),A=Re(x),a=VR(x,n.limit),_=Re(a);if(g==="fail"&&m>n.limit)return c(new U({reason:new W({key:n.key,retryAfter:x,limit:n.limit,remaining:0})}));if(k==="fixed-window")return l(e.fixedWindow({key:n.key,tokens:m,refillRate:a,limit:g==="fail"?n.limit:void 0}),([E,f])=>{if(g==="fail"){let M=n.limit-E;if(M<0)return c(new U({reason:new W({key:n.key,retryAfter:dt(f),limit:n.limit,remaining:0})}));return s({delay:Hr,limit:n.limit,remaining:M,resetAfter:dt(f)})}let t=E*_-f,T=Math.floor((E-1)/n.limit)*A-t,R=T<=0?Hr:dt(T);return s({delay:R,limit:n.limit,remaining:n.limit-E,resetAfter:dt(f)})});return l(e.tokenBucket({key:n.key,tokens:m,limit:n.limit,refillRate:a,allowOverflow:g==="delay"}),([E,f])=>{let d=dt(Math.max(0,Math.ceil(-E)*_-f)),t=dt(Math.max(0,Math.ceil(n.limit-E)*_-f));if(g==="fail"&&E<0)return c(new U({reason:new W({key:n.key,retryAfter:d,limit:n.limit,remaining:0})}));return s({delay:d,limit:n.limit,remaining:E,resetAfter:t})})}})}),tt=Y(le,Oe),nt=le.use((e)=>s((n)=>(m)=>l(e.consume(n),({delay:g})=>{if(Of(g))return m;return tn(m,g)})));function Ue(e,n){if(n===void 0)return(m)=>Ue(e,m);return l(e.consume({...n,onExceeded:"delay"}),(m)=>{if(Of(m.delay))return s(m);return de(it(m.delay),m)})}var Q="~effect/persistence/RateLimiter/RateLimiterError";class W extends ot("effect/persistence/RateLimiter/RateLimitExceeded")({_tag:z("RateLimitExceeded"),retryAfter:xk,key:H,limit:_e,remaining:_e}){get message(){return"Rate limit exceeded"}}class L extends ot("effect/persistence/RateLimiter/RateLimitStoreError")({_tag:z("RateLimitStoreError"),message:H,cause:o(MH())}){}var Ge=y([W,L]);class U extends ot(Q)({_tag:z("RateLimiterError"),reason:Ge}){constructor(e){if("cause"in e.reason)super({...e,cause:e.reason.cause});else super(e)}[Q]=Q;get message(){return this.reason.message}}class F extends V()("effect/persistence/RateLimiter/RateLimiterStore"){}var X=60000,He=3600000,ae=(e)=>{if(Number.isNaN(e)||e<=0)return 1;return Math.min(e,He)},rt=Ru(F,()=>{let e=new Map,n=new Map,m=new Map,g=(a,_)=>{let E=m.get(a);if(!E)return;if(E.expiresAt<=_){m.delete(a);return}return E},k=(a)=>a+X,x=(a,_)=>a+Re(_)+X,A=(a,_)=>a+_+X;return F.of({fixedWindow:(a)=>Lu((_)=>I(()=>{let E=Re(a.refillRate),f=_.currentTimeMillisUnsafe(),d=e.get(a.key);if(!d||d.expiresAt<=f)d={count:0,expiresAt:f},e.set(a.key,d);if(a.limit&&d.count+a.tokens>a.limit)return[d.count+a.tokens,d.expiresAt-f];return d.count+=a.tokens,d.expiresAt+=E*a.tokens,[d.count,d.expiresAt-f]})),tokenBucket:(a)=>Lu((_)=>I(()=>{let E=Re(a.refillRate),f=_.currentTimeMillisUnsafe(),d=n.get(a.key);if(!d)d={tokens:a.limit,lastRefill:f},n.set(a.key,d);let t=Math.floor((f-d.lastRefill)/E);if(t>0)d.tokens=Math.min(a.limit,d.tokens+t),d.lastRefill+=t*E;if(d.tokens>=a.limit)d.lastRefill=f;let w=d.tokens-a.tokens;if(a.allowOverflow||w>=0)d.tokens=w;return[w,Math.max(0,f-d.lastRefill)]})),adaptiveConsume:(a)=>Lu((_)=>I(()=>{let E=_.currentTimeMillisUnsafe(),f=g(a.key,E);if(!f)return{delay:Hr,epoch:0,phase:"inactive"};if(f.phase==="cooldown"){if(f.cooldownUntil>E)return{delay:dt(f.cooldownUntil-E),epoch:f.epoch,phase:"cooldown"};return f.phase="learning",f.epoch+=1,f.learningStartedAt=E,f.observedTokens=a.tokens,f.expiresAt=x(E,a.fallbackWindow),{delay:Hr,epoch:f.epoch,phase:"learning"}}if(f.phase==="learning")return f.observedTokens+=a.tokens,{delay:Hr,epoch:f.epoch,phase:f.phase};if(f.phase==="learned"){let d=f.learnedWindowMillis/f.learnedLimit;if(f.cooldownUntil<=E)f.observedTokens=0,f.cooldownUntil=E;f.observedTokens+=a.tokens,f.cooldownUntil+=d*a.tokens;let t=f.cooldownUntil-E,T=f.observedTokens*d-t,M=Math.floor((f.observedTokens-1)/f.learnedLimit)*f.learnedWindowMillis-T;return{delay:M<=0?Hr:dt(M),epoch:f.epoch,phase:f.phase}}return{delay:Hr,epoch:f.epoch,phase:f.phase}})),adaptiveFeedback:(a)=>Lu((_)=>I(()=>{if(a.status!==429||a.retryAfter===void 0)return;let E=ae(Re(a.retryAfter)),f=_.currentTimeMillisUnsafe(),d=f+E,t=g(a.key,f);if(!t){if(a.epoch!==0)return;m.set(a.key,{phase:"cooldown",epoch:0,cooldownUntil:d,learningStartedAt:0,observedTokens:0,learnedLimit:0,learnedWindowMillis:0,expiresAt:k(d)});return}if(t.epoch!==a.epoch)return;if(t.phase==="cooldown"){t.cooldownUntil=Math.max(t.cooldownUntil,d),t.expiresAt=k(t.cooldownUntil);return}if(t.phase==="learning"){let w=t.observedTokens-a.tokens;if(w<=0){t.phase="cooldown",t.cooldownUntil=d,t.learningStartedAt=0,t.observedTokens=0,t.learnedLimit=0,t.learnedWindowMillis=0,t.expiresAt=k(d);return}let T=ae(f-t.learningStartedAt+E);t.phase="learned",t.epoch+=1,t.cooldownUntil=t.learningStartedAt+T,t.observedTokens=w,t.learnedLimit=w,t.learnedWindowMillis=T,t.expiresAt=A(f,T);return}if(t.phase==="learned")t.phase="cooldown",t.cooldownUntil=d,t.learningStartedAt=0,t.observedTokens=0,t.learnedLimit=0,t.learnedWindowMillis=0,t.expiresAt=k(d)}))})}),se=p(function*(e){let n=e?.prefix??"ratelimiter:",m=yield*r1,g=m.eval(lt),k=m.eval(st),x=m.eval(ft),A=m.eval(ut);return F.of({fixedWindow(a){let _=`${n}${a.key}`,E=Re(a.refillRate);return h(u(g(_,a.tokens,E,a.limit),([f,d])=>[Number(f),d]),(f)=>new U({reason:new L({message:"Failed to execute fixedWindow rate limiting command",cause:f.cause})}))},tokenBucket(a){let _=`${n}${a.key}`,E=`${_}:refill`,f=Re(a.refillRate);return Lu((d)=>h(u(k(_,E,a.tokens,f,a.limit,d.currentTimeMillisUnsafe(),a.allowOverflow?1:0),([t,w])=>[Number(t),Number(w)]),(t)=>new U({reason:new L({message:"Failed to execute tokenBucket rate limiting command",cause:t})})))},adaptiveConsume(a){let _=`${n}${a.key}:adaptive`;return u(h(x(_,a.tokens,Re(a.fallbackWindow),X),(E)=>new U({reason:new L({message:"Failed to execute adaptiveConsume rate limiting command",cause:E.cause})})),([E,f,d])=>({delay:E<=0?Hr:dt(E),epoch:f,phase:d}))},adaptiveFeedback(a){if(a.status!==429||a.retryAfter===void 0)return D;let _=ae(Re(a.retryAfter)),E=`${n}${a.key}:adaptive`;return xe(h(A(E,a.epoch,a.tokens,_,X,He),(f)=>new U({reason:new L({message:"Failed to execute adaptiveFeedback rate limiting command",cause:f.cause})})))}})}),lt=vu((e,n,m,g)=>[e,n,m,g],{numberOfKeys:1,lua:`
local key = KEYS[1]
local tokens = tonumber(ARGV[1])
local refillms = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local current = tonumber(redis.call("GET", key))

if not current then
  local nextpttl = math.max(1, math.ceil(refillms * tokens))
  redis.call("SET", key, tokens, "PX", nextpttl)
  return { string.format("%.17g", tokens), nextpttl }
end

local currentpttl = tonumber(redis.call("PTTL", key) or "0")
local next = current + tokens
if limit and next > limit then
  return { string.format("%.17g", next), currentpttl }
end

local nextpttl = math.max(1, math.ceil(currentpttl + (refillms * tokens)))
redis.call("SET", key, next, "PX", nextpttl)
-- Use 17 significant digits to round-trip fractional token counts.
return { string.format("%.17g", next), nextpttl }
`}).withReturnType(),st=vu((e,n,m,g,k,x,A)=>[e,n,m,g,k,x,A],{numberOfKeys:2,lua:`
local key = KEYS[1]
local last_refill_key = KEYS[2]
local tokens = tonumber(ARGV[1])
local refill_ms = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local now = tonumber(ARGV[4])
local overflow = ARGV[5] == "1"
local current = tonumber(redis.call("GET", key))
local last_refill = tonumber(redis.call("GET", last_refill_key))

if not current then current = limit end
if not last_refill then last_refill = now end

local elapsed = now - last_refill
local refill_amount = math.floor(elapsed / refill_ms)
if refill_amount > 0 then
  current = math.min(current + refill_amount, limit)
  last_refill = last_refill + (refill_amount * refill_ms)
end
if current >= limit then
  last_refill = now
end

local next = current - tokens
local stored = current
if next >= 0 or overflow then
  stored = next
end

elapsed = math.max(0, now - last_refill)
local ttl = math.ceil(math.ceil(limit - stored) * refill_ms - elapsed)
if ttl < 1 then ttl = 1 end
redis.call("SET", key, stored, "PX", ttl)
redis.call("SET", last_refill_key, last_refill, "PX", ttl)
-- Use 17 significant digits to round-trip both numbers.
return { string.format("%.17g", next), string.format("%.17g", elapsed) }
`}).withReturnType(),ft=vu((e,n,m,g)=>[e,n,m,g],{numberOfKeys:1,lua:`
local key = KEYS[1]
local tokens = tonumber(ARGV[1])
local fallback_window_ms = tonumber(ARGV[2])
local ttl_grace_ms = tonumber(ARGV[3])

local time = redis.call("TIME")
local now = (tonumber(time[1]) * 1000) + math.floor(tonumber(time[2]) / 1000)

local phase = redis.call("HGET", key, "phase")
if not phase then
  return { 0, 0, "inactive" }
end

local epoch = tonumber(redis.call("HGET", key, "epoch") or "0")

if phase == "cooldown" then
  local cooldown_until = tonumber(redis.call("HGET", key, "cooldownUntil") or "0")
  if cooldown_until > now then
    return { math.ceil(cooldown_until - now), epoch, "cooldown" }
  end

  epoch = epoch + 1
  redis.call(
    "HSET",
    key,
    "phase",
    "learning",
    "epoch",
    epoch,
    "cooldownUntil",
    0,
    "learningStartedAt",
    now,
    "observedTokens",
    tokens,
    "learnedLimit",
    0,
    "learnedWindowMillis",
    0
  )
  redis.call("PEXPIRE", key, math.max(1, math.ceil(fallback_window_ms + ttl_grace_ms)))
  return { 0, epoch, "learning" }
end

if phase == "learning" then
  local observed_tokens = tonumber(redis.call("HGET", key, "observedTokens") or "0") + tokens
  redis.call("HSET", key, "observedTokens", observed_tokens)
  return { 0, epoch, "learning" }
end

if phase == "learned" then
  local cooldown_until = tonumber(redis.call("HGET", key, "cooldownUntil") or "0")
  local observed_tokens = tonumber(redis.call("HGET", key, "observedTokens") or "0")
  local learned_limit = tonumber(redis.call("HGET", key, "learnedLimit") or "0")
  local learned_window_ms = tonumber(redis.call("HGET", key, "learnedWindowMillis") or "0")
  local refill_rate_ms = learned_window_ms / learned_limit

  if cooldown_until <= now then
    observed_tokens = 0
    cooldown_until = now
  end

  observed_tokens = observed_tokens + tokens
  cooldown_until = cooldown_until + (refill_rate_ms * tokens)

  local ttl = cooldown_until - now
  local ttl_total = observed_tokens * refill_rate_ms
  local elapsed = ttl_total - ttl
  local window_number = math.floor((observed_tokens - 1) / learned_limit)
  local remaining = (window_number * learned_window_ms) - elapsed

  redis.call("HSET", key, "observedTokens", observed_tokens, "cooldownUntil", cooldown_until)

  if remaining <= 0 then
    return { 0, epoch, "learned" }
  end
  return { math.ceil(remaining), epoch, "learned" }
end

return { 0, epoch, phase }
`}).withReturnType(),ut=vu((e,n,m,g,k,x)=>[e,n,m,g,k,x],{numberOfKeys:1,lua:`
local key = KEYS[1]
local feedback_epoch = tonumber(ARGV[1])
local tokens = tonumber(ARGV[2])
local retry_after_ms = tonumber(ARGV[3])
local ttl_grace_ms = tonumber(ARGV[4])
local max_window_ms = tonumber(ARGV[5])

if retry_after_ms <= 0 then
  retry_after_ms = 1
end
if retry_after_ms > max_window_ms then
  retry_after_ms = max_window_ms
end

local time = redis.call("TIME")
local now = (tonumber(time[1]) * 1000) + math.floor(tonumber(time[2]) / 1000)
local cooldown_until = now + retry_after_ms

local phase = redis.call("HGET", key, "phase")
if not phase then
  if feedback_epoch ~= 0 then
    return 0
  end
  redis.call(
    "HSET",
    key,
    "phase",
    "cooldown",
    "epoch",
    0,
    "cooldownUntil",
    cooldown_until,
    "learningStartedAt",
    0,
    "observedTokens",
    0,
    "learnedLimit",
    0,
    "learnedWindowMillis",
    0
  )
  redis.call("PEXPIRE", key, math.max(1, math.ceil(retry_after_ms + ttl_grace_ms)))
  return 1
end

local epoch = tonumber(redis.call("HGET", key, "epoch") or "0")
if epoch ~= feedback_epoch then
  return 0
end

if phase == "cooldown" then
  local current_cooldown_until = tonumber(redis.call("HGET", key, "cooldownUntil") or "0")
  if current_cooldown_until > cooldown_until then
    cooldown_until = current_cooldown_until
  end
  redis.call("HSET", key, "cooldownUntil", cooldown_until)
  redis.call("PEXPIRE", key, math.max(1, math.ceil((cooldown_until - now) + ttl_grace_ms)))
  return 1
end

if phase == "learning" then
  local observed_tokens = tonumber(redis.call("HGET", key, "observedTokens") or "0")
  local accepted_tokens = observed_tokens - tokens
  if accepted_tokens <= 0 then
    redis.call(
      "HSET",
      key,
      "phase",
      "cooldown",
      "cooldownUntil",
      cooldown_until,
      "learningStartedAt",
      0,
      "observedTokens",
      0,
      "learnedLimit",
      0,
      "learnedWindowMillis",
      0
    )
    redis.call("PEXPIRE", key, math.max(1, math.ceil(retry_after_ms + ttl_grace_ms)))
    return 1
  end

  local learning_started_at = tonumber(redis.call("HGET", key, "learningStartedAt") or now)
  local learned_window_ms = (now - learning_started_at) + retry_after_ms
  if learned_window_ms <= 0 then
    learned_window_ms = 1
  end
  if learned_window_ms > max_window_ms then
    learned_window_ms = max_window_ms
  end
  local next_epoch = epoch + 1
  redis.call(
    "HSET",
    key,
    "phase",
    "learned",
    "epoch",
    next_epoch,
    "cooldownUntil",
    learning_started_at + learned_window_ms,
    "observedTokens",
    accepted_tokens,
    "learnedLimit",
    accepted_tokens,
    "learnedWindowMillis",
    learned_window_ms
  )
  redis.call("PEXPIRE", key, math.max(1, math.ceil(learned_window_ms + ttl_grace_ms)))
  return 1
end

if phase == "learned" then
  redis.call(
    "HSET",
    key,
    "phase",
    "cooldown",
    "cooldownUntil",
    cooldown_until,
    "learningStartedAt",
    0,
    "observedTokens",
    0,
    "learnedLimit",
    0,
    "learnedWindowMillis",
    0
  )
  redis.call("PEXPIRE", key, math.max(1, math.ceil(retry_after_ms + ttl_grace_ms)))
  return 1
end

return 0
`}).withReturnType(),mt=Wn(se,Y(F)),pt=(e)=>Y(F,l(QO(e),se));var ee="~effect/persistence/UserDirectories",ce=V(ee),Pe=(e,n)=>e==="win32"?/^([a-zA-Z]:)?[\\/]/.test(n):n.startsWith("/"),O=(e,n,...m)=>e==="win32"?[n.replace(/[\\/]+$/,""),...m].join("\\"):[n.replace(/\/+$/,""),...m].join("/"),ht={config:"XDG_CONFIG_HOME",data:"XDG_DATA_HOME",cache:"XDG_CACHE_HOME",state:"XDG_STATE_HOME"},gt=(e,n)=>{if(n.appData!==void 0&&Pe("win32",n.appData))return n.appData;if(n.home===void 0)return;return O("win32",n.home,"AppData",e==="config"||e==="data"?"Roaming":"Local")},Et=(e,n,m)=>{if(e==="darwin")return O(e,m,"Library",n==="cache"?"Caches":"Application Support");switch(n){case"config":return O(e,m,".config");case"data":return O(e,m,".local","share");case"cache":return O(e,m,".cache");case"state":return O(e,m,".local","state")}},yt=(e,n,m,g)=>{if(g.xdg!==void 0&&Pe(e,g.xdg))return O(e,g.xdg,m);if(e==="win32"){let k=gt(n,g);if(k===void 0)return;return n==="cache"?O(e,k,m,"Cache"):O(e,k,m)}if(g.home===void 0)return;return O(e,Et(e,n,g.home),m)},fe=(e)=>{let n=e?.platform??globalThis.process?.platform??"linux",m=n==="win32"?"USERPROFILE":"HOME",g=(a)=>lc(a).pipe(ra(void 0)),k=(a,_)=>h(_,(E)=>au({_tag:"Unknown",module:"UserDirectories",method:a,description:"Failed to read the environment",cause:E})),x=(a)=>au({_tag:"NotFound",module:"UserDirectories",method:a,description:`${m} is not set`}),A=(a)=>{let _=vl({home:g(m),xdg:g(ht[a]),appData:g(a==="config"||a==="data"?"APPDATA":"LOCALAPPDATA")});return(E)=>l(k(a,_),(f)=>{let d=yt(n,a,E,f);return d===void 0?c(x(a)):s(d)})};return{[ee]:ee,home:l(k("home",g(m)),(a)=>a===void 0?c(x("home")):s(a)),config:A("config"),data:A("data"),cache:A("cache"),state:A("state")}},_t=Ru(ce,()=>fe()),bt=(e)=>Ru(ce,()=>fe({platform:e}));export{Me as CircuitBreaker,i8e as KeyValueStore,e$e as Persistable,De as PersistedCache,wUe as PersistedQueue,H$e as Persistence,Fe as RateLimiter,uie as Redis,Ie as UserDirectories};
