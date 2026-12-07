#!/usr/bin/env bash
# Sobe o banco de dados PostgreSQL do projeto e o back-end Spring Boot.
# Uso:  ./iniciar-servidor.sh        (banco local; Ctrl+C encerra o back-end e o banco continua no ar)
#       ./iniciar-servidor.sh nuvem  (usa o banco na nuvem configurado em backend/.env)
#       ./iniciar-servidor.sh parar  (encerra o banco local)
set -e

PG_BIN=/usr/lib/postgresql/17/bin
DADOS="$HOME/.local/share/mws-postgres"   # onde ficam os dados do banco
PORTA_BANCO=5433                           # 5432 é a do PostgreSQL do sistema
PASTA="$(cd "$(dirname "$0")" && pwd)"

# Banco na nuvem: lê o endereço e a senha de backend/.env e não sobe o banco local.
if [ "$1" = "nuvem" ]; then
    if [ ! -f "$PASTA/backend/.env" ]; then
        echo "Falta o arquivo backend/.env (veja backend/.env.exemplo)."
        exit 1
    fi
    set -a; source "$PASTA/backend/.env"; set +a
    source "$HOME/.sdkman/bin/sdkman-init.sh"
    echo "Usando o banco de dados na nuvem."
    cd "$PASTA/backend"
    exec ./mvnw -q spring-boot:run
fi

if [ "$1" = "parar" ]; then
    "$PG_BIN/pg_ctl" -D "$DADOS" stop
    exit 0
fi

# Primeira execução: cria o banco, com usuário "mws" e senha "mws".
if [ ! -d "$DADOS" ]; then
    echo "Criando o banco de dados em $DADOS ..."
    SENHA="$(mktemp)"; echo "mws" > "$SENHA"
    "$PG_BIN/initdb" -D "$DADOS" -U mws --auth=scram-sha-256 --pwfile="$SENHA" > /dev/null
    rm -f "$SENHA"
    NOVO=1
fi

if ! "$PG_BIN/pg_ctl" -D "$DADOS" status > /dev/null 2>&1; then
    "$PG_BIN/pg_ctl" -D "$DADOS" -o "-p $PORTA_BANCO -k /tmp -c listen_addresses=localhost" -l "$DADOS/banco.log" -w start > /dev/null
    echo "Banco de dados no ar (porta $PORTA_BANCO)."
fi

if [ -n "$NOVO" ]; then
    PGPASSWORD=mws psql -h localhost -p $PORTA_BANCO -U mws -d postgres -qc "CREATE DATABASE mws"
fi

source "$HOME/.sdkman/bin/sdkman-init.sh"
export DB_URL="jdbc:postgresql://localhost:$PORTA_BANCO/mws" DB_USER=mws DB_PASSWORD=mws
cd "$PASTA/backend"
exec ./mvnw -q spring-boot:run
