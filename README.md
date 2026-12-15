# 🔒 ConfiSafe

Sistema acadêmico desenvolvido para **gestão e monitoramento de segurança em espaços confinados**, alinhado às diretrizes da **NR-33 (Norma Regulamentadora 33)**.

O projeto **ConfiSafe** tem como objetivo apresentar uma solução tecnológica para auxiliar empresas na organização, monitoramento e controle de operações realizadas em ambientes confinados, aumentando a segurança dos trabalhadores.

O sistema conta com **interface web (desktop)** e previsão de **expansão para aplicação mobile**, permitindo acesso facilitado às funcionalidades da plataforma.

---

## Rodar localmente com Docker

Crie um arquivo `.env` na raiz e configure `JWT_SECRET` com uma chave aleatória exclusiva da instalação. No Linux ou macOS, se o arquivo ainda não existir, use o comando abaixo com OpenSSL instalado.

```sh
(umask 077 && set -C && printf 'JWT_SECRET=%s\n' "$(openssl rand -hex 32)" > .env)
```

No Windows, crie ou edite o `.env` e coloque a saída de `openssl rand -hex 32` depois de `JWT_SECRET=`. Se já houver um `.env`, adicione a variável ao arquivo existente.

```sh
docker compose up --build
```

A interface fica em [localhost:3000](http://localhost:3000). Para executar o Spring Boot diretamente, defina `JWT_SECRET` no ambiente do processo Java. Ao trocar a chave, os usuários precisam entrar novamente. A alteração de senha com sessão ativa fica em Configurações. Para recuperar uma conta sem acesso, procure a equipe responsável pela instalação.

---

## Configurar o contato da instalação

Para oferecer contato por e-mail na página pública, adicione `REACT_APP_CONTACT_EMAIL` ao `.env` com o endereço autorizado da instalação e gere novamente a imagem do frontend com `docker compose up -d --build frontend`. O link abre o aplicativo de e-mail do visitante.

## Consultar e exportar relatórios

Abra **Relatórios** e escolha Funcionários, Conformidade de EPIs ou Treinamentos. O período considera a data de cadastro dos funcionários ou a data de conclusão dos treinamentos. EPIs mostram as conferências atuais por setor. **Baixar CSV** exporta todos os registros dos filtros aplicados, mesmo quando a tela tem várias páginas.

## Administrar unidades e acessos

Abra **Unidades e acessos** com a conta principal da empresa. A Matriz está disponível desde o início. Cadastre as filiais, crie contas de usuário com uma senha inicial de pelo menos 12 caracteres e atribua uma unidade e um perfil a cada conta.

| Perfil | Acesso |
| --- | --- |
| Administrador | Conta principal da empresa. Pode trocar de unidade, gerenciar unidades e contas, editar registros e exportar CSV. |
| Gestor | Consulta, edição de registros e exportação de CSV na unidade atribuída. |
| Consulta | Leitura do painel, das listagens e dos relatórios na unidade atribuída. |

A unidade exibida no topo das telas determina os registros consultados e onde novos registros são criados. Os registros anteriores já vinculados à empresa e as contas existentes com vínculo de empresa entram na Matriz. As contas vinculadas conservam acesso de Gestor até que a conta principal altere o perfil ou a unidade. A mudança de perfil passa a valer na próxima requisição. Quem estiver com outra unidade aberta deve recarregar a página para ver o novo vínculo.

Em uma instalação existente, faça backup e teste a atualização em uma cópia do MySQL. Com a configuração atual, o Hibernate cria a tabela de unidades, os vínculos opcionais nos registros e o campo de perfil nos usuários.

No GitHub Actions, a verificação **Atualização de banco no MySQL 8** monta um banco temporário com dados fictícios na versão anterior a unidades e perfis. Ela sobe a versão atual no mesmo banco e verifica a preservação dos registros e do acesso à Matriz, a separação entre empresa e filial e a persistência após reiniciar.

## Atualizar um banco existente

Funcionários, EPIs e treinamentos aparecem somente para a empresa vinculada ao registro. Uma empresa nova começa com esses módulos vazios. Em instalações que já têm dados, os registros existentes ficam guardados no banco e reaparecem quando o vínculo for confirmado.

1. Faça um backup e aplique primeiro em uma cópia do banco. A configuração atual do Hibernate (`ddl-auto=update`) adiciona a coluna opcional `empresa_id` e sua chave estrangeira nas tabelas `funcionarios`, `epis`, `treinamentos` e `usuarios`. O arquivo `sql` é de uma versão anterior e recria tabelas.
2. Consulte os registros pendentes. Use o ID de cada registro e o da empresa confirmada pelo responsável pelos dados. O número de registros físicos pode ser maior do que o número exibido nas telas durante a conferência.

   ```sql
   SELECT id, razao_social FROM empresas ORDER BY id;

   SELECT 'funcionarios' AS tabela, COUNT(*) AS sem_vinculo FROM funcionarios WHERE empresa_id IS NULL
   UNION ALL SELECT 'epis', COUNT(*) FROM epis WHERE empresa_id IS NULL
   UNION ALL SELECT 'treinamentos', COUNT(*) FROM treinamentos WHERE empresa_id IS NULL
   UNION ALL SELECT 'usuarios', COUNT(*) FROM usuarios WHERE empresa_id IS NULL;
   ```

3. Preencha `empresa_id` nas linhas confirmadas e valide as listagens com contas de empresas diferentes. As contas da tabela `usuarios` conservam acesso ao próprio perfil enquanto estiverem sem vínculo. Para acessar os módulos, precisam estar vinculadas à empresa.
4. Entre novamente após a atualização. As sessões antigas usavam outro formato de identificação.

---

## 💼 LinkedIn da Equipe

- 🔗 [Leonam Candido](https://linkedin.com/in/leonam-candido)
- 🔗 [Renato Aragao](https://linkedin.com/in/seu-link)
- 🔗 [Henrique Lourenco](https://linkedin.com/in/seu-link)
- 🔗 [Michael Coutinho](https://linkedin.com/in/seu-link)

---

# 🎯 Objetivo Geral

Desenvolver uma solução digital capaz de auxiliar no **gerenciamento de segurança em espaços confinados**, permitindo o controle de acessos, monitoramento de operações, organização de treinamentos e gestão de equipamentos de proteção, seguindo as diretrizes da **NR-33**.

---

# 📌 Objetivos Específicos

- Criar uma **vitrine digital (Landing Page)** para apresentação da plataforma.
- Desenvolver uma interface intuitiva para acesso ao sistema.
- Implementar telas de **login e cadastro de usuários**.
- Apresentar os principais módulos do sistema.
- Estruturar o projeto para futura integração com **Back-end e banco de dados**.
- Facilitar o acesso ao sistema através de **interface web e futura aplicação mobile**.
- Demonstrar a proposta do sistema no contexto acadêmico do curso de **Análise e Desenvolvimento de Sistemas (ADS)**.

---

# 🎨 Prototipação

A prototipação foi utilizada para planejar e visualizar a estrutura do sistema antes do desenvolvimento.

Nesta etapa foram definidos:

- Layout das páginas
- Estrutura da navegação
- Organização das informações
- Experiência do usuário (UX)

### Objetivo da prototipação

- Garantir melhor organização visual do sistema  
- Validar o design antes da implementação  
- Planejar o fluxo de navegação entre as telas  

---

# 💻 Front-end

O **Front-end** é responsável pela construção da interface visual do sistema e pela interação do usuário com a aplicação.

Nesta fase foi desenvolvida a **Landing Page (Vitrine Digital)** do sistema CONFISAFE.

### Funcionalidades da Vitrine Digital

- Apresentação do sistema
- Explicação da proposta da plataforma
- Destaque dos principais módulos
- Acesso às páginas de **Login** e **Cadastro**

### Tecnologias utilizadas

- **HTML5**
- **CSS3**
- **JavaScript**

Essas tecnologias foram utilizadas para garantir uma interface **moderna, responsiva e acessível**.

---

# ⚙️ Back-end

O **Back-end** será responsável pela lógica de funcionamento do sistema, comunicação com banco de dados e gerenciamento das informações da plataforma.

A implementação futura incluirá:

- Autenticação de usuários
- Gerenciamento de dados
- Controle de acesso
- Integração entre módulos do sistema

### Possíveis tecnologias

- Node.js  
- Java  
- Python  

### Banco de dados

- MySQL  
- PostgreSQL  
- MongoDB  

---

# 📊 Etapas dos Projetos Integradores

O desenvolvimento do projeto segue as etapas propostas para os **Projetos Integradores** do curso.

## 1️⃣ Planejamento

- Definição da proposta do sistema  
- Organização da equipe  
- Identificação do problema a ser resolvido  

## 2️⃣ Pesquisa

- Estudo da **NR-33**
- Análise de sistemas semelhantes
- Levantamento de requisitos

## 3️⃣ Prototipação

- Criação dos layouts
- Planejamento das telas
- Estruturação da navegação do sistema

## 4️⃣ Desenvolvimento

- Criação da **Landing Page (Vitrine Digital)**
- Estruturação das telas de **Login** e **Cadastro**
- Organização da base do projeto

## 5️⃣ Integração futura

- Desenvolvimento do **Back-end**
- Conexão com **Banco de Dados**
- Implementação do **Dashboard e módulos do sistema**

## 6️⃣ Testes

- Verificação de funcionamento das interfaces
- Correção de possíveis erros

## 7️⃣ Apresentação

- Demonstração do sistema
- Apresentação da proposta e funcionamento da plataforma

---

# 🚧 Status do Projeto

🟡 **Em desenvolvimento**

Atualmente o projeto conta com a **estrutura da Vitrine Digital (Front-end)** e está preparado para futuras integrações com **Back-end, banco de dados e módulos do sistema**.
