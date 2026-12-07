# Back-end Fintask (Spring Boot)

API do aplicativo de controle financeiro pessoal e gerenciamento de tarefas.
Java 21 + Spring Boot, arquitetura MVC, banco PostgreSQL.

## Executar

Na raiz do projeto:

```bash
./iniciar-servidor.sh          # sobe o banco PostgreSQL do projeto e a API
./iniciar-servidor.sh parar    # encerra o banco
```

Na primeira execução, o script cria um banco PostgreSQL próprio do projeto em
`~/.local/share/mws-postgres` (porta 5433, usuário e senha `mws`). As tabelas
são criadas automaticamente. A API fica em http://localhost:8080.

Para usar outro banco (por exemplo, um PostgreSQL na nuvem), execute a API
diretamente, informando o banco por variáveis de ambiente:

```bash
export DB_URL=jdbc:postgresql://HOST:5432/BANCO
export DB_USER=usuario
export DB_PASSWORD=senha
./mvnw spring-boot:run
```

## Testes

```bash
./mvnw test
```

Os testes usam um banco H2 em memória e não dependem do PostgreSQL.

## Organização (MVC)

| Pacote       | Papel                                                        |
|--------------|--------------------------------------------------------------|
| `model`      | Classes que representam as tabelas (Usuario, Transacao...)   |
| `repository` | Acesso ao banco de dados (Spring Data JPA)                   |
| `service`    | Regras de negócio: cadastro, login e sincronização           |
| `controller` | Endereços da API (`/api/auth/...`, `/api/sincronizacao`)     |
| `dto`        | Formato dos dados recebidos e devolvidos pela API            |
| `config`     | Segurança: verificação do token em cada requisição           |

## Banco de dados na nuvem (Supabase)

O banco central do projeto fica no Supabase (PostgreSQL). Para o back-end usá-lo:

1. Copie `backend/.env.exemplo` para `backend/.env` e preencha com o endereço do
   *Session pooler*, o usuário e a senha do banco (no Supabase: **Connect > Session pooler**).
2. Na raiz do projeto, rode `./iniciar-servidor.sh nuvem`.

O arquivo `.env` não é enviado ao GitHub. As tabelas ficam no esquema `fintask`
(e não no `public`) para não serem expostas pela API automática do Supabase; o
esquema precisa existir antes da primeira execução: `create schema fintask;`.
Sem o argumento `nuvem`, o script continua usando o PostgreSQL local.
