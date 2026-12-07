import type { SQLiteDatabase } from "expo-sqlite"
import { Tarefa, Transacao } from "@/data/types"

/**
 * Banco de dados local (SQLite). O app sempre lê e grava aqui, por isso
 * funciona sem internet. A coluna "pendente" marca os registros que ainda
 * precisam ser enviados ao servidor na próxima sincronização.
 */
export async function criarTabelas(db: SQLiteDatabase) {
    await db.execAsync(`
        CREATE TABLE IF NOT EXISTS transacoes (
            id TEXT PRIMARY KEY NOT NULL,
            tipo TEXT NOT NULL,
            titulo TEXT NOT NULL,
            categoria TEXT NOT NULL,
            valor REAL NOT NULL,
            data TEXT NOT NULL,
            atualizado_em TEXT NOT NULL,
            excluido_em TEXT,
            pendente INTEGER NOT NULL DEFAULT 1
        );
        CREATE TABLE IF NOT EXISTS tarefas (
            id TEXT PRIMARY KEY NOT NULL,
            titulo TEXT NOT NULL,
            categoria TEXT NOT NULL,
            prioridade TEXT NOT NULL,
            data_prazo TEXT NOT NULL,
            concluida INTEGER NOT NULL DEFAULT 0,
            atualizado_em TEXT NOT NULL,
            excluido_em TEXT,
            pendente INTEGER NOT NULL DEFAULT 1
        );
        CREATE TABLE IF NOT EXISTS meta (
            chave TEXT PRIMARY KEY NOT NULL,
            valor TEXT NOT NULL
        );
    `)
}

type LinhaTransacao = {
    id: string; tipo: Transacao["tipo"]; titulo: string; categoria: string; valor: number
    data: string; atualizado_em: string; excluido_em: string | null
}

type LinhaTarefa = {
    id: string; titulo: string; categoria: string; prioridade: Tarefa["prioridade"]
    data_prazo: string; concluida: number; atualizado_em: string; excluido_em: string | null
}

function paraTransacao(l: LinhaTransacao): Transacao {
    return {
        id: l.id, tipo: l.tipo, titulo: l.titulo, categoria: l.categoria, valor: l.valor,
        data: l.data, atualizadoEm: l.atualizado_em, excluidoEm: l.excluido_em,
    }
}

function paraTarefa(l: LinhaTarefa): Tarefa {
    return {
        id: l.id, titulo: l.titulo, categoria: l.categoria, prioridade: l.prioridade,
        dataPrazo: l.data_prazo, concluida: l.concluida === 1, atualizadoEm: l.atualizado_em, excluidoEm: l.excluido_em,
    }
}

/** Transações visíveis (não excluídas), das mais recentes para as mais antigas. */
export async function listarTransacoes(db: SQLiteDatabase): Promise<Transacao[]> {
    const linhas = await db.getAllAsync<LinhaTransacao>(
        "SELECT * FROM transacoes WHERE excluido_em IS NULL ORDER BY data DESC, atualizado_em DESC"
    )
    return linhas.map(paraTransacao)
}

/** Tarefas visíveis (não excluídas), pela ordem do prazo. */
export async function listarTarefas(db: SQLiteDatabase): Promise<Tarefa[]> {
    const linhas = await db.getAllAsync<LinhaTarefa>(
        "SELECT * FROM tarefas WHERE excluido_em IS NULL ORDER BY data_prazo, atualizado_em"
    )
    return linhas.map(paraTarefa)
}

/** Registros (inclusive excluídos) que ainda não foram enviados ao servidor. */
export async function transacoesPendentes(db: SQLiteDatabase): Promise<Transacao[]> {
    return (await db.getAllAsync<LinhaTransacao>("SELECT * FROM transacoes WHERE pendente = 1")).map(paraTransacao)
}

export async function tarefasPendentes(db: SQLiteDatabase): Promise<Tarefa[]> {
    return (await db.getAllAsync<LinhaTarefa>("SELECT * FROM tarefas WHERE pendente = 1")).map(paraTarefa)
}

export async function contarPendentes(db: SQLiteDatabase): Promise<number> {
    const r = await db.getFirstAsync<{ total: number }>(
        "SELECT (SELECT COUNT(*) FROM transacoes WHERE pendente = 1) + (SELECT COUNT(*) FROM tarefas WHERE pendente = 1) AS total"
    )
    return r?.total ?? 0
}

