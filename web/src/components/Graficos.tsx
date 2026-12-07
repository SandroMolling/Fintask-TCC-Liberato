import { useState } from "react"
import { brl, mesCurto, nomeDoMes } from "../lib/formato"

type PontoMensal = { mes: string; receitas: number; despesas: number }

/** Marcas do eixo em números redondos, no máximo cinco acima do zero (ex.: 4.321 -> 0, 1.000 ... 5.000). */
function marcasDoEixo(maximo: number): number[] {
    if (maximo <= 0) return [0, 50, 100]
    const base = 10 ** Math.floor(Math.log10(maximo))
    const passo = [1, 2, 2.5, 5, 10].map((m) => (m * base) / 10).concat([1, 2, 2.5, 5, 10].map((m) => m * base)).find((p) => maximo / p <= 5)!
    const quantidade = Math.ceil(maximo / passo)
    return Array.from({ length: quantidade + 1 }, (_, i) => i * passo)
}

const compacto = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 })

/** Coluna com o topo arredondado e a base reta. */
function coluna(x: number, yBase: number, largura: number, altura: number): string {
    const r = Math.min(4, altura, largura / 2)
    const topo = yBase - altura
    return `M${x},${yBase} V${topo + r} Q${x},${topo} ${x + r},${topo} H${x + largura - r} Q${x + largura},${topo} ${x + largura},${topo + r} V${yBase} Z`
}

/** Gráfico de colunas: receitas e despesas de cada mês, lado a lado. */
export function GraficoMensal({ dados }: { dados: PontoMensal[] }) {
    const [ativo, setAtivo] = useState<number | null>(null)

    const W = 640, H = 250
    const margem = { topo: 12, direita: 8, base: 28, esquerda: 44 }
    const larguraUtil = W - margem.esquerda - margem.direita
    const alturaUtil = H - margem.topo - margem.base
    const yBase = margem.topo + alturaUtil

    const marcas = marcasDoEixo(Math.max(...dados.flatMap((d) => [d.receitas, d.despesas])))
    const topo = marcas[marcas.length - 1]
    const y = (v: number) => yBase - (v / topo) * alturaUtil
    const faixa = larguraUtil / dados.length
    const larguraBarra = Math.min(22, (faixa - 18) / 2)

    const pontoAtivo = ativo === null ? null : dados[ativo]

    return (
        <div className="grafico" onMouseLeave={() => setAtivo(null)}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Receitas e despesas dos últimos meses">
                {marcas.map((m) => (
                    <g key={m}>
                        <line className="grade" x1={margem.esquerda} x2={W - margem.direita} y1={y(m)} y2={y(m)} />
                        <text x={margem.esquerda - 8} y={y(m) + 4} textAnchor="end">{compacto.format(m)}</text>
                    </g>
                ))}
                {dados.map((d, i) => {
                    const centro = margem.esquerda + faixa * i + faixa / 2
                    return (
                        <g key={d.mes}>
                            <rect
                                className={ativo === i ? "faixa ativa" : "faixa"}
                                x={margem.esquerda + faixa * i}
                                y={margem.topo}
                                width={faixa}
                                height={alturaUtil}
                                onMouseEnter={() => setAtivo(i)}
                            />
                            {/* 2px de espaço entre as duas colunas do mesmo mês */}
                            {d.receitas > 0 ? (
                                <path d={coluna(centro - larguraBarra - 1, yBase, larguraBarra, yBase - y(d.receitas))} fill="var(--serie-receitas)" pointerEvents="none" />
                            ) : null}
                            {d.despesas > 0 ? (
                                <path d={coluna(centro + 1, yBase, larguraBarra, yBase - y(d.despesas))} fill="var(--serie-despesas)" pointerEvents="none" />
                            ) : null}
                            <text x={centro} y={H - 8} textAnchor="middle">{mesCurto(d.mes)}</text>
                        </g>
                    )
                })}
            </svg>
            {pontoAtivo && ativo !== null ? (
                <div
                    className="dica"
                    style={{
                        left: `${((margem.esquerda + faixa * ativo + faixa / 2) / W) * 100}%`,
                        top: `${(y(Math.max(pontoAtivo.receitas, pontoAtivo.despesas)) / H) * 100 - 3}%`,
                    }}
                >
                    <strong>{nomeDoMes(pontoAtivo.mes)}</strong>
                    <div>
                        <span><i style={{ background: "var(--serie-receitas)" }} />Receitas</span>
                        <span className="numero">{brl(pontoAtivo.receitas)}</span>
                    </div>
                    <div>
                        <span><i style={{ background: "var(--serie-despesas)" }} />Despesas</span>
                        <span className="numero">{brl(pontoAtivo.despesas)}</span>
                    </div>
                </div>
            ) : null}
        </div>
    )
}

export function LegendaMensal() {
    return (
        <div className="legenda">
            <span><i style={{ background: "var(--serie-receitas)" }} />Receitas</span>
            <span><i style={{ background: "var(--serie-despesas)" }} />Despesas</span>
        </div>
    )
}

/** Barras horizontais: quanto foi gasto em cada categoria no mês. */
export function BarrasPorCategoria({ dados }: { dados: { categoria: string; valor: number }[] }) {
    const maior = Math.max(...dados.map((d) => d.valor))
    return (
        <div className="barras-categoria">
            {dados.map((d) => (
                <div className="barra-linha" key={d.categoria}>
                    <div>
                        <span>{d.categoria}</span>
                        <span className="numero">{brl(d.valor)}</span>
                    </div>
                    <div className="barra-trilho">
                        <div className="barra-preenchida" style={{ width: `${(d.valor / maior) * 100}%` }} />
                    </div>
                </div>
            ))}
        </div>
    )
}
