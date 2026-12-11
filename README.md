<div align="center">

# 🎟️ Credencia

**Credenciamento de eventos com QR Code e lista de presença em tempo real** ⚡

[![Site publicado](https://img.shields.io/badge/site-online-2ea44f?style=flat-square)](https://martins-felipe.freedev.app)
![PHP](https://img.shields.io/badge/PHP-8-777BB4?style=flat-square&logo=php&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-PDO-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)

🌐 [Site publicado](https://martins-felipe.freedev.app) · 🚀 [Como rodar](#-como-rodar-localmente) · 🔌 [API](#-referência-da-api) · 🧩 [Arquitetura](#-arquitetura)

</div>

O organizador cria eventos e faz o check-in lendo o QR Code do participante pela câmera do celular 📷. O participante se inscreve, recebe um ingresso com QR Code e vê sua presença confirmada ✅. Enquanto o check-in acontece, o organizador acompanha a lista de presença **atualizando em tempo real** ⚡.

> 🎓 Projeto final da disciplina de **Desenvolvimento Web I** (IFMG, Campus São João Evangelista).

## 📑 Índice

- [📸 Demonstração](#-demonstração)
- [🎯 O problema](#-o-problema)
- [✨ Funcionalidades](#-funcionalidades)
- [🧰 Tecnologias](#-tecnologias)
- [🧩 Arquitetura](#-arquitetura)
- [🔌 Referência da API](#-referência-da-api)
- [🔒 Segurança](#-segurança)
- [🚀 Como rodar localmente](#-como-rodar-localmente)
- [🔧 Configuração](#-configuração)
- [🌐 Publicação em hospedagem](#-publicação-em-hospedagem)
- [🩺 Solução de problemas](#-solução-de-problemas)
- [📁 Estrutura do projeto](#-estrutura-do-projeto)
- [✅ Atendimento aos requisitos da atividade](#-atendimento-aos-requisitos-da-atividade)
- [🔭 Limitações conhecidas e próximos passos](#-limitações-conhecidas-e-próximos-passos)
- [👤 Autor](#-autor)

## 📸 Demonstração

🌐 **Site publicado:** https://martins-felipe.freedev.app

### 🖼️ Capturas de tela

<table>
  <tr>
    <td align="center"><b>📅 Lista de eventos</b><br><br><img src="docs/screenshots/eventos.png" width="380" alt="Lista de eventos"></td>
    <td align="center"><b>🎫 Ingresso com QR Code</b><br><br><img src="docs/screenshots/ingresso.png" width="380" alt="Ingresso com QR Code"></td>
  </tr>
  <tr>
    <td align="center"><b>📷 Check-in pela câmera</b><br><br><img src="docs/screenshots/checkin.png" width="380" alt="Check-in pela câmera"></td>
    <td align="center"><b>⚡ Presença ao vivo</b><br><br><img src="docs/screenshots/presenca.png" width="380" alt="Presença ao vivo"></td>
  </tr>
</table>

👤 Para testar como **participante**, entre com qualquer conta Google. O perfil de **organizador** é liberado apenas para os e-mails configurados no servidor (veja [Configuração](#-configuração)).

## 🎯 O problema

Em minicursos, semanas acadêmicas e eventos de extensão, a lista de presença costuma ser uma folha de papel: demorada, difícil de conferir e sem número confiável no fim 📝. O Credencia troca isso por inscrição online, um QR Code individual por inscrição e um check-in de poucos segundos, com controle de vagas e relatório de presença.

## ✨ Funcionalidades

| Perfil | O que faz |
| --- | --- |
| 🌍 Todos | Entrar com a conta Google; ver eventos ativos; buscar por título ou local |
| 🙋 Participante | Inscrever-se (com limite de vagas); ver o ingresso com QR Code; cancelar a inscrição antes do check-in |
| 🧑‍💼 Organizador | Criar, editar e cancelar os **próprios** eventos; fazer check-in lendo o QR Code (ou digitando o código); acompanhar a presença ao vivo |

A interface é dividida em abas: **Eventos**, **Ingressos**, **Check-in** e **Presença**. As duas últimas aparecem só para organizadores.

### 📏 Regras aplicadas no servidor

- 🚫 Nunca ultrapassar o número de vagas.
- 1️⃣ Uma inscrição por pessoa em cada evento.
- 🎫 Cada código vale **um único check-in**.
- 🔐 O organizador só faz check-in nos **seus** eventos.
- 📉 Não é possível reduzir as vagas abaixo do número de inscritos.
- ❌ Eventos cancelados somem da lista e não aceitam novas inscrições nem check-in.
- ↩️ A inscrição só pode ser cancelada enquanto o check-in não foi feito.

## 🧰 Tecnologias

- 🎨 **Interface:** HTML5, CSS3 (tema escuro, layout responsivo) e JavaScript com módulos ES, sem framework.
- 🔥 **Firebase (cliente):** Authentication (login com Google) e Cloud Firestore (presença em tempo real), usados diretamente pelo JavaScript.
- 🐘 **Servidor:** PHP 8 puro, com **PDO** e *prepared statements*.
- 🗄️ **Banco relacional:** MySQL (MariaDB no desenvolvimento).
- 🔄 **Comunicação:** AJAX com `fetch()` e respostas em JSON.
- 📦 **Bibliotecas:** [`qrcodejs`](https://github.com/davidshimjs/qrcodejs) (gera o QR Code) e [`html5-qrcode`](https://github.com/mebjas/html5-qrcode) (lê o QR Code pela câmera).
- ☁️ **Hospedagem:** InfinityFree (plano gratuito, com HTTPS).

## 🧩 Arquitetura

```mermaid
flowchart LR
    U[Navegador<br/>HTML + CSS + JS] -->|login Google| FA[Firebase Authentication]
    U -->|AJAX fetch + ID token| P[PHP]
    P -->|PDO| M[(MySQL)]
    U -->|grava e escuta presenças| FS[(Cloud Firestore)]
    P -.->|chaves públicas para validar o token| G[Google]
```

### 🤔 Por que dois bancos de dados

Cada banco faz o que faz melhor, e nenhum é decorativo:

| | 🔥 Firebase | 🗄️ MySQL (via PHP + PDO) |
| --- | --- | --- |
| **Guarda** | Contas de login (Authentication) e a lista de presenças ao vivo (Firestore, coleção `presencas`) | Usuários, eventos e inscrições, com chaves estrangeiras e restrições de unicidade |
| **Por quê** | Login pronto e seguro, sem guardar senha; sincronização instantânea entre dispositivos | Dados relacionais, consistência, transações (controle de vagas) e consultas com junções e contagens |
| **Acesso** | Direto pelo JavaScript, sem passar pelo PHP | Exclusivamente pelo PHP, nunca pelo navegador |

Os dois se encontram no `firebase_uid`: o Firebase diz **quem é** a pessoa; o MySQL guarda **o que ela pode fazer** (perfil) e **o que ela fez** (inscrições e check-ins).

### 🧬 Modelo de dados (MySQL)

```mermaid
erDiagram
    USUARIOS ||--o{ EVENTOS : organiza
    USUARIOS ||--o{ INSCRICOES : faz
    EVENTOS  ||--o{ INSCRICOES : recebe

    USUARIOS {
        int id PK
        varchar firebase_uid UK
        varchar nome
        varchar email
        enum perfil "organizador | participante"
        datetime criado_em
    }
    EVENTOS {
        int id PK
        int organizador_id FK
        varchar titulo
        text descricao
        varchar local
        datetime data_hora
        int vagas
        enum status "ativo | cancelado"
        datetime criado_em
    }
    INSCRICOES {
        int id PK
        int evento_id FK
        int usuario_id FK
        char codigo UK "32 caracteres hex"
        datetime checkin_em "NULL até o check-in"
        datetime criado_em
    }
```

Há ainda uma restrição `UNIQUE (evento_id, usuario_id)` em `inscricoes`, que garante uma inscrição por pessoa em cada evento. O esquema completo está em [`database/schema.sql`](database/schema.sql).

### 🔁 Fluxo do check-in

```mermaid
sequenceDiagram
    actor O as Organizador
    participant N as Navegador
    participant P as PHP
    participant M as MySQL
    participant F as Firestore

    O->>N: aponta a câmera para o QR Code
    N->>P: POST /api/checkin.php (código + ID token)
    P->>P: valida o token e o perfil de organizador
    P->>M: UPDATE ... SET checkin_em = NOW() WHERE checkin_em IS NULL
    M-->>P: 1 linha alterada
    P-->>N: JSON com o nome do participante
    N->>F: grava a presença em presencas/{inscricao_id}
    F-->>N: onSnapshot atualiza o painel ao vivo
```

1. 🎫 O participante abre o ingresso: o QR Code contém só um código aleatório de 32 caracteres (`random_bytes`), sem dados pessoais.
2. 📷 O organizador aponta a câmera. O JavaScript envia o código ao PHP por AJAX, junto com o token do Firebase.
3. 🛡️ O PHP valida o token, confere se o evento é do organizador e grava `checkin_em` com `UPDATE ... WHERE checkin_em IS NULL`, o que impede check-in duplo mesmo com leituras simultâneas.
4. ✅ O PHP devolve o nome do participante em JSON, e a tela mostra a confirmação.
5. ⚡ O JavaScript grava a presença no Firestore, e o painel do organizador, que escuta a coleção com `onSnapshot`, atualiza sozinho.

💡 O MySQL é a fonte da verdade. Se o Firestore falhar, o check-in continua válido e só o painel deixa de atualizar.

## 🔌 Referência da API

Todas as rotas ficam em `api/`, respondem em JSON (`Content-Type: application/json`) e, exceto `ping.php`, exigem o cabeçalho `Authorization: Bearer <ID token do Firebase>`. Toda resposta tem o campo `ok` (`true` ou `false`); em caso de erro, o campo `erro` traz a mensagem.

| Método | Rota | Perfil | Descrição |
| --- | --- | --- | --- |
| `POST` | `/api/sessao.php` | qualquer conta Google | Valida o token, cria ou atualiza o usuário no MySQL e devolve `id`, `nome`, `email` e `perfil` |
| `GET` | `/api/eventos.php?q=` | logado | Lista os eventos ativos, com busca opcional por título ou local. Cada item traz `inscritos`, `inscrito` (você já está inscrito) e `meu` (você é o organizador) |
| `POST` | `/api/eventos.php` | organizador | Ações `criar`, `editar` e `cancelar` (campo `acao` no corpo) |
| `GET` | `/api/inscricoes.php` | logado | Lista as inscrições do usuário, com o `codigo` do QR Code e `checkin_em` |
| `POST` | `/api/inscricoes.php` | logado | Ações `inscrever` e `cancelar` (campos `acao` e `evento_id`) |
| `POST` | `/api/checkin.php` | organizador | Registra o check-in a partir do `codigo` de 32 caracteres hexadecimais |
| `GET` | `/api/ping.php` | público | Testa a conexão com o banco e devolve o total de eventos |

📝 Exemplo: criar um evento.

```http
POST /api/eventos.php
Authorization: Bearer <ID token>
Content-Type: application/json

{
  "acao": "criar",
  "titulo": "Minicurso de Git",
  "local": "Laboratório 3",
  "data_hora": "2026-12-20T14:00",
  "vagas": 30,
  "descricao": "Opcional."
}
```

```json
{ "ok": true, "id": 12 }
```

📷 Exemplo: check-in.

```http
POST /api/checkin.php
Authorization: Bearer <ID token>
Content-Type: application/json

{ "codigo": "9f2c1b7e4a6d4f0f8d3b5a7c1e2f4a6b" }
```

```json
{
  "ok": true,
  "checkin": {
    "inscricao_id": 7,
    "evento_id": 12,
    "nome": "Maria Souza",
    "evento": "Minicurso de Git"
  }
}
```

### 🚦 Códigos de status

| Status | Quando acontece |
| --- | --- |
| ✅ `200` / `201` | Sucesso (`201` ao criar evento ou inscrição) |
| ⚠️ `400` | Ação desconhecida |
| 🔑 `401` | Token ausente, inválido ou expirado; sessão não iniciada |
| ⛔ `403` | Usuário não é organizador, ou o evento é de outro organizador |
| 🔍 `404` | Evento, inscrição ou código não encontrado |
| 🚷 `405` | Método HTTP não permitido |
| ⚔️ `409` | Evento lotado, inscrição duplicada, check-in já feito ou evento cancelado |
| 📋 `422` | Dados inválidos (campos do evento ou formato do código) |
| 💥 `500` | Erro interno; os detalhes técnicos vão só para o log |

## 🔒 Segurança

- 🛡️ **O servidor não confia no navegador.** O PHP valida a assinatura (RS256) do ID token do Firebase com as chaves públicas do Google, e confere projeto, emissor e validade. O `firebase_uid` nunca vem do cliente.
- 👑 **Perfil decidido só no servidor:** apenas e-mails verificados da lista `organizadores` (arquivo de configuração) viram organizador.
- 🏁 **Controle de vagas à prova de concorrência:** a inscrição roda em transação com `SELECT ... FOR UPDATE` no evento.
- 🔂 **Check-in sem duplicidade:** o `UPDATE ... WHERE checkin_em IS NULL` é atômico.
- 💉 **SQL Injection:** apenas *prepared statements* (`ATTR_EMULATE_PREPARES` desligado).
- 🧼 **XSS:** textos digitados por usuários entram na página com `textContent`, nunca como HTML.
- 🔥 **Firestore:** regras permitem ler e escrever `presencas` somente ao organizador, e proíbem apagar.
- 🙈 **Configuração fora do Git:** `config/config.local.php` está no `.gitignore`, e as pastas `config/` e `src/` bloqueiam acesso direto pelo navegador (`.htaccess`).
- 🎲 **QR Code sem dados pessoais:** o código é aleatório e não revela nome, e-mail nem evento.
- 🏭 Em produção, `debug` fica desligado, e os erros técnicos vão só para o log.

> 💡 A configuração do Firebase em `js/firebase-config.js` (incluindo a `apiKey`) é pública por design nos apps web do Firebase. A proteção real está nas regras do Firestore e na validação do token no PHP.

## 🚀 Como rodar localmente

**📋 Pré-requisitos:**

- 🐘 PHP 8 com as extensões `pdo_mysql`, `openssl`, `mbstring` e `json` (e, de preferência, `curl`)
- 🗄️ MySQL ou MariaDB
- 🔥 Um projeto no Firebase

**👣 Passo a passo:**

1. **Clone o repositório:**

   ```
   git clone https://github.com/Felipe-m-s/credencia.git
   cd credencia
   ```

2. 🔥 **Firebase:** crie um projeto, ative **Authentication** (provedor Google) e o **Firestore**, e cadastre um app Web. Copie a configuração para `js/firebase-config.js`. Em *Authentication > Settings > Authorized domains*, confirme que `localhost` está liberado.
3. 📜 **Regras do Firestore:** publique as regras do bloco abaixo, trocando o e-mail pelo do organizador.
4. 🗄️ **Banco:** crie um banco (por exemplo, `credencia`, com `utf8mb4_unicode_ci`) e importe `database/schema.sql`.
5. 🔧 **Configuração:** copie `config/config.example.php` para `config/config.local.php` e preencha os dados do banco, o `firebase_project_id` e o e-mail em `organizadores`.
6. ▶️ **Servidor:**

   ```
   php -S localhost:8000
   ```

   Rode o comando dentro da pasta do projeto e abra `http://localhost:8000/`.

Regras do Firestore:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function organizador() {
      return request.auth != null
        && request.auth.token.email_verified == true
        && request.auth.token.email in ['seu-email@gmail.com'];
    }
    match /presencas/{id} {
      allow read: if organizador();
      allow create, update: if organizador();
      allow delete: if false;
    }
  }
}
```

📷 A câmera só funciona em `localhost` ou em HTTPS.

## 🔧 Configuração

Todas as opções do servidor ficam em `config/config.local.php` (modelo em [`config/config.example.php`](config/config.example.php)):

| Chave | Descrição | Exemplo |
| --- | --- | --- |
| `db_host` | Servidor do MySQL | `localhost` |
| `db_name` | Nome do banco | `credencia` |
| `db_user` | Usuário do banco | `root` |
| `db_pass` | Senha do banco | `''` |
| `firebase_project_id` | ID do projeto no Firebase; o token é rejeitado se o `aud` for diferente | `meu-projeto-1a2b3` |
| `organizadores` | Lista de e-mails Google com perfil de organizador (o e-mail precisa estar verificado) | `['voce@gmail.com']` |
| `debug` | Inclui o campo `detalhe` nas respostas de erro. **Use `false` em produção** | `true` |

👑 Para dar o perfil de organizador a alguém, adicione o e-mail em `organizadores` e peça para a pessoa entrar de novo. O perfil só é promovido, nunca rebaixado automaticamente.

## 🌐 Publicação em hospedagem

O projeto roda em qualquer hospedagem PHP com MySQL e Apache (`mod_rewrite` ativo). O passo a passo usado na InfinityFree:

1. 🗄️ Crie o banco MySQL no painel e importe `database/schema.sql` pelo phpMyAdmin.
2. 📤 Envie os arquivos para a pasta `htdocs` por FTP ou pelo gerenciador de arquivos, **sem** o `config/config.local.php`.
3. 🔧 Crie `config/config.local.php` direto no servidor, com os dados do banco da hospedagem e `'debug' => false`.
4. 🔥 No Firebase, adicione o domínio do site em *Authentication > Settings > Authorized domains*.
5. ✍️ Garanta que a pasta `config/` tenha permissão de escrita: o PHP guarda ali um cache das chaves públicas do Google (`google_certs.json`, ignorado pelo Git).
6. 🔒 Acesse o site por **HTTPS**, necessário para a câmera funcionar.

O `.htaccess` da raiz repassa o cabeçalho `Authorization` ao PHP, o que muitas hospedagens compartilhadas bloqueiam por padrão.

## 🩺 Solução de problemas

| Sintoma | Causa provável e solução |
| --- | --- |
| 🔑 `Token inválido` logo após o login | Confira se `firebase_project_id` é igual ao `projectId` de `js/firebase-config.js`. Com `debug` ligado, o campo `detalhe` da resposta mostra o motivo exato |
| ⏰ `detalhe` falando em token expirado ou "emitido no futuro" | O relógio do computador ou do servidor está desajustado; sincronize a data e a hora |
| 🚫 `Token ausente` mesmo logado | A hospedagem não repassa o cabeçalho `Authorization`; confirme que o `.htaccess` da raiz foi enviado e que o `mod_rewrite` está ativo |
| 🪟 Login com Google falha ou fecha a janela | O domínio não está em *Authorized domains* no Firebase |
| 📡 Painel de presença com "Não foi possível ler o painel" | As regras do Firestore não foram publicadas, ou o e-mail logado não está na lista da função `organizador()` |
| 📷 Câmera não abre | O navegador só libera a câmera em `localhost` ou HTTPS, e a permissão precisa ser concedida |
| 🗄️ `Falha na conexão com o banco` no diagnóstico | Dados do banco errados em `config.local.php`, ou o schema não foi importado |
| 👀 Não aparece a aba Check-in | A conta não está em `organizadores`, ou o e-mail do Google não está verificado |

## 📁 Estrutura do projeto

```
.
├── index.html            Interface (abas: Eventos, Ingressos, Check-in, Presença)
├── css/style.css         Estilos (responsivo, tema escuro)
├── js/                   Módulos do cliente (auth, eventos, inscrições, check-in, presença...)
├── api/                  Endpoints PHP (sessao, eventos, inscricoes, checkin, ping)
├── src/                  Classes e funções do servidor (Database, Auth, FirebaseAuth, Helpers)
├── config/               Configuração (o arquivo local não vai para o Git)
├── database/schema.sql   Esquema do MySQL
└── docs/screenshots/     Capturas de tela usadas neste README
```

## ✅ Atendimento aos requisitos da atividade

| Requisito | Onde está |
| --- | --- |
| HTML5, CSS3 e JavaScript | `index.html`, `css/`, `js/` |
| Firebase no cliente, sem PHP como intermediário | Authentication (`js/auth.js`) e Firestore (`js/presenca.js`) |
| PHP no servidor, com responsabilidades separadas | `api/` (requisições), `src/` (acesso a dados e autenticação), `js/` (interface) |
| Segundo banco acessado só pelo PHP, com PDO | MySQL em `src/Database.php` |
| AJAX | `js/api.js` e `js/servidor.js`, com `fetch()` |
| Mínimo de 3 requisitos funcionais | Autenticação, cadastro/edição/cancelamento de eventos, consulta e busca, inscrição com QR Code, check-in e presença ao vivo |

## 🔭 Limitações conhecidas e próximos passos

- 🔗 As regras do Firestore não consultam o MySQL, por isso repetem a lista de organizadores. O ideal seria usar *custom claims* do Firebase.
- 📶 A presença no Firestore é gravada pelo navegador do organizador depois do check-in no PHP. Se a rede cair nesse intervalo, o painel pode ficar sem uma linha que o MySQL tem.
- 🔢 O painel de presença mostra os 50 check-ins mais recentes.
- 🧪 Não há testes automatizados.
- 🤖 O plano gratuito da hospedagem pode mostrar uma verificação anti-robô no primeiro acesso.
- 🌗 Hoje a interface tem apenas o tema escuro. Um próximo passo é adicionar o tema claro, com alternância manual e respeito à preferência do sistema.
- 💡 Ideias futuras: certificado de participação em PDF, exportação da lista de presença em CSV, edição de perfil de usuário pela interface e leitura de QR Code em lote.

## 👤 Autor

<div align="center">

| [![Felipe Martins dos Santos](https://github.com/Felipe-m-s.png?size=120)](https://github.com/Felipe-m-s) |
|:---:|
| [![GitHub](https://img.shields.io/badge/GitHub-Felipe--m--s-181717?style=for-the-badge&logo=github)](https://github.com/Felipe-m-s) |
| [![LinkedIn](https://img.shields.io/badge/LinkedIn-Felipe%20Santos-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/felipe-santos-053953206) |

</div>
