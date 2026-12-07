import { hojeISO, somarDias } from "./formato"
import { Tarefa, Transacao } from "./types"

export const somar = (lista: Transacao[]) => lista.reduce((s, t) => s + t.valor, 0)

/** Indicadores de uma lista de receitas OU de despesas. */
export function indicadores(lista: Transacao[]) {
    const mesAtual = hojeISO().slice(0, 7)
    const meses = new Set(lista.map((t) => t.data.slice(0, 7)))
    return {
        totalDoMes: somar(lista.filter((t) => t.data.startsWith(mesAtual))),
        /** Total geral dividido pela quantidade de meses com lançamentos. */
        mediaMensal: meses.size ? somar(lista) / meses.size : 0,
        maior: lista.reduce((m, t) => Math.max(m, t.valor), 0),
    }
}

/** Receitas e despesas de cada um dos últimos meses, do mais antigo ao atual. */
export function serieMensal(transacoes: Transacao[], quantidade = 6) {
    const meses: string[] = []
    let cursor = hojeISO().slice(0, 7) + "-01"
    for (let i = 0; i < quantidade; i++) {
        meses.unshift(cursor.slice(0, 7))
        cursor = somarDias(cursor, -1).slice(0, 7) + "-01"
    }
    return meses.map((mes) => {
        const doMes = transacoes.filter((t) => t.data.startsWith(mes))
        return {
            mes,
            receitas: somar(doMes.filter((t) => t.tipo === "RECEITA")),
            despesas: somar(doMes.filter((t) => t.tipo === "DESPESA")),
        }
    })
}

/** Total de despesas do mês atual por categoria, da maior para a menor. */
export function despesasPorCategoria(transacoes: Transacao[]) {
    const mesAtual = hojeISO().slice(0, 7)
    const totais = new Map<string, number>()
    for (const t of transacoes) {
        if (t.tipo === "DESPESA" && t.data.startsWith(mesAtual)) {
            totais.set(t.categoria, (totais.get(t.categoria) ?? 0) + t.valor)
        }
    }
    return [...totais].map(([categoria, valor]) => ({ categoria, valor })).sort((a, b) => b.valor - a.valor)
}

export type MensagemDoBanner = { titulo: string; texto: string }

/** Totais de um mês ("AAAA-MM"); null se não houver lançamentos nele. */
function totaisDoMes(transacoes: Transacao[], mes: string) {
    const doMes = transacoes.filter((t) => t.data.startsWith(mes))
    if (doMes.length === 0) return null
    const despesasDoMes = doMes.filter((t) => t.tipo === "DESPESA")
    const receitas = somar(doMes.filter((t) => t.tipo === "RECEITA"))
    const despesas = somar(despesasDoMes)
    return { receitas, despesas, economia: receitas - despesas, despesasDoMes }
}

/** Variação percentual de "antes" para "agora", sem sinal (ex.: 100 -> 150 = 50). */
const variacao = (agora: number, antes: number) => Math.round((Math.abs(agora - antes) / antes) * 100)

/**
 * Mensagens do banner do dashboard, todas calculadas com os lançamentos reais.
 * A primeira descreve a situação do mês; as seguintes só entram quando há
 * dados para sustentá-las (por exemplo, a comparação com o mês passado só
 * aparece se o mês passado tiver lançamentos).
 */
