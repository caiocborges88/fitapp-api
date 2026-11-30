// Incluído somente no pacote Android de demonstração gerado por android-prepare.cjs.
window.FitNativeDemo = Object.freeze({
    async login(auth) {
        const email = 'distribuicao-s23@example.invalid';
        const password = 'demo-fitapp-local-123';
        try {
            await auth.signInWithEmailAndPassword(email, password);
        } catch (error) {
            if (!['auth/user-not-found', 'auth/invalid-credential'].includes(error.code)) throw error;
            await auth.createUserWithEmailAndPassword(email, password);
        }
    }
});
