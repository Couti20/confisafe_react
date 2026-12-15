import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as esperar } from 'node:timers/promises';

const [jarAnterior, jarAtual] = process.argv.slice(2);
const { MYSQL_PORT, MYSQL_CONTAINER } = process.env;
const BANCO = 'confisafe_upgrade';
const USUARIO = 'confisafe_ci';
const SENHA_BANCO = 'senha-temporaria';
const SENHA_CONTA = 'SenhaDeTeste123';
const EMPRESA_A = 'empresa-a@example.test';
const EMPRESA_B = 'empresa-b@example.test';
const CONTA_LEGADA = 'usuario-legado@example.test';
const URL = 'http://127.0.0.1:18080/api';

assert.ok(jarAnterior && jarAtual, 'Informe os JARs anterior e atual.');
assert.match(MYSQL_PORT ?? '', /^\d{1,5}$/, 'Informe a porta do MySQL temporário.');
assert.match(MYSQL_CONTAINER ?? '', /^[a-f0-9]{12,64}$/, 'Informe o ID do contêiner MySQL de teste.');

function sql(comando) {
  const consulta = spawnSync('docker', [
    'exec', '-i', MYSQL_CONTAINER, 'mysql', '--user=' + USUARIO, '--password=' + SENHA_BANCO,
    '--database=' + BANCO, '--batch', '--skip-column-names',
  ], { input: comando, encoding: 'utf8', timeout: 10000 });
  assert.equal(consulta.status, 0, consulta.error?.message ?? consulta.stderr);
  return consulta.stdout.trim();
}

async function api(caminho, { dados, token, unidade, metodo = dados ? 'POST' : 'GET', status = dados ? 201 : 200 } = {}) {
  const headers = {};
  if (dados) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = 'Bearer ' + token;
  if (unidade !== undefined) headers['X-Unidade-Id'] = String(unidade);
  const resposta = await fetch(URL + caminho, {
    method: metodo, headers, body: dados ? JSON.stringify(dados) : undefined, signal: AbortSignal.timeout(5000),
  });
  const texto = await resposta.text();
  assert.equal(resposta.status, status, metodo + ' ' + caminho + ': ' + texto);
  return resposta.headers.get('content-type')?.includes('application/json') ? JSON.parse(texto) : texto;
}

async function entrar(email) {
  const resposta = await api('/auth/login', { dados: { email, senha: SENHA_CONTA }, status: 200 });
  return resposta.token;
}

async function comBackend(jar, acao) {
  const servidor = spawn('java', [
    '-jar', jar, '--server.address=127.0.0.1', '--server.port=18080',
    '--spring.datasource.url=jdbc:mysql://127.0.0.1:' + MYSQL_PORT + '/' + BANCO
      + '?allowPublicKeyRetrieval=true&sslMode=DISABLED&serverTimezone=UTC',
    '--spring.datasource.username=' + USUARIO, '--spring.datasource.password=' + SENHA_BANCO,
    '--spring.jpa.hibernate.ddl-auto=update', '--spring.jpa.properties.hibernate.hbm2ddl.halt_on_error=true',
    '--spring.jpa.show-sql=false',
  ], { env: { ...process.env, JWT_SECRET: 'chave-local-exclusiva-do-teste-de-atualizacao-mysql' } });
  let log = '';
  servidor.stdout.on('data', (parte) => { log += parte; });
  servidor.stderr.on('data', (parte) => { log += parte; });
  const encerramento = once(servidor, 'close');
  encerramento.catch(() => {});
  try {
    for (let tentativa = 0; tentativa < 100; tentativa++) {
      if (servidor.exitCode !== null) break;
      if (log.includes('Tomcat started on port')) {
        const resultado = await acao();
        assert.doesNotMatch(log, /Error executing DDL|GenerationTarget encountered exception/);
        return resultado;
      }
      await esperar(500);
    }
    throw new Error('O backend não iniciou no tempo esperado.');
  } catch (erro) {
    console.error(log.slice(-16000));
    throw erro;
  } finally {
    servidor.kill();
    const limite = setTimeout(() => servidor.kill('SIGKILL'), 5000);
    try {
      await encerramento;
    } finally {
      clearTimeout(limite);
    }
  }
}

async function cadastrarEmpresa(email, numero) {
  await api('/empresas', { dados: {
    razaoSocial: 'Empresa de teste ' + numero, cnpj: '0000000000000' + numero, cpf: '0000000000' + numero,
    emailCorporativo: email, telefone: '11999990000', nomeResponsavel: 'Responsável', cargo: 'Gestor', senha: SENHA_CONTA,
  } });
  return entrar(email);
}

