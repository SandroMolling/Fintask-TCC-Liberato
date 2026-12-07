import { ArrowDownCircle, ArrowRight, ArrowUpCircle, ListChecks, PieChart, Receipt, Wallet } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import mascote from "../assets/mascote.png"
import { BarrasPorCategoria, GraficoMensal, LegendaMensal } from "../components/Graficos"
import { Indicador, Vazio } from "../components/ui"
import { useEstado } from "../estado"
import { despesasPorCategoria, grupoDaTarefa, indicadores, mensagensDoBanner, serieMensal, somar } from "../lib/calculos"
import { brl, formatarData, hojeISO, nomeDoMes } from "../lib/formato"
import { etiquetaDaCategoria, rotuloPrioridade } from "../lib/types"

// Quantas vezes a visão geral foi aberta; faz a mensagem do banner mudar a cada visita.
let visitas = 0

export default function VisaoGeral() {
    const { sessao, transacoes, tarefas } = useEstado()

    const resumo = useMemo(() => {
        const receitas = transacoes.filter((t) => t.tipo === "RECEITA")
        const despesas = transacoes.filter((t) => t.tipo === "DESPESA")
        return {
            saldo: somar(receitas) - somar(despesas),
            receitasDoMes: indicadores(receitas).totalDoMes,
            despesasDoMes: indicadores(despesas).totalDoMes,
        }
    }, [transacoes])

    const mensal = useMemo(() => serieMensal(transacoes), [transacoes])
    const categorias = useMemo(() => despesasPorCategoria(transacoes), [transacoes])
    const ultimas = useMemo(
        () => [...transacoes].sort((a, b) => b.data.localeCompare(a.data) || b.atualizadoEm.localeCompare(a.atualizadoEm)).slice(0, 6),
        [transacoes]
    )
    const pendentes = useMemo(
        () => tarefas.filter((t) => !t.concluida).sort((a, b) => a.dataPrazo.localeCompare(b.dataPrazo)),
        [tarefas]
    )
    const atrasadas = pendentes.filter((t) => grupoDaTarefa(t) === "Atrasadas").length
    const hoje = hojeISO()

    // Banner: mensagens calculadas com os lançamentos. A mensagem troca quando
    // o usuário volta para esta página ou depois de 5 minutos nela.
    const mensagens = useMemo(() => mensagensDoBanner(transacoes, brl), [transacoes])
    const [trocas, setTrocas] = useState(() => visitas++)
    useEffect(() => {
        const intervalo = setInterval(() => setTrocas((n) => n + 1), 5 * 60 * 1000)
        return () => clearInterval(intervalo)
    }, [])
    const mensagem = mensagens[trocas % mensagens.length]

    return (
        <>
            <div className="pagina-topo">
                <div>
                    <h1>Olá, {sessao?.nome.split(" ")[0]}</h1>
                    <p>Resumo de {nomeDoMes(hoje).toLowerCase()}.</p>
                </div>
            </div>

            <div className="indicadores">
                <Indicador rotulo="Saldo atual" valor={brl(resumo.saldo)} nota="Todas as receitas menos todas as despesas" cor="azul" icone={<Wallet size={17} />} />
                <Indicador rotulo="Receitas do mês" valor={brl(resumo.receitasDoMes)} cor="verde" icone={<ArrowUpCircle size={17} />} />
                <Indicador rotulo="Despesas do mês" valor={brl(resumo.despesasDoMes)} cor="vermelho" icone={<ArrowDownCircle size={17} />} />
                <Indicador
                    rotulo="Tarefas pendentes"
                    valor={String(pendentes.length)}
                    nota={atrasadas ? `${atrasadas} atrasada${atrasadas > 1 ? "s" : ""}` : "Nenhuma atrasada"}
                    alerta={atrasadas > 0}
                    cor="laranja"
                    icone={<ListChecks size={17} />}
                />
            </div>

            <Link to={transacoes.length ? "/painel/despesas" : "/painel/receitas"} className="banner">
                <img src={mascote} alt="" />
                <div className="banner-texto">
                    <strong>{mensagem.titulo}</strong>
                    <span>{mensagem.texto}</span>
                </div>
                <span className="banner-seta"><ArrowRight size={20} /></span>
            </Link>

            <div className="grade-dupla">
                <section className="cartao">
                    <div className="cartao-topo">
                        <h2>Receitas e despesas por mês</h2>
                        <LegendaMensal />
                    </div>
                    <div className="cartao-corpo">
                        {transacoes.length ? (
                            <GraficoMensal dados={mensal} />
                        ) : (
                            <Vazio icone={<Receipt size={20} />} titulo="Nenhum lançamento ainda" texto="Cadastre receitas e despesas para ver a evolução mês a mês." />
                        )}
                    </div>
                </section>

                <section className="cartao">
                    <div className="cartao-topo">
                        <h2>Despesas do mês por categoria</h2>
                    </div>
                    <div className="cartao-corpo">
                        {categorias.length ? (
                            <BarrasPorCategoria dados={categorias} />
                        ) : (
                            <Vazio icone={<PieChart size={20} />} titulo="Sem despesas neste mês" />
                        )}
                    </div>
                </section>
            </div>

            <div className="grade-dupla">
                <section className="cartao">
                    <div className="cartao-topo">
                        <h2>Últimas transações</h2>
                    </div>
                    {ultimas.length ? (
                        <div className="tabela-rolagem" style={{ marginTop: 12 }}>
                            <table className="tabela">
                                <thead>
                                    <tr>
                                        <th>Descrição</th>
                                        <th>Categoria</th>
                                        <th>Data</th>
                                        <th className="direita">Valor</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {ultimas.map((t) => (
                                        <tr key={t.id}>
                                            <td className="titulo-celula">{t.titulo}</td>
                                            <td><span className={etiquetaDaCategoria(t.categoria)}>{t.categoria}</span></td>
                                            <td className="numero">{formatarData(t.data)}</td>
                                            <td className={`direita numero ${t.tipo === "RECEITA" ? "valor-receita" : "valor-despesa"}`}>
                                                {t.tipo === "RECEITA" ? "+ " : "− "}
                                                {brl(t.valor)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <Vazio icone={<Receipt size={20} />} titulo="Nenhuma transação ainda">
                            <Link to="/painel/receitas" className="botao botao-secundario">Cadastrar a primeira</Link>
                        </Vazio>
                    )}
                </section>

                <section className="cartao">
                    <div className="cartao-topo">
                        <h2>Próximas tarefas</h2>
                        <Link to="/painel/tarefas">Ver todas</Link>
                    </div>
                    <div className="cartao-corpo">
                        {pendentes.length ? (
                            <ul className="lista-simples">
                                {pendentes.slice(0, 5).map((t) => (
                                    <li key={t.id}>
                                        <div className="principal">
                                            {t.titulo}
                                            <small style={t.dataPrazo < hoje ? { color: "var(--vermelho)" } : undefined}>
                                                {t.dataPrazo < hoje ? "Atrasada · " : ""}
                                                {formatarData(t.dataPrazo)}
                                            </small>
                                        </div>
                                        <span className={`etiqueta ${t.prioridade.toLowerCase()}`}>{rotuloPrioridade[t.prioridade]}</span>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <Vazio icone={<ListChecks size={20} />} titulo="Nenhuma tarefa pendente" />
                        )}
                    </div>
                </section>
            </div>
        </>
    )
}
