const fs = require('node:fs');
const path = require('node:path');
const cp = require('node:child_process');

const root = path.resolve(__dirname, '..');
const modeArg = process.argv.find(arg => arg.startsWith('--mode='))?.split('=')[1] || process.env.FITAPP_ANDROID_MODE || 'demo';
if (!['demo', 'prod'].includes(modeArg)) {
    throw new Error(`Modo Android inválido: "${modeArg}". Use --mode=demo ou --mode=prod.`);
}
const isProd = modeArg === 'prod';

function readEnvValue(key) {
    if (process.env[key]) return process.env[key].trim();
    const envPath = path.join(root, '.env');
    if (!fs.existsSync(envPath)) return '';
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
        const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (match && match[1] === key) return match[2].replace(/^['"]|['"]$/g, '').trim();
    }
    return '';
}

function mustReplace(content, target, replacement, label) {
    if (!content.includes(target)) {
        throw new Error(`Marcador esperado não encontrado em index.html (${label}): ${target}`);
    }
    return content.replace(target, replacement);
}

const target = path.join(root, '.tools/android-web');
require('./build.cjs');
fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(target, { recursive: true });
fs.cpSync(path.join(root, 'public'), target, { recursive: true });

const indexPath = path.join(target, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
// O contêiner nativo reserva as barras do sistema e a área do teclado.
html = mustReplace(html, 'viewport-fit=cover', 'viewport-fit=contain', 'viewport');
html = mustReplace(html, "if('serviceWorker' in navigator)", "if(!window.Capacitor?.isNativePlatform()&&'serviceWorker' in navigator)", 'service-worker');

if (isProd) {
    const webClientId = readEnvValue('FITAPP_GOOGLE_WEB_CLIENT_ID');
    const nativeConfig = `window.FitNativeConfig = Object.freeze(${JSON.stringify({ mode: 'prod', googleWebClientId: webClientId })});\n`;
    fs.writeFileSync(path.join(target, 'js/native-config.js'), nativeConfig);
    html = mustReplace(html, '<script src="js/api.js">', '<script src="js/native-config.js"></script><script src="js/api.js">', 'native-config');
} else {
    html = mustReplace(html, '<script src="js/api.js">', '<script src="js/native-demo.js"></script><script src="js/api.js">', 'native-demo');
    html = mustReplace(html, 'Continuar com Google', 'Entrar na conta de teste', 'login-button');
    html = mustReplace(html, 'BEM-VINDO AO FITAPP', 'FITAPP · AMBIENTE DE TESTE', 'login-eyebrow');
    html = mustReplace(
        html,
        'Entre para acessar suas fichas e manter seu histórico sincronizado entre dispositivos.',
        'Conecte o aparelho por USB ao computador com os emuladores ativos para usar a conta fictícia de teste.',
        'login-copy'
    );
    fs.copyFileSync(path.join(root, 'scripts/native-demo.js'), path.join(target, 'js/native-demo.js'));
}
fs.writeFileSync(indexPath, html);

const capConfigPath = path.join(root, 'capacitor.config.json');
const capConfig = {
    appId: isProd ? 'br.com.fitapp' : 'br.com.fitapp.demo',
    appName: isProd ? 'FitApp' : 'FitApp Demo',
    webDir: '.tools/android-web',
    server: {
        hostname: 'localhost',
        androidScheme: 'https'
    },
    android: {
        allowMixedContent: !isProd
    },
    plugins: {
        SocialLogin: {
            providers: {
                google: true,
                facebook: false,
                apple: false,
                twitter: false
            }
        }
    }
};
fs.writeFileSync(capConfigPath, JSON.stringify(capConfig, null, 2) + '\n');

const result = cp.spawnSync(process.execPath, [path.join(root, 'node_modules/@capacitor/cli/bin/capacitor'), 'sync', 'android'], { cwd: root, stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) {
    process.exitCode = result.status ?? 1;
} else {
    console.log(`Android preparado em modo ${modeArg} (${capConfig.appId} / ${capConfig.appName}).`);
}