const funcionario = (nome) => ({ nome, cargo: 'Operador', area: 'Produção' });
const ids = await comBackend(jarAnterior, async () => {
  assert.equal(sql("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'unidades'"), '0');
  const token = await cadastrarEmpresa(EMPRESA_A, 1);
  const tokenB = await cadastrarEmpresa(EMPRESA_B, 2);
  const pessoa = await api('/funcionarios', { token, dados: funcionario('Pessoa da Matriz') });
  const outra = await api('/funcionarios', { token: tokenB, dados: funcionario('Pessoa da outra empresa') });
  const epi = await api('/epis', { token, dados: { nome: 'Capacete anterior', quantidade: 2, total: 3 } });
  const treino = await api('/treinamentos', { token, dados: {
    funcionarioNome: 'Pessoa da Matriz', funcionarioCargo: 'Operador', curso: 'Treinamento anterior',
  } });
  sql(`INSERT INTO usuarios (empresa_id, nome_completo, email, senha)
       SELECT id, 'Pessoa com conta existente', '${CONTA_LEGADA}', senha
       FROM empresas WHERE email_corporativo = '${EMPRESA_A}';`);
  assert.equal(sql("SELECT COUNT(*) FROM usuarios WHERE email = '" + CONTA_LEGADA + "'"), '1');
  return { pessoa: pessoa.id, outra: outra.id, epi: epi.id, treino: treino.id };
});
console.log('Dados sintéticos gravados com a versão anterior.');

const filial = await comBackend(jarAtual, async () => {
  const token = await entrar(EMPRESA_A);
  const tokenLegado = await entrar(CONTA_LEGADA);
  const acesso = await api('/acesso/contexto', { token: tokenLegado });
  assert.equal(acesso.perfil, 'GESTOR');
  assert.deepEqual(acesso.unidades, [{ id: 0, nome: 'Matriz' }]);
  const pagina = await api('/funcionarios/pagina', { token: tokenLegado });
  assert.deepEqual(pagina.registros.map(({ id }) => id), [ids.pessoa]);
  assert.equal(pagina.registros[0].nome, 'Pessoa da Matriz');
  assert.equal(pagina.totalRegistros, 1);
  const [epi] = await api('/epis', { token });
  assert.deepEqual([epi.id, epi.nome, epi.quantidade, epi.total], [ids.epi, 'Capacete anterior', 2, 3]);
  const [treino] = await api('/treinamentos', { token });
  assert.deepEqual([treino.id, treino.curso], [ids.treino, 'Treinamento anterior']);

  const { id } = await api('/acesso/unidades', { token, dados: { nome: 'Filial de teste' } });
  const tokenB = await entrar(EMPRESA_B);
  await api('/funcionarios/' + ids.outra, { token, status: 404 });
  await api('/funcionarios', { token: tokenB, unidade: id, status: 403 });
  await api('/funcionarios', { token: tokenLegado, unidade: id, status: 403 });
  await api('/funcionarios', { token, unidade: 'invalida', status: 400 });
  await api('/funcionarios', { status: 401 });
  const novo = await api('/funcionarios', { token, unidade: id, dados: funcionario('Pessoa da Filial') });
  const [setor] = await api('/epis/areas', { token, unidade: id });
  assert.equal(setor.criticos, 1);
  const criticos = await api('/funcionarios/pagina?conformidade=CRITICO', { token, unidade: id });
  assert.deepEqual(criticos.registros.map(({ id }) => id), [novo.id]);
  const csv = await api('/relatorios/funcionarios/csv', { token, unidade: id });
  assert.match(csv, /Pessoa da Filial/);
  assert.doesNotMatch(csv, /Pessoa da Matriz|Pessoa da outra empresa/);
  return { unidade: id, pessoa: novo.id };
});
console.log('Matriz, contas existentes e isolamento da nova filial confirmados.');

await comBackend(jarAtual, async () => {
  const token = await entrar(EMPRESA_A);
  const matriz = await api('/funcionarios', { token });
  const registros = await api('/funcionarios', { token, unidade: filial.unidade });
  assert.deepEqual(matriz.map(({ id }) => id), [ids.pessoa]);
  assert.deepEqual(registros.map(({ id }) => id), [filial.pessoa]);
});
console.log('Dados preservados após o segundo início da versão atual.');
