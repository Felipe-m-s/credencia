# Credencia

Sistema web de **credenciamento de eventos com QR Code**. O organizador cria eventos e faz o check-in lendo o QR Code do participante pela câmera do celular. O participante se inscreve, recebe um ingresso com QR Code e vê sua presença confirmada. Enquanto o check-in acontece, o organizador acompanha a lista de presença **atualizando em tempo real**.

> Projeto final da disciplina de **Desenvolvimento Web I** (IFMG, Campus São João Evangelista).

**Site publicado:** https://martins-felipe.freedev.app

**Vídeo de demonstração:** LINK-DO-VIDEO

<!-- Coloque aqui 2 ou 3 prints (ou um GIF do fluxo de check-in): lista de eventos, ingresso com QR Code, painel de presença ao vivo. -->

## O problema

Em minicursos, semanas acadêmicas e eventos de extensão, a lista de presença costuma ser uma folha de papel: demorada, difícil de conferir e sem número confiável no fim. O Credencia troca isso por inscrição online, um QR Code individual por inscrição e um check-in de poucos segundos, com controle de vagas e relatório de presença.

## Funcionalidades

| Perfil | O que faz |
| --- | --- |
| Todos | Entrar com a conta Google; ver eventos ativos; buscar por título ou local |
| Participante | Inscrever-se (com limite de vagas); ver o ingresso com QR Code; cancelar a inscrição antes do check-in |
| Organizador | Criar, editar e cancelar os **próprios** eventos; fazer check-in lendo o QR Code (ou digitando o código); acompanhar a presença ao vivo |

Regras aplicadas no servidor: nunca ultrapassar o número de vagas, uma inscrição por pessoa em cada evento, cada código vale **um único check-in**, o organizador só faz check-in nos seus eventos.

## Tecnologias

- **Interface:** HTML5, CSS3 (tema claro/escuro, layout responsivo) e JavaScript com módulos ES, sem framework.
- **Firebase (cliente):** Authentication (login com Google) e Cloud Firestore (presença em tempo real), usados diretamente pelo JavaScript.
- **Servidor:** PHP 8 puro, com **PDO** e *prepared statements*.
- **Banco relacional:** MySQL (MariaDB no desenvolvimento).
- **Comunicação:** AJAX com `fetch()` e respostas em JSON.
- **Bibliotecas:** `qrcodejs` (gera o QR Code) e `html5-qrcode` (lê o QR Code pela câmera).
- **Hospedagem:** InfinityFree (plano gratuito, com HTTPS).

## Arquitetura

```mermaid
flowchart LR
    U[Navegador<br/>HTML + CSS + JS] -->|login Google| FA[Firebase Authentication]
    U -->|AJAX fetch + ID token| P[PHP]
    P -->|PDO| M[(MySQL)]
    U -->|grava e escuta presenças| FS[(Cloud Firestore)]
    P -.->|chaves públicas para validar o token| G[Google]
```

### Por que dois bancos de dados

Cada banco faz o que faz melhor, e nenhum é decorativo:

| | Firebase | MySQL (via PHP + PDO) |
| --- | --- | --- |
| **Guarda** | Contas de login (Authentication) e a lista de presenças ao vivo (Firestore, coleção `presencas`) | Usuários, eventos e inscrições, com chaves estrangeiras e restrições de unicidade |
| **Por quê** | Login pronto e seguro, sem guardar senha; sincronização instantânea entre dispositivos | Dados relacionais, consistência, transações (controle de vagas) e consultas com junções e contagens |
| **Acesso** | Direto pelo JavaScript, sem passar pelo PHP | Exclusivamente pelo PHP, nunca pelo navegador |

Os dois se encontram no `firebase_uid`: o Firebase diz **quem é** a pessoa; o MySQL guarda **o que ela pode fazer** (perfil) e **o que ela fez** (inscrições e check-ins).

### Modelo de dados (MySQL)

```
usuarios   (id, firebase_uid UNIQUE, nome, email, perfil: organizador|participante)
eventos    (id, organizador_id → usuarios, titulo, descricao, local, data_hora, vagas, status: ativo|cancelado)
inscricoes (id, evento_id → eventos, usuario_id → usuarios, codigo UNIQUE, checkin_em)
            UNIQUE (evento_id, usuario_id)
```

O esquema completo está em [`database/schema.sql`](database/schema.sql).

### Fluxo do check-in

1. O participante abre o ingresso: o QR Code contém só um código aleatório de 32 caracteres (`random_bytes`), sem dados pessoais.
2. O organizador aponta a câmera. O JavaScript envia o código ao PHP por AJAX, junto com o token do Firebase.
3. O PHP valida o token, confere se o evento é do organizador e grava `checkin_em` com `UPDATE ... WHERE checkin_em IS NULL`, o que impede check-in duplo mesmo com leituras simultâneas.
4. O PHP devolve o nome do participante em JSON, e a tela mostra a confirmação.
5. O JavaScript grava a presença no Firestore, e o painel do organizador, que escuta a coleção com `onSnapshot`, atualiza sozinho.

