import { API_URL } from "@/config"
import { Tarefa, Transacao } from "@/data/types"

/** Erro de uma chamada à API. status 0 significa que não houve conexão. */
export class ErroApi extends Error {
    constructor(public status: number, mensagem: string) {
        super(mensagem)
    }
}

export type Sessao = { token: string; id: string; nome: string; email: string }

export type DadosSincronizacao = {
    ultimaSincronizacao: string | null
    transacoes: Transacao[]
    tarefas: Tarefa[]
}

export type RespostaSincronizacao = {
    sincronizadoEm: string
    transacoes: Transacao[]
    tarefas: Tarefa[]
}

// Cadastro e login esperam mais: o servidor gratuito pode levar cerca de um minuto para iniciar.
const ESPERA_NORMAL = 8000
const ESPERA_LONGA = 90000

async function post<T>(caminho: string, corpo: unknown, token?: string, espera = ESPERA_NORMAL): Promise<T> {
    // Desiste depois do tempo de espera, para o app não ficar parado sem internet.
    const controle = new AbortController()
    const limite = setTimeout(() => controle.abort(), espera)
    let resposta: Response
    try {
        resposta = await fetch(API_URL + caminho, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify(corpo ?? {}),
            signal: controle.signal,
        })
    } catch {
        throw new ErroApi(0, "Sem conexão com o servidor. Verifique sua internet e tente novamente.")
    } finally {
        clearTimeout(limite)
    }
    const texto = await resposta.text()
    const json = texto ? JSON.parse(texto) : null
    if (!resposta.ok) {
        throw new ErroApi(resposta.status, json?.mensagem ?? "Não foi possível concluir a operação.")
    }
    return json as T
}

export const api = {
    cadastrar: (nome: string, email: string, senha: string) =>
        post<Sessao>("/api/auth/cadastro", { nome, email, senha }, undefined, ESPERA_LONGA),
    login: (email: string, senha: string) =>
        post<Sessao>("/api/auth/login", { email, senha }, undefined, ESPERA_LONGA),
    logout: (token: string) =>
        post<null>("/api/auth/logout", null, token),
    sincronizar: (token: string, dados: DadosSincronizacao) =>
        post<RespostaSincronizacao>("/api/sincronizacao", dados, token),
}

// O servidor gratuito é suspenso quando fica sem uso e leva cerca de um minuto
// para voltar. Esta chamada o acorda assim que o sistema é aberto, enquanto o
// usuário ainda está na tela de login.
fetch(API_URL + "/api/status").then((r) => r.text()).catch(() => {})
