'use strict';
const {FieldPath}=require('firebase-admin/firestore');
const httpError=(status,message,code)=>Object.assign(new Error(message),{status,...(code?{code}:{})});

async function deleteQueryBatches(db,query){
    let deleted=0;
    while(true){
        const snap=await query.limit(200).get();
        if(snap.empty)break;
        const batch=db.batch();
        for(const doc of snap.docs)batch.delete(doc.ref);
        await batch.commit();
        deleted+=snap.size;
        if(snap.size<200)break;
    }
    return deleted;
}

function createAccountService(db,auth,{maxAuthAgeSeconds=300,nowSeconds=()=>Math.floor(Date.now()/1000)}={}){
    async function deleteAccount(user){
        const uid=user?.uid;
        if(!uid)throw httpError(401,'Entre na sua conta para continuar.');
        const authTime=Number(user.auth_time||0);
        if(!authTime||nowSeconds()-authTime>maxAuthAgeSeconds){
            throw httpError(401,'Por segurança, confirme seu login Google novamente antes de excluir a conta.','reauth-required');
        }
        const userRef=db.collection('usuarios').doc(uid);
        // Lock concurrent client writes while deletion runs.
        await userRef.set({deleting:true,deletingAt:Date.now()},{merge:true});

        const prefixStart=`${uid}_`,prefixEnd=`${uid}_\uf8ff`;
        const removed={
            sessions:await deleteQueryBatches(db,db.collection('treinos_concluidos').where('userId','==',uid)),
            deletions:await deleteQueryBatches(db,userRef.collection('exclusoes')),
            syncOperations:await deleteQueryBatches(db,userRef.collection('sync_operations')),
            rewards:await deleteQueryBatches(db,db.collection('recompensas').where(FieldPath.documentId(),'>=',prefixStart).where(FieldPath.documentId(),'<=',prefixEnd)),
            usage:await deleteQueryBatches(db,db.collection('api_usage').where(FieldPath.documentId(),'>=',prefixStart).where(FieldPath.documentId(),'<=',prefixEnd))
        };

        const batch=db.batch();
        for(const ref of [userRef,db.collection('jogadores').doc(uid),db.collection('rankings').doc(uid)])batch.delete(ref);
        await batch.commit();

        try{await auth.deleteUser(uid);}
        catch(error){if(error?.code!=='auth/user-not-found')throw error;}
        return {deleted:true,removed};
    }
    return {deleteAccount};
}

module.exports={createAccountService};