O MySQL é a fonte da verdade. Se o Firestore falhar, o check-in continua válido e só o painel deixa de atualizar.

## Segurança

- **O servidor não confia no navegador.** O PHP valida a assinatura (RS256) do ID token do Firebase com as chaves públicas do Google, e confere projeto, emissor e validade. O `firebase_uid` nunca vem do cliente.
- **Perfil decidido só no servidor:** apenas e-mails verificados da lista `organizadores` (arquivo de configuração) viram organizador.
- **Controle de vagas à prova de concorrência:** a inscrição roda em transação com `SELECT ... FOR UPDATE` no evento.
- **SQL Injection:** apenas *prepared statements* (`ATTR_EMULATE_PREPARES` desligado).
- **XSS:** textos digitados por usuários entram na página com `textContent`, nunca como HTML.
- **Firestore:** regras permitem ler e escrever `presencas` somente ao organizador, e proíbem apagar.
- **Configuração fora do Git:** `config/config.local.php` está no `.gitignore`, e as pastas `config/` e `src/` bloqueiam acesso direto pelo navegador (`.htaccess`).
- Em produção, `debug` fica desligado, e os erros técnicos vão só para o log.

## Como rodar localmente

Pré-requisitos: PHP 8 com `pdo_mysql`, MySQL ou MariaDB, e um projeto no Firebase.

1. **Firebase:** crie um projeto, ative **Authentication** (provedor Google) e o **Firestore**, e cadastre um app Web. Copie a configuração para `js/firebase-config.js`.
2. **Regras do Firestore:** publique as regras do bloco abaixo, trocando o e-mail pelo do organizador.
3. **Banco:** crie um banco (por exemplo, `credencia`, com `utf8mb4_unicode_ci`) e importe `database/schema.sql`.
4. **Configuração:** copie `config/config.example.php` para `config/config.local.php` e preencha os dados do banco, o `firebase_project_id` e o e-mail em `organizadores`.
5. **Servidor:**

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

A câmera só funciona em `localhost` ou em HTTPS.

## Estrutura do projeto

```
.
├── index.html            Interface (abas: Eventos, Ingressos, Check-in, Presença)
├── css/style.css         Estilos (responsivo, tema claro/escuro)
├── js/                   Módulos do cliente (auth, eventos, inscrições, check-in, presença...)
├── api/                  Endpoints PHP (sessao, eventos, inscricoes, checkin, ping)
├── src/                  Classes e funções do servidor (Database, Auth, FirebaseAuth, Helpers)
├── config/               Configuração (o arquivo local não vai para o Git)
└── database/schema.sql   Esquema do MySQL
```

## Atendimento aos requisitos da atividade

| Requisito | Onde está |
| --- | --- |
| HTML5, CSS3 e JavaScript | `index.html`, `css/`, `js/` |
| Firebase no cliente, sem PHP como intermediário | Authentication (`js/auth.js`) e Firestore (`js/presenca.js`) |
| PHP no servidor, com responsabilidades separadas | `api/` (requisições), `src/` (acesso a dados e autenticação), `js/` (interface) |
| Segundo banco acessado só pelo PHP, com PDO | MySQL em `src/Database.php` |
| AJAX | `js/api.js` e `js/servidor.js`, com `fetch()` |
| Mínimo de 3 requisitos funcionais | Autenticação, cadastro/edição/cancelamento de eventos, consulta e busca, inscrição com QR Code, check-in e presença ao vivo |

## Limitações conhecidas e próximos passos

- As regras do Firestore não consultam o MySQL, por isso repetem a lista de organizadores. O ideal seria usar *custom claims* do Firebase.
- A presença no Firestore é gravada pelo navegador do organizador depois do check-in no PHP. Se a rede cair nesse intervalo, o painel pode ficar sem uma linha que o MySQL tem.
- Não há testes automatizados.
- O plano gratuito da hospedagem pode mostrar uma verificação anti-robô no primeiro acesso.
- Ideias futuras: certificado de participação em PDF, exportação da lista de presença em CSV, edição de perfil de usuário pela interface e leitura de QR Code em lote.

## Autor

<div align="center">
   
| [![Felipe Martins dos Santos](https://github.com/Felipe-m-s.png?size=120)](https://github.com/Felipe-m-s) |
|:---:|
| [![GitHub](https://img.shields.io/badge/GitHub-Felipe--m--s-181717?style=for-the-badge&logo=github)](https://github.com/Felipe-m-s) |
| [![LinkedIn](https://img.shields.io/badge/LinkedIn-Felipe%20Santos-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/felipe-santos-053953206) |

</div>