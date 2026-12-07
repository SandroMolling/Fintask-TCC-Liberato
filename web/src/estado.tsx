import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { api, ErroApi, Sessao } from "./lib/api"
import { novoId } from "./lib/formato"
import { Tarefa, Transacao } from "./lib/types"

/** Campos preenchidos nos formulários; com id é edição, sem id é cadastro. */
export type DadosTransacao = Pick<Transacao, "tipo" | "titulo" | "categoria" | "valor" | "data"> & { id?: string }
export type DadosTarefa = Pick<Tarefa, "titulo" | "categoria" | "prioridade" | "dataPrazo"> & { id?: string }

type Estado = {
    sessao: Sessao | null
    /** Lançam ErroApi com a mensagem para exibir em caso de falha. */
    entrar: (email: string, senha: string) => Promise<void>
    cadastrar: (nome: string, email: string, senha: string) => Promise<void>
    sair: () => Promise<void>

    /** true até a primeira carga dos dados depois do login. */
    carregando: boolean
    /** true quando a última tentativa de falar com o servidor falhou. */
    semConexao: boolean
    atualizadoEm: Date | null
    atualizar: () => Promise<void>

    transacoes: Transacao[]
    tarefas: Tarefa[]
    salvarTransacao: (dados: DadosTransacao) => Promise<void>
    removerTransacao: (id: string) => Promise<void>
    salvarTarefa: (dados: DadosTarefa) => Promise<void>
    alternarTarefa: (id: string) => Promise<void>
    removerTarefa: (id: string) => Promise<void>
}

const Contexto = createContext<Estado | null>(null)

const CHAVE_SESSAO = "mws.sessao"
const INTERVALO_ATUALIZACAO_MS = 30_000

function sessaoSalva(): Sessao | null {
    try {
        return JSON.parse(localStorage.getItem(CHAVE_SESSAO) ?? "null")
    } catch {
        return null
    }
}

/** Aplica registros novos ou alterados a uma lista, removendo os excluídos. */
function mesclar<T extends { id: string; excluidoEm: string | null }>(lista: T[], alterados: T[]): T[] {
    if (alterados.length === 0) return lista
    const porId = new Map(lista.map((r) => [r.id, r]))
    for (const r of alterados) {
        if (r.excluidoEm) porId.delete(r.id)
        else porId.set(r.id, r)
    }
    return [...porId.values()]
}

export function ProvedorDeEstado({ children }: { children: ReactNode }) {
    const [sessao, setSessao] = useState<Sessao | null>(sessaoSalva)
    const [transacoes, setTransacoes] = useState<Transacao[]>([])
    const [tarefas, setTarefas] = useState<Tarefa[]>([])
    const [carregando, setCarregando] = useState(sessao !== null)
    const [semConexao, setSemConexao] = useState(false)
    const [atualizadoEm, setAtualizadoEm] = useState<Date | null>(null)

    // Momento (informado pelo servidor) da última troca de dados.
    const cursor = useRef<string | null>(null)

    const encerrarSessao = useCallback(() => {
        localStorage.removeItem(CHAVE_SESSAO)
        cursor.current = null
        setSessao(null)
        setTransacoes([])
        setTarefas([])
        setAtualizadoEm(null)
    }, [])

    /**
     * Envia alterações ao servidor e recebe o que mudou desde a última troca
     * (inclusive o que foi feito no aplicativo do celular com a mesma conta).
     */
    const trocarDados = useCallback(async (token: string, enviar: { transacoes?: Transacao[]; tarefas?: Tarefa[] }) => {
        try {
            const resposta = await api.sincronizar(token, {
                ultimaSincronizacao: cursor.current,
                transacoes: enviar.transacoes ?? [],
                tarefas: enviar.tarefas ?? [],
            })
            cursor.current = resposta.sincronizadoEm
            setTransacoes((l) => mesclar(l, [...(enviar.transacoes ?? []), ...resposta.transacoes]))
            setTarefas((l) => mesclar(l, [...(enviar.tarefas ?? []), ...resposta.tarefas]))
            setSemConexao(false)
            setAtualizadoEm(new Date())
        } catch (e) {
            if (e instanceof ErroApi && e.status === 401) encerrarSessao()
            else setSemConexao(true)
            throw e
        }
    }, [encerrarSessao])

    const atualizar = useCallback(async () => {
        if (sessao) await trocarDados(sessao.token, {}).catch(() => {})
    }, [sessao, trocarDados])

    // Com sessão aberta: carrega os dados e busca novidades periodicamente e ao voltar para a aba.
    useEffect(() => {
        if (!sessao) return
        let ativo = true
        trocarDados(sessao.token, {}).catch(() => {}).finally(() => ativo && setCarregando(false))
        const intervalo = setInterval(atualizar, INTERVALO_ATUALIZACAO_MS)
        const aoVoltar = () => document.visibilityState === "visible" && atualizar()
        document.addEventListener("visibilitychange", aoVoltar)
        return () => {
            ativo = false
            clearInterval(intervalo)
            document.removeEventListener("visibilitychange", aoVoltar)
        }
    }, [sessao, trocarDados, atualizar])

    const valor = useMemo<Estado>(() => {
        const abrirSessao = (nova: Sessao) => {
            localStorage.setItem(CHAVE_SESSAO, JSON.stringify(nova))
            cursor.current = null
            setCarregando(true)
            setSessao(nova)
        }
        const agora = () => new Date().toISOString()
        const token = () => {
            if (!sessao) throw new ErroApi(401, "Sua sessão terminou. Entre novamente.")
            return sessao.token
        }

        return {
            sessao,
            entrar: async (email, senha) => abrirSessao(await api.login(email, senha)),
            cadastrar: async (nome, email, senha) => abrirSessao(await api.cadastrar(nome, email, senha)),
            sair: async () => {
                if (sessao) await api.logout(sessao.token).catch(() => {})
                encerrarSessao()
            },

            carregando,
            semConexao,
            atualizadoEm,
            atualizar,

            transacoes,
            tarefas,
            salvarTransacao: ({ id, ...dados }) =>
                trocarDados(token(), { transacoes: [{ ...dados, id: id ?? novoId(), atualizadoEm: agora(), excluidoEm: null }] }),
            removerTransacao: async (id) => {
                const atual = transacoes.find((t) => t.id === id)
                if (atual) await trocarDados(token(), { transacoes: [{ ...atual, atualizadoEm: agora(), excluidoEm: agora() }] })
            },
            salvarTarefa: ({ id, ...dados }) => {
                const concluida = tarefas.find((t) => t.id === id)?.concluida ?? false
                return trocarDados(token(), { tarefas: [{ ...dados, id: id ?? novoId(), concluida, atualizadoEm: agora(), excluidoEm: null }] })
            },
            alternarTarefa: async (id) => {
                const atual = tarefas.find((t) => t.id === id)
                if (atual) await trocarDados(token(), { tarefas: [{ ...atual, concluida: !atual.concluida, atualizadoEm: agora() }] })
            },
            removerTarefa: async (id) => {
                const atual = tarefas.find((t) => t.id === id)
                if (atual) await trocarDados(token(), { tarefas: [{ ...atual, atualizadoEm: agora(), excluidoEm: agora() }] })
            },
        }
    }, [sessao, carregando, semConexao, atualizadoEm, transacoes, tarefas, atualizar, trocarDados, encerrarSessao])

    return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useEstado() {
    const ctx = useContext(Contexto)
    if (!ctx) throw new Error("useEstado deve ser usado dentro de <ProvedorDeEstado>")
    return ctx
}
