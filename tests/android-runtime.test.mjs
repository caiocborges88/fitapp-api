import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const apiSource = fs.readFileSync(new URL('../public/js/api.js', import.meta.url), 'utf8');

function loadAPI({ native = false, demo = false, webClientId = '' } = {}) {
    const calls = [];
    const currentUser = {
        uid: 'u1',
        getIdToken: async () => 'tok-123',
        reauthenticateWithPopup: async () => calls.push(['reauth-popup']),
        reauthenticateWithCredential: async cred => calls.push(['reauth-cred', cred.token])
    };
    const auth = {
        currentUser,
        onAuthStateChanged() {},
        useEmulator: url => calls.push(['auth', url]),
        signInWithPopup: async () => calls.push(['popup']),
        signInWithCredential: async cred => calls.push(['cred', cred.token])
    };
    const authFunction = () => auth;
    authFunction.GoogleAuthProvider = class {
        static credential(token) { return { token }; }
    };
    const SocialLogin = {
        initialize: async opts => calls.push(['social-init', opts.google.webClientId]),
        login: async () => { calls.push(['social-login']); return { provider: 'google', result: { idToken: 'google-id-token' } }; }
    };
    const context = vm.createContext({
        window: {
            Capacitor: native ? { isNativePlatform: () => true, Plugins: { SocialLogin } } : undefined,
            FitNativeDemo: demo ? { login: async () => calls.push(['demo']) } : undefined,
            FitNativeConfig: native && !demo ? { mode: 'prod', googleWebClientId: webClientId } : undefined
        },
        location: { hostname: native ? 'localhost' : 'fitapp-operacional.web.app', port: '', search: '' },
        URLSearchParams,
        AbortSignal,
        fetch: async url => { calls.push(['fetch', url]); return { ok: true, json: async () => ({ deleted: true }) }; },
        console,
        firebase: {
            apps: [],
            initializeApp: config => calls.push(['project', config.projectId]),
            auth: authFunction,
            firestore: () => ({ useEmulator: (...args) => calls.push(['firestore', ...args]) })
        }
    });
    vm.runInContext(apiSource, context);
    return {
        calls,
        login: () => vm.runInContext('FitAPI.loginComGoogle()', context),
        reauth: () => vm.runInContext('FitAPI.reautenticarComGoogle()', context),
        deleteAccount: () => vm.runInContext('FitAPI.excluirConta()', context)
    };
}

test('Android demo usa exclusivamente Auth e Firestore locais e login fictício', async () => {
    const runtime = loadAPI({ native: true, demo: true });
    await runtime.login();
    await runtime.deleteAccount();
    assert.deepEqual(runtime.calls, [
        ['project', 'demo-fitapp'], ['auth', 'http://127.0.0.1:9099'],
        ['firestore', '127.0.0.1', 8080], ['demo'],
        ['fetch', 'http://127.0.0.1:5000/api/conta/excluir']
    ]);
});

test('Android produção usa projeto real, API HTTPS absoluta e login Google nativo via Credential Manager', async () => {
    const runtime = loadAPI({ native: true, demo: false, webClientId: '12345.apps.googleusercontent.com' });
    await runtime.login();
    await runtime.reauth();
    await runtime.deleteAccount();
    assert.deepEqual(runtime.calls, [
        ['project', 'fitapp-operacional'],
        ['social-init', '12345.apps.googleusercontent.com'],
        ['social-login'], ['cred', 'google-id-token'],
        ['social-login'], ['reauth-cred', 'google-id-token'],
        ['fetch', 'https://fitapp-operacional.web.app/api/conta/excluir']
    ]);
});

test('aplicação web conserva projeto, API relativa e login Google por popup', async () => {
    const runtime = loadAPI({ native: false, demo: true });
    await runtime.login();
    await runtime.reauth();
    await runtime.deleteAccount();
    assert.deepEqual(runtime.calls, [
        ['project', 'fitapp-operacional'],
        ['popup'],
        ['reauth-popup'],
        ['fetch', '/api/conta/excluir']
    ]);
});
