import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {createApp}=require('../functions/app.js');
const {createAccountService}=require('../functions/account.js');

function fakeDb(seed={}){
    const store=new Map(Object.entries(seed));
    const docRef=path=>({
        path,
        id:path.split('/').at(-1),
        collection:sub=>collRef(`${path}/${sub}`),
        set:async(data,opts)=>{
            const prev=opts?.merge&&store.has(path)?store.get(path):{};
            store.set(path,{...prev,...data});
        },
        delete:async()=>{store.delete(path);}
    });
    const collRef=prefix=>{
        const makeQuery=(filters=[],lim=Infinity)=>({
            where:(field,op,val)=>makeQuery([...filters,{field,op,val}],lim),
            limit:n=>makeQuery(filters,n),
            get:async()=>{
                const docs=[];
                for(const [k,v] of store.entries()){
                    const parts=k.split('/'),parent=parts.slice(0,-1).join('/'),id=parts.at(-1);
                    if(parent!==prefix)continue;
                    let match=true;
                    for(const f of filters){
                        const target=typeof f.field==='string'?v[f.field]:id;
                        if(f.op==='=='&&target!==f.val)match=false;
                        if(f.op==='>='&&!(target>=f.val))match=false;
                        if(f.op==='<='&&!(target<=f.val))match=false;
                    }
                    if(match)docs.push({id,data:()=>v,ref:docRef(k)});
                }
                const sliced=docs.slice(0,lim);
                return {empty:sliced.length===0,size:sliced.length,docs:sliced};
            }
        });
        return {
            doc:id=>docRef(`${prefix}/${id}`),
            where:(field,op,val)=>makeQuery([{field,op,val}]),
            limit:n=>makeQuery([],n)
        };
    };
    return {
        store,
        collection:name=>collRef(name),
        batch:()=>{
            const ops=[];
            return {delete:ref=>ops.push(ref),commit:async()=>{for(const r of ops)store.delete(r.path);}};
        }
    };
}

test('exclusão de conta exige reautenticação recente e apaga todos os dados do usuário sem tocar em outras contas',async()=>{
    const db=fakeDb({
        'usuarios/u1':{campanha:{main_method:'abc_tradicional'}},
        'usuarios/u1/exclusoes/s0':{deletedAt:1},
        'usuarios/u1/sync_operations/op1':{version:1},
        'treinos_concluidos/s1':{userId:'u1',date:'2026-11-30'},
        'treinos_concluidos/s2':{userId:'u2',date:'2026-11-30'},
        'jogadores/u1':{album:['a']},
        'rankings/u1':{poder_combate:10},
        'recompensas/u1_s1':{drawn:{id:'a'}},
        'recompensas/u2_s2':{drawn:{id:'b'}},
        'api_usage/u1_2026-11-30':{rewards:1},
        'usuarios/u2':{campanha:{main_method:'full_body'}}
    });
    const deletedAuth=[];
    const auth={deleteUser:async uid=>{deletedAuth.push(uid);}};
    const now=1_700_000_500;
    const {deleteAccount}=createAccountService(db,auth,{maxAuthAgeSeconds:300,nowSeconds:()=>now});

    await assert.rejects(()=>deleteAccount({uid:'u1',auth_time:now-600}),err=>err.status===401&&err.code==='reauth-required');
    assert.equal(db.store.has('usuarios/u1'),true);

    const result=await deleteAccount({uid:'u1',auth_time:now-30});
    assert.equal(result.deleted,true);
    assert.deepEqual(deletedAuth,['u1']);
    assert.equal(db.store.has('usuarios/u1'),false);
    assert.equal(db.store.has('treinos_concluidos/s1'),false);
    assert.equal(db.store.has('jogadores/u1'),false);
    assert.equal(db.store.has('rankings/u1'),false);
    assert.equal(db.store.has('recompensas/u1_s1'),false);
    assert.equal(db.store.has('api_usage/u1_2026-11-30'),false);
    // Other user's data remains untouched.
    assert.equal(db.store.has('usuarios/u2'),true);
    assert.equal(db.store.has('treinos_concluidos/s2'),true);
    assert.equal(db.store.has('recompensas/u2_s2'),true);
});

test('rota POST /api/conta/excluir retorna 401 reauth-required e 200 quando recente',async()=>{
    let authTime=100;
    const db=fakeDb({'usuarios/u1':{}});
    const {deleteAccount}=createAccountService(db,{deleteUser:async()=>{}},{maxAuthAgeSeconds:300,nowSeconds:()=>1000});
    const app=createApp({verifyToken:async()=>({uid:'u1',auth_time:authTime}),useQuota:async()=>{},generateWorkout:async()=>[],coach:async()=>'',reward:async()=>({}),deleteAccount});
    const server=app.listen(0,'127.0.0.1');await new Promise(r=>server.once('listening',r));
    const url=`http://127.0.0.1:${server.address().port}/api/conta/excluir`;
    try{
        const stale=await fetch(url,{method:'POST',headers:{Authorization:'Bearer ok','Content-Type':'application/json'},body:'{}'});
        assert.equal(stale.status,401);assert.equal((await stale.json()).code,'reauth-required');
        authTime=950;
        const ok=await fetch(url,{method:'POST',headers:{Authorization:'Bearer ok','Content-Type':'application/json'},body:'{}'});
        assert.equal(ok.status,200);assert.equal((await ok.json()).deleted,true);
    }finally{await new Promise(r=>server.close(r));}
});
