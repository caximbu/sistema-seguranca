const http = require('http');

function request(path, method, body, token) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => { data += chunk; });
            res.on('end', () => {
                resolve({ status: res.statusCode, body: JSON.parse(data) });
            });
        });

        req.on('error', (e) => {
            reject(e);
        });

        if (body) {
            req.write(JSON.stringify(body));
        }
        req.end();
    });
}

async function runTests() {
    console.log('--- INICIANDO TESTES DE VERIFICAÇÃO ---');

    console.log('\n1. TENTATIVA DE LOGIN INVÁLIDO');
    try {
        const res = await request('/login', 'POST', { email: 'admin@email.com', password: 'wrong' });
        console.log(`Status: ${res.status} (Esperado: 401)`);
        console.log('Body:', res.body);
    } catch (e) {
        console.error('Erro na requisição:', e.message);
    }

    console.log('\n2. LOGIN COM SUCESSO');
    let token = '';
    try {
        const res = await request('/login', 'POST', { email: 'admin@email.com', password: '123456' });
        console.log(`Status: ${res.status} (Esperado: 200)`);
        if (res.status === 200 && res.body.accessToken) {
            token = res.body.accessToken;
            console.log('Token recebido com sucesso!');
        } else {
            console.error('Falha ao obter token');
            process.exit(1);
        }
    } catch (e) { console.error(e); }

    console.log('\n3. ACESSO PROTEGIDO SEM TOKEN');
    try {
        const res = await request('/perfil', 'GET');
        console.log(`Status: ${res.status} (Esperado: 401)`);
        console.log('Body:', res.body);
    } catch (e) { console.error(e); }

    console.log('\n4. ACESSO PROTEGIDO COM TOKEN');
    try {
        const res = await request('/perfil', 'GET', null, token);
        console.log(`Status: ${res.status} (Esperado: 200)`);
        console.log('Body:', res.body);
    } catch (e) { console.error(e); }

    console.log('\n--- FIM DOS TESTES ---');
}

runTests();
