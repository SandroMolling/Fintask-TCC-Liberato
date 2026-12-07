import { randomUUID } from "expo-crypto"
import { useSQLiteContext } from "expo-sqlite"
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { AppState } from "react-native"
import { api, ErroApi, Sessao } from "@/data/api"
import {
    contarPendentes, gravarMeta, gravarTarefa, gravarTransacao, lerMeta, limparDados, listarTarefas, listarTransacoes,
} from "@/data/db"
import { sincronizarComServidor } from "@/data/sync"
import { Tarefa, Transacao } from "@/data/types"

export type User = { name: string; email: string }

/** Situação da sincronização com o servidor. */
export type StatusSync = "ok" | "sincronizando" | "offline"

/** Campos preenchidos nos formulários; com id é edição, sem id é cadastro. */
export type DadosTransacao = Pick<Transacao, "tipo" | "titulo" | "categoria" | "valor" | "data"> & { id?: string }
export type DadosTarefa = Pick<Tarefa, "titulo" | "categoria" | "prioridade" | "dataPrazo"> & { id?: string }

type EstadoDoApp = {
    user: User | null
    /** Entram em contato com o servidor; lançam ErroApi com a mensagem em caso de falha. */
    signIn: (email: string, password: string) => Promise<void>
    signUp: (name: string, email: string, password: string) => Promise<void>
    signOut: () => Promise<void>

    transacoes: Transacao[]
    tarefas: Tarefa[]

    salvarTransacao: (dados: DadosTransacao) => Promise<void>
    removerTransacao: (id: string) => Promise<void>
    salvarTarefa: (dados: DadosTarefa) => Promise<void>
    alternarTarefa: (id: string) => Promise<void>
    removerTarefa: (id: string) => Promise<void>

    statusSync: StatusSync
    /** Quantidade de registros locais ainda não enviados ao servidor. */
    pendentes: number
    sincronizar: () => Promise<void>
}

const AppContext = createContext<EstadoDoApp | null>(null)

const INTERVALO_SYNC_MS = 30_000

export function AppProvider({ children }: { children: ReactNode }) {
    const db = useSQLiteContext()
    const [carregando, setCarregando] = useState(true)
    const [user, setUser] = useState<User | null>(null)
    const [transacoes, setTransacoes] = useState<Transacao[]>([])
    const [tarefas, setTarefas] = useState<Tarefa[]>([])
    const [pendentes, setPendentes] = useState(0)
    const [statusSync, setStatusSync] = useState<StatusSync>("ok")

    const token = useRef<string | null>(null)
    const sincronizando = useRef(false)
    const repetirSync = useRef(false)

    /** Relê o banco local e atualiza as telas. */
    const recarregar = useCallback(async () => {
        setTransacoes(await listarTransacoes(db))
        setTarefas(await listarTarefas(db))
        setPendentes(await contarPendentes(db))
    }, [db])

    const sincronizar = useCallback(async () => {
        if (!token.current) return
        // Se já há uma sincronização em andamento, pede outra logo em seguida.
        if (sincronizando.current) {
            repetirSync.current = true
            return
        }
        sincronizando.current = true
        setStatusSync("sincronizando")
        try {
            do {
                repetirSync.current = false
                await sincronizarComServidor(db, token.current)
            } while (repetirSync.current && token.current)
            setStatusSync("ok")
        } catch (e) {
            if (e instanceof ErroApi && e.status === 401) {
                // Sessão encerrada no servidor: volta para o login. Os dados locais
                // ficam guardados e são enviados quando o mesmo usuário entrar de novo.
                token.current = null
                await gravarMeta(db, "sessao", null)
                setUser(null)
            }
            setStatusSync("offline")
        } finally {
            sincronizando.current = false
            await recarregar()
        }
    }, [db, recarregar])

    const abrirSessao = useCallback(async (sessao: Sessao) => {
        // Se o aparelho tinha dados de outro usuário, apaga antes de continuar.
        if ((await lerMeta(db, "dono")) !== sessao.id) await limparDados(db)
        await gravarMeta(db, "dono", sessao.id)
        await gravarMeta(db, "sessao", JSON.stringify(sessao))
        token.current = sessao.token
        setUser({ name: sessao.nome, email: sessao.email })
        await sincronizar()
    }, [db, sincronizar])

    // Ao abrir o app: restaura a sessão salva e mostra os dados locais na hora.
    useEffect(() => {
        (async () => {
            const salva = await lerMeta(db, "sessao")
            if (salva) {
                const sessao: Sessao = JSON.parse(salva)
                token.current = sessao.token
                setUser({ name: sessao.nome, email: sessao.email })
                await recarregar()
            }
            setCarregando(false)
            sincronizar()
        })()
    }, [db, recarregar, sincronizar])

    // Enquanto logado: tenta sincronizar periodicamente e ao voltar para o app.
    useEffect(() => {
        if (!user) return
        const intervalo = setInterval(sincronizar, INTERVALO_SYNC_MS)
        const aoVoltar = AppState.addEventListener("change", (estado) => {
            if (estado === "active") sincronizar()
        })
        return () => {
            clearInterval(intervalo)
            aoVoltar.remove()
        }
    }, [user, sincronizar])

    const value = useMemo<EstadoDoApp>(() => {
        /** Depois de qualquer alteração local: atualiza as telas e tenta enviar. */
        async function aposAlterar() {
            await recarregar()
            sincronizar()
        }
        const agora = () => new Date().toISOString()

        return {
            user,
            signIn: async (email, password) => abrirSessao(await api.login(email, password)),
            signUp: async (name, email, password) => abrirSessao(await api.cadastrar(name, email, password)),
            signOut: async () => {
                if (token.current) await api.logout(token.current).catch(() => {})
                token.current = null
                await limparDados(db)
                setUser(null)
                await recarregar()
            },

            transacoes,
            tarefas,

            salvarTransacao: async ({ id, ...dados }) => {
                await gravarTransacao(db, { ...dados, id: id ?? randomUUID(), atualizadoEm: agora(), excluidoEm: null }, "local")
                await aposAlterar()
            },
            removerTransacao: async (id) => {
                const atual = transacoes.find((t) => t.id === id)
                if (!atual) return
                await gravarTransacao(db, { ...atual, atualizadoEm: agora(), excluidoEm: agora() }, "local")
                await aposAlterar()
            },
            salvarTarefa: async ({ id, ...dados }) => {
                const concluida = tarefas.find((t) => t.id === id)?.concluida ?? false
                await gravarTarefa(db, { ...dados, id: id ?? randomUUID(), concluida, atualizadoEm: agora(), excluidoEm: null }, "local")
                await aposAlterar()
            },
            alternarTarefa: async (id) => {
                const atual = tarefas.find((t) => t.id === id)
                if (!atual) return
                await gravarTarefa(db, { ...atual, concluida: !atual.concluida, atualizadoEm: agora() }, "local")
                await aposAlterar()
            },
            removerTarefa: async (id) => {
                const atual = tarefas.find((t) => t.id === id)
                if (!atual) return
                await gravarTarefa(db, { ...atual, atualizadoEm: agora(), excluidoEm: agora() }, "local")
                await aposAlterar()
            },

            statusSync,
            pendentes,
            sincronizar,
        }
    }, [db, user, transacoes, tarefas, statusSync, pendentes, abrirSessao, recarregar, sincronizar])

    if (carregando) return null
    return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
    const ctx = useContext(AppContext)
    if (!ctx) throw new Error("useApp deve ser usado dentro de <AppProvider>")
    return ctx
}
