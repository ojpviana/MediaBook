# 📚 MediaBook: Diário de Mídia Digital

O **MediaBook** é um sistema de catálogo pessoal projetado para o gerenciamento, acompanhamento e avaliação do consumo de conteúdo multimídia (Filmes, Séries, Livros e Animes). O projeto utiliza uma arquitetura Full Stack com JavaScript Vanilla/HTML no Front-end e Node.js/Express no Back-end, utilizando MySQL para persistência de dados.

## 🛠️ Tecnologias Utilizadas

* **Front-end:** HTML5, CSS3, JavaScript (Vanilla).
* **Back-end:** Node.js, Express.
* **Banco de Dados:** MySQL.
* **Segurança:** Bcrypt (Hash de senhas), JSON Web Tokens (JWT).
* **Testes:** Jest.

---

## ⚙️ Pré-requisitos

Para configurar e executar o projeto MediaBook localmente, você precisará dos seguintes softwares:

1.  **Node.js e npm:** Necessários para rodar o servidor Back-end (Express) e instalar as dependências.
    * Verifique a instalação: `node -v` e `npm -v`
2.  **MySQL Server:** Necessário para hospedar o banco de dados do projeto.
3.  **Visual Studio Code (VS Code):** Editor de código recomendado.
4.  **Extensão Live Server (VS Code):** (Opcional, mas recomendado) Usada para carregar e atualizar automaticamente o Front-end. Alternativamente, você pode usar a extensão **Live Preview** ou qualquer servidor HTTP local.
5.  **Postman/Insomnia:** (Opcional) Ferramenta para testar os endpoints da API Back-end.

---

## 🚀 Configuração e Execução Local

A instalação é dividida em duas partes: Configuração do Back-end (API e Banco de Dados) e Execução do Front-end.

### 1. Configuração do Banco de Dados (MySQL)

O banco de dados utilizado para o projeto está contido na pasta **`MediaBook/db_sql/`** do repositório.

1.  **Crie o Banco de Dados:** Usando sua ferramenta de administração MySQL (como MySQL Workbench ou linha de comando), crie um novo banco de dados. Exemplo:
    ```sql
    CREATE DATABASE mediabook_db;
    ```
2.  **Execute o Script DDL:** Importe as definições de tabelas fornecidas no repositório. O esquema abaixo detalha a estrutura utilizada:

    | Tabela | Propósito | Colunas Chave |
    | :--- | :--- | :--- |
    | `users` | Informações da conta e autenticação. | `id`, `username`, `email`, `password_hash` |
    | `media` | Catálogo central de itens rastreados. | `id`, `title`, `media_type`, `tmdb_id` |
    | `usermedia` | Relação N:N para a biblioteca pessoal do usuário. | `user_id`, `media_id`, `status`, `user_rating` |

    **Comandos DDL de Exemplo:** (Este é o código que você deve executar no seu MySQL, após a criação do DB, para gerar as tabelas.)
    ```sql
    -- TABELA MEDIA
    DROP TABLE IF EXISTS `media`;
    CREATE TABLE `media` (
      `id` int NOT NULL AUTO_INCREMENT,
      `title` varchar(255) NOT NULL,
      `tmdb_id` varchar(50) DEFAULT NULL,
      `media_type` enum('Filme','Série','Livro','Anime') NOT NULL,
      `poster_url` varchar(255) DEFAULT NULL,
      `release_year` year DEFAULT NULL,
      `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
      `user_id` int NOT NULL DEFAULT '1',
      `status` varchar(50) DEFAULT 'planning',
      PRIMARY KEY (`id`),
      UNIQUE KEY `tmdb_id` (`tmdb_id`)
    ) ENGINE=MyISAM AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

    -- TABELA USERMEDIA
    DROP TABLE IF EXISTS `usermedia`;
    CREATE TABLE `usermedia` (
      `id` int NOT NULL AUTO_INCREMENT,
      `user_id` int NOT NULL,
      `media_id` int NOT NULL,
      `status` enum('Planejando','Em Andamento','Concluído','Abandonado') NOT NULL,
      `user_rating` decimal(2,1) DEFAULT NULL,
      `user_notes` text,
      `start_date` date DEFAULT NULL,
      `completion_date` date DEFAULT NULL,
      PRIMARY KEY (`id`),
      UNIQUE KEY `unique_user_media` (`user_id`,`media_id`),
      KEY `media_id` (`media_id`),
      CONSTRAINT `usermedia_chk_1` CHECK (((`user_rating` >= 0) and (`user_rating` <= 10.0)))
    ) ENGINE=MyISAM AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

    -- TABELA USERS
    CREATE TABLE `users` (
      `id` int NOT NULL AUTO_INCREMENT,
      `username` varchar(50) NOT NULL,
      `email` varchar(100) NOT NULL,
      `password_hash` varchar(255) NOT NULL,
      `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
      `last_login` timestamp NULL DEFAULT NULL,
      PRIMARY KEY (`id`),
      UNIQUE KEY `username` (`username`),
      UNIQUE KEY `email` (`email`)
    ) ENGINE=MyISAM AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
    ```

### 2. Configuração e Execução do Back-end (API)

1.  **Navegue para a Pasta Back-end:**
    ```bash
    cd mediabook/backend
    ```
2.  **Instale as Dependências:** Instale todos os pacotes necessários (Express, MySQL driver, Bcrypt, Dotenv, etc.).
    ```bash
    npm install
    ```
3.  **Configure Variáveis de Ambiente:** Crie um arquivo chamado `.env` na pasta `mediabook/backend` e preencha com suas credenciais do MySQL:
    ```
    # Variáveis de Ambiente
    API_PORT=3000
    DB_HOST=localhost
    DB_USER=seu_usuario_mysql
    DB_PASSWORD=sua_senha
    DB_NAME=mediabook_db
    JWT_SECRET=sua_chave_secreta_jwt
    ```
4.  **Inicie o Servidor:**
    ```bash
    npm start 
    # ou node index.js, dependendo do script definido no package.json
    ```
    O console deverá indicar: `Servidor rodando na porta 3000` (ou na porta definida em `API_PORT`).

### 3. Execução do Front-end (Interface)

O Front-end é composto por arquivos HTML, CSS e JavaScript Vanilla.

1.  **Abra no VS Code:** Abra a pasta raiz do projeto (`mediabook`) no Visual Studio Code.
2.  **Execute o Live Server:** Clique com o botão direito no arquivo `index.html` (ou na pasta raiz do Front-end) e selecione **"Open with Live Server"**.

O projeto deverá abrir no seu navegador (geralmente em `http://127.0.0.1:5500/index.html`). O Front-end agora pode se comunicar com a API do Back-end (em `http://localhost:3000`) para autenticação e gerenciamento da biblioteca.

---

## ✅ Testes e Qualidade

### Execução de Testes Unitários (Opcional)

Para validar a lógica de negócios do Front-end (conforme evidenciado no relatório de qualidade):

1.  **Navegue para o Front-end:**
    ```bash
    cd mediabook/frontend
    ```
2.  **Execute o Jest:**
    ```bash
    npm test
    ```
    O console deve retornar `Test Suites: 1 passed, 1 total`, confirmando a estabilidade da lógica.

### Endpoints Chave da API

Após iniciar o Back-end, você pode testar os seguintes endpoints usando Postman:

| Método | Endpoint | Função |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Criação de nova conta de usuário. |
| `POST` | `/api/auth/login` | Autenticação e recebimento do JWT Token. |
| `GET` | `/api/user/library` | Leitura da biblioteca pessoal (requer JWT no Header). |
