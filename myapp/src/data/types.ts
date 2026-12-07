import { Ionicons } from "@expo/vector-icons"
import { TagColor } from "@/theme"

export type IconName = keyof typeof Ionicons.glyphMap

export type TipoTransacao = "RECEITA" | "DESPESA"

/** Uma receita ou despesa. Os nomes dos campos são os mesmos usados pela API. */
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
    /** Preenchido quando o registro foi excluído. */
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

export const prioridadeInfo: Record<Prioridade, { rotulo: string; cor: TagColor }> = {
    ALTA: { rotulo: "Alta", cor: "red" },
    MEDIA: { rotulo: "Média", cor: "yellow" },
    BAIXA: { rotulo: "Baixa", cor: "blue" },
}

export const categoriasReceita = ["Salário", "Freelance", "Investimentos", "Vendas", "Outros"]
export const categoriasDespesa = ["Alimentação", "Transporte", "Moradia", "Saúde", "Lazer", "Outros"]
export const categoriasTarefa = ["Pessoal", "Trabalho", "Estudos", "Financeiro"]

const visuais: Record<string, { icon: IconName; cor: TagColor }> = {
    Salário: { icon: "briefcase-outline", cor: "green" },
    Freelance: { icon: "laptop-outline", cor: "blue" },
    Investimentos: { icon: "trending-up-outline", cor: "orange" },
    Vendas: { icon: "gift-outline", cor: "purple" },
    Alimentação: { icon: "cart-outline", cor: "red" },
    Transporte: { icon: "bus-outline", cor: "orange" },
    Moradia: { icon: "home-outline", cor: "purple" },
    Saúde: { icon: "medkit-outline", cor: "green" },
    Lazer: { icon: "game-controller-outline", cor: "yellow" },
}

/** Ícone e cor usados para exibir uma categoria. */
export function visualDaCategoria(categoria: string): { icon: IconName; cor: TagColor } {
    return visuais[categoria] ?? { icon: "pricetag-outline", cor: "blue" }
}