export function mensagensDoBanner(transacoes: Transacao[], formatar: (valor: number) => string): MensagemDoBanner[] {
    const mesAtual = hojeISO().slice(0, 7)
    const mesPassado = somarDias(mesAtual + "-01", -1).slice(0, 7)
    const atual = totaisDoMes(transacoes, mesAtual)
    const anterior = totaisDoMes(transacoes, mesPassado)

    if (!atual) {
        return [{
            titulo: transacoes.length ? "Novo mês, novo começo!" : "Comece agora!",
            texto: "Registre suas receitas e despesas para acompanhar o seu mês.",
        }]
    }

    const { receitas, despesas, economia } = atual
    const mensagens: MensagemDoBanner[] = []

    // 1. Situação do mês: ganhou mais, gastou mais ou empatou.
    if (receitas === 0) {
        mensagens.push({
            titulo: "Atenção aos gastos!",
            texto: `Você já gastou ${formatar(despesas)} este mês e ainda não registrou nenhuma receita.`,
        })
    } else if (despesas === 0) {
        mensagens.push({
            titulo: "Fique no controle!",
            texto: `Você recebeu ${formatar(receitas)} este mês e ainda não registrou nenhuma despesa.`,
        })
    } else if (economia < 0) {
        mensagens.push({
            titulo: "Atenção aos gastos!",
            texto: `Você gastou ${formatar(-economia)} a mais do que ganhou este mês.`,
        })
    } else if (economia === 0) {
        mensagens.push({
            titulo: "Fique no controle!",
            texto: `Você gastou exatamente o que ganhou este mês: ${formatar(receitas)}.`,
        })
    } else {
        mensagens.push({
            titulo: "Fique no controle!",
            texto: `Você economizou ${formatar(economia)} este mês, ${Math.round((economia / receitas) * 100)}% do que ganhou.`,
        })
    }

    // 2. Comparação com o mês passado (só se ele tiver lançamentos).
    if (anterior) {
        if (economia > 0 && anterior.economia > 0 && economia !== anterior.economia) {
            const mais = economia > anterior.economia
            mensagens.push({
                titulo: mais ? "Você está evoluindo!" : "Dá para melhorar!",
                texto: `Você economizou ${variacao(economia, anterior.economia)}% a ${mais ? "mais" : "menos"} que no mês passado (${formatar(economia)} contra ${formatar(anterior.economia)}).`,
            })
        } else if (economia > 0 && anterior.economia <= 0) {
            mensagens.push({
                titulo: "Você está evoluindo!",
                texto: `No mês passado você não conseguiu economizar; neste mês já sobraram ${formatar(economia)}.`,
            })
        } else if (economia < 0 && anterior.economia > 0) {
            mensagens.push({
                titulo: "Atenção aos gastos!",
                texto: `No mês passado sobraram ${formatar(anterior.economia)}; neste mês estão faltando ${formatar(-economia)}.`,
            })
        }
        if (despesas > 0 && anterior.despesas > 0 && despesas !== anterior.despesas) {
            const subiu = despesas > anterior.despesas
            mensagens.push({
                titulo: subiu ? "Atenção aos gastos!" : "Bom trabalho!",
                texto: `Suas despesas ${subiu ? "aumentaram" : "diminuíram"} ${variacao(despesas, anterior.despesas)}% em relação ao mês passado (${formatar(despesas)} contra ${formatar(anterior.despesas)}).`,
            })
        }
    }

    // 3. Categoria em que mais se gastou no mês.
    const porCategoria = new Map<string, number>()
    for (const t of atual.despesasDoMes) porCategoria.set(t.categoria, (porCategoria.get(t.categoria) ?? 0) + t.valor)
    if (porCategoria.size > 1) {
        const [categoria, valor] = [...porCategoria].sort((a, b) => b[1] - a[1])[0]
        mensagens.push({
            titulo: "Para onde vai o dinheiro?",
            texto: `Seu maior gasto do mês é com ${categoria}: ${formatar(valor)}, ${Math.round((valor / despesas) * 100)}% das despesas.`,
        })
    }

    return mensagens
}

export const GRUPOS_DE_TAREFA = ["Atrasadas", "Hoje", "Amanhã", "Próximas", "Concluídas"] as const
export type GrupoDeTarefa = (typeof GRUPOS_DE_TAREFA)[number]

/** Em qual grupo a tarefa aparece, calculado a partir do prazo. */
export function grupoDaTarefa(t: Tarefa, hoje = hojeISO()): GrupoDeTarefa {
    if (t.concluida) return "Concluídas"
    if (t.dataPrazo < hoje) return "Atrasadas"
    if (t.dataPrazo === hoje) return "Hoje"
    if (t.dataPrazo === somarDias(hoje, 1)) return "Amanhã"
    return "Próximas"
}
