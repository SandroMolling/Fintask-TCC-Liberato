# Fintask

Controle financeiro pessoal e gerenciamento de tarefas.
Trabalho de Conclusão do Curso Técnico de Informática para Internet — Fundação Liberato.

Autor: Sandro Molling · Orientador: Márcio Momberger

## O que tem aqui

| Pasta | Conteúdo |
|---|---|
| `myapp/` | Aplicativo móvel (Expo / React Native). Funciona sem internet, com banco SQLite no aparelho, e sincroniza quando há conexão. |
| `web/` | Site (React + Vite) para cadastro, login e uso do sistema pelo navegador. |
| `backend/` | API (Spring Boot, Java 21, arquitetura MVC) com PostgreSQL: autenticação e sincronização. |
| `Relatorio Projeto/` | Relatório do TCC, em PDF. |

## Como rodar no computador

1. **Servidor e banco:** `./iniciar-servidor.sh` (cria um PostgreSQL local e sobe a API na porta 8080).
2. **Site:** `cd web && npm install && npm run dev` (abre em http://localhost:5173).
3. **Aplicativo:** `cd myapp && npm install && npx expo start`.

Cada pasta tem um README com mais detalhes.