/**
 * Grava (insere ou atualiza) uma transação.
 * - origem "local": alteração feita pelo usuário; sempre grava e marca como pendente.
 * - origem "servidor": registro recebido na sincronização; só substitui o local
 *   se este não tiver alteração pendente ou se o do servidor for mais novo.
 */
export async function gravarTransacao(db: SQLiteDatabase, t: Transacao, origem: "local" | "servidor") {
    await db.runAsync(
        `INSERT INTO transacoes (id, tipo, titulo, categoria, valor, data, atualizado_em, excluido_em, pendente)
         VALUES ($id, $tipo, $titulo, $categoria, $valor, $data, $atualizadoEm, $excluidoEm, $pendente)
         ON CONFLICT(id) DO UPDATE SET
            tipo = excluded.tipo, titulo = excluded.titulo, categoria = excluded.categoria,
            valor = excluded.valor, data = excluded.data, atualizado_em = excluded.atualizado_em,
            excluido_em = excluded.excluido_em, pendente = excluded.pendente
         WHERE excluded.pendente = 1 OR transacoes.pendente = 0 OR excluded.atualizado_em > transacoes.atualizado_em`,
        {
            $id: t.id, $tipo: t.tipo, $titulo: t.titulo, $categoria: t.categoria, $valor: t.valor, $data: t.data,
            $atualizadoEm: t.atualizadoEm, $excluidoEm: t.excluidoEm, $pendente: origem === "local" ? 1 : 0,
        }
    )
}

/** Grava (insere ou atualiza) uma tarefa. Mesmas regras de gravarTransacao. */
export async function gravarTarefa(db: SQLiteDatabase, t: Tarefa, origem: "local" | "servidor") {
    await db.runAsync(
        `INSERT INTO tarefas (id, titulo, categoria, prioridade, data_prazo, concluida, atualizado_em, excluido_em, pendente)
         VALUES ($id, $titulo, $categoria, $prioridade, $dataPrazo, $concluida, $atualizadoEm, $excluidoEm, $pendente)
         ON CONFLICT(id) DO UPDATE SET
            titulo = excluded.titulo, categoria = excluded.categoria, prioridade = excluded.prioridade,
            data_prazo = excluded.data_prazo, concluida = excluded.concluida, atualizado_em = excluded.atualizado_em,
            excluido_em = excluded.excluido_em, pendente = excluded.pendente
         WHERE excluded.pendente = 1 OR tarefas.pendente = 0 OR excluded.atualizado_em > tarefas.atualizado_em`,
        {
            $id: t.id, $titulo: t.titulo, $categoria: t.categoria, $prioridade: t.prioridade, $dataPrazo: t.dataPrazo,
            $concluida: t.concluida ? 1 : 0, $atualizadoEm: t.atualizadoEm, $excluidoEm: t.excluidoEm,
            $pendente: origem === "local" ? 1 : 0,
        }
    )
}

/**
 * Depois de um envio bem-sucedido: tira a marca de pendente dos registros
 * enviados (só se não foram alterados de novo durante o envio) e apaga de vez
 * os que estavam excluídos.
 */
export async function marcarEnviados(db: SQLiteDatabase, tabela: "transacoes" | "tarefas", enviados: { id: string; atualizadoEm: string }[]) {
    for (const r of enviados) {
        await db.runAsync(`UPDATE ${tabela} SET pendente = 0 WHERE id = ? AND atualizado_em = ?`, r.id, r.atualizadoEm)
    }
    await db.runAsync(`DELETE FROM ${tabela} WHERE excluido_em IS NOT NULL AND pendente = 0`)
}

export async function lerMeta(db: SQLiteDatabase, chave: string): Promise<string | null> {
    const r = await db.getFirstAsync<{ valor: string }>("SELECT valor FROM meta WHERE chave = ?", chave)
    return r?.valor ?? null
}

export async function gravarMeta(db: SQLiteDatabase, chave: string, valor: string | null) {
    if (valor === null) await db.runAsync("DELETE FROM meta WHERE chave = ?", chave)
    else await db.runAsync("INSERT OR REPLACE INTO meta (chave, valor) VALUES (?, ?)", chave, valor)
}

/** Apaga todos os dados locais (usado ao sair da conta ou ao trocar de usuário). */
export async function limparDados(db: SQLiteDatabase) {
    await db.execAsync("DELETE FROM transacoes; DELETE FROM tarefas; DELETE FROM meta;")
}
