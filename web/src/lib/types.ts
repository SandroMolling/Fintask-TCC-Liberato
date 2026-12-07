// Mesmos formatos de dados usados pela API e pelo aplicativo móvel.

export type TipoTransacao = "RECEITA" | "DESPESA"

export type Transacao = {
    id: string
    tipo: TipoTransacao
    titulo: string
    categoria: string
    valor: number
    /** Data no formato AAAA-MM-DD. */
    data: string
    /** Momento da última alteração (ISO 8601), usado na sincronização. */
    atualizadoEm: string
    excluidoEm: string | null
}

export type Prioridade = "ALTA" | "MEDIA" | "BAIXA"

export type Tarefa = {
    id: string
    titulo: string
    categoria: string
    prioridade: Prioridade
    /** Prazo no formato AAAA-MM-DD. */
    dataPrazo: string
    concluida: boolean
    atualizadoEm: string
    excluidoEm: string | null
}

export const prioridades: Prioridade[] = ["ALTA", "MEDIA", "BAIXA"]
export const rotuloPrioridade: Record<Prioridade, string> = { ALTA: "Alta", MEDIA: "Média", BAIXA: "Baixa" }

export const categoriasReceita = ["Salário", "Freelance", "Investimentos", "Vendas", "Outros"]
export const categoriasDespesa = ["Alimentação", "Transporte", "Moradia", "Saúde", "Lazer", "Outros"]
export const categoriasTarefa = ["Pessoal", "Trabalho", "Estudos", "Financeiro"]

const tons: Record<string, string> = {
    Salário: "verde", Freelance: "azul", Investimentos: "laranja", Vendas: "roxo",
    Alimentação: "vermelho", Transporte: "laranja", Moradia: "roxo", Saúde: "verde", Lazer: "amarelo",
    Pessoal: "azul", Trabalho: "roxo", Estudos: "laranja", Financeiro: "verde",
}

/** Classe CSS da etiqueta de uma categoria (as mesmas cores usadas no aplicativo). */
export const etiquetaDaCategoria = (categoria: string) => `etiqueta tom-${tons[categoria] ?? "azul"}`
