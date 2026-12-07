# Site Fintask (React)

Versão web do sistema de controle financeiro pessoal e gerenciamento de tarefas.
React + Vite + TypeScript. Usa a mesma API e a mesma conta do aplicativo móvel.

## Executar

O back-end precisa estar no ar (na raiz do projeto: `./iniciar-servidor.sh`).

```bash
npm install     # apenas na primeira vez
npm run dev     # abre em http://localhost:5173
```

Por padrão, o site procura a API na mesma máquina, na porta 8080. Para usar
outro servidor, crie um arquivo `.env.local` com, por exemplo:

```
VITE_API_URL=https://minha-api.exemplo.com
```

## Gerar a versão de publicação

```bash
npm run build   # confere os tipos e gera a pasta dist/
```

## Organização

| Pasta             | Conteúdo                                                        |
|-------------------|-----------------------------------------------------------------|
| `src/pages`       | Páginas: inicial, acesso (entrar/cadastro) e as do painel       |
| `src/components`  | Janelas, campos, indicadores e gráficos reutilizados            |
| `src/lib`         | Comunicação com a API, formatação e cálculos                    |
| `src/estado.tsx`  | Sessão do usuário e dados compartilhados entre as páginas       |
| `src/styles`      | Folhas de estilo (base, site público e painel)                  |
