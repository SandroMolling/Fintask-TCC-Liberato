import type { SQLiteDatabase } from "expo-sqlite"
import { api } from "@/data/api"
import {
    gravarMeta, gravarTarefa, gravarTransacao, lerMeta, marcarEnviados, tarefasPendentes, transacoesPendentes,
} from "@/data/db"

const CHAVE_CURSOR = "ultimaSincronizacao"

/** O servidor pode omitir os milissegundos; padroniza para comparar como texto. */
const padronizar = (momento: string) => new Date(momento).toISOString()

/**
 * Sincroniza o banco local com o servidor:
 * 1. envia os registros pendentes (criados, alterados ou excluídos offline);
 * 2. recebe o que mudou no servidor desde a última sincronização;
 * 3. guarda o momento informado pelo servidor para a próxima vez.
 * Lança ErroApi se não houver conexão; nesse caso nada é perdido, os
 * registros continuam pendentes para a próxima tentativa.
 */
export async function sincronizarComServidor(db: SQLiteDatabase, token: string) {
    const transacoes = await transacoesPendentes(db)
    const tarefas = await tarefasPendentes(db)
    const ultimaSincronizacao = await lerMeta(db, CHAVE_CURSOR)

    const resposta = await api.sincronizar(token, { ultimaSincronizacao, transacoes, tarefas })

    await db.withTransactionAsync(async () => {
        for (const t of resposta.transacoes) {
            await gravarTransacao(db, {
                ...t,
                atualizadoEm: padronizar(t.atualizadoEm),
                excluidoEm: t.excluidoEm ? padronizar(t.excluidoEm) : null,
            }, "servidor")
        }
        for (const t of resposta.tarefas) {
            await gravarTarefa(db, {
                ...t,
                atualizadoEm: padronizar(t.atualizadoEm),
                excluidoEm: t.excluidoEm ? padronizar(t.excluidoEm) : null,
            }, "servidor")
        }
        await marcarEnviados(db, "transacoes", transacoes)
        await marcarEnviados(db, "tarefas", tarefas)
        await gravarMeta(db, CHAVE_CURSOR, resposta.sincronizadoEm)
    })
}
