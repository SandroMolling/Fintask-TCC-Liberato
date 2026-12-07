import { BarChart3, Pencil, Plus, Receipt, Search, Trash2, TrendingUp, Wallet } from "lucide-react"
import { FormEvent, useMemo, useState } from "react"
import { Campo, Confirmacao, Indicador, Janela, Segmentos, Vazio } from "../components/ui"
import { useEstado } from "../estado"
import { indicadores, somar } from "../lib/calculos"
import { brl, formatarData, hojeISO, lerValor, nomeDoMes, valorParaCampo } from "../lib/formato"
import { categoriasDespesa, categoriasReceita, etiquetaDaCategoria, TipoTransacao, Transacao } from "../lib/types"

/** Página de receitas ou de despesas, conforme o tipo recebido. */
export default function Transacoes({ tipo }: { tipo: TipoTransacao }) {
    const { transacoes, removerTransacao } = useEstado()
    const [busca, setBusca] = useState("")
    const [categoria, setCategoria] = useState("")
    const [mes, setMes] = useState("")
    // undefined = formulário fechado; null = novo lançamento; objeto = edição.
    const [emEdicao, setEmEdicao] = useState<Transacao | null | undefined>(undefined)
    const [aExcluir, setAExcluir] = useState<Transacao | null>(null)

    const receita = tipo === "RECEITA"
    const plural = receita ? "Receitas" : "Despesas"
    const singular = receita ? "receita" : "despesa"
    const categorias = receita ? categoriasReceita : categoriasDespesa

    const itens = useMemo(
        () => transacoes
            .filter((t) => t.tipo === tipo)
            .sort((a, b) => b.data.localeCompare(a.data) || b.atualizadoEm.localeCompare(a.atualizadoEm)),
        [transacoes, tipo]
    )
    const { totalDoMes, mediaMensal, maior } = useMemo(() => indicadores(itens), [itens])
    const meses = useMemo(() => [...new Set(itens.map((t) => t.data.slice(0, 7)))], [itens])

    const filtrados = itens.filter((t) =>
        (!categoria || t.categoria === categoria) &&
        (!mes || t.data.startsWith(mes)) &&
        t.titulo.toLowerCase().includes(busca.trim().toLowerCase())
    )

    const cor = receita ? "verde" : "vermelho"

    return (
        <div className={`tema-${cor}`}>
            <div className="pagina-topo">
                <div>
                    <h1>{plural}</h1>
                    <p>{receita ? "Tudo o que entrou, por data." : "Tudo o que saiu, por data."}</p>
                </div>
                <button type="button" className="botao botao-destaque" onClick={() => setEmEdicao(null)}>
                    <Plus size={18} />
                    Nova {singular}
                </button>
            </div>

            <div className="indicadores">
                <Indicador rotulo="Total do mês" valor={brl(totalDoMes)} nota={nomeDoMes(hojeISO())} cor={cor} icone={<Wallet size={17} />} />
                <Indicador rotulo="Média mensal" valor={brl(mediaMensal)} nota="Considera os meses com lançamentos" cor={cor} icone={<BarChart3 size={17} />} />
                <Indicador rotulo={`Maior ${singular}`} valor={brl(maior)} cor={cor} icone={<TrendingUp size={17} />} />
            </div>

            <section className="cartao">
                {itens.length === 0 ? (
                    <Vazio
                        icone={<Receipt size={20} />}
                        titulo={`Nenhuma ${singular} cadastrada`}
                        texto={`Quando você cadastrar uma ${singular}, ela aparece aqui.`}
                    >
                        <button type="button" className="botao botao-destaque" onClick={() => setEmEdicao(null)}>
                            <Plus size={18} />
                            Nova {singular}
                        </button>
                    </Vazio>
                ) : (
                    <>
                        <div className="filtros">
                            <div className="busca">
                                <Search size={16} />
                                <input className="entrada" placeholder="Buscar pela descrição" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar pela descrição" />
                            </div>
                            <select className="entrada" value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoria">
                                <option value="">Todas as categorias</option>
                                {categorias.map((c) => <option key={c}>{c}</option>)}
                            </select>
                            <select className="entrada" value={mes} onChange={(e) => setMes(e.target.value)} aria-label="Mês">
                                <option value="">Todos os meses</option>
                                {meses.map((m) => <option key={m} value={m}>{nomeDoMes(m)}</option>)}
                            </select>
                        </div>

                        {filtrados.length === 0 ? (
                            <Vazio icone={<Search size={20} />} titulo="Nenhum resultado" texto="Nenhum lançamento corresponde aos filtros escolhidos." />
                        ) : (
                            <div className="tabela-rolagem">
                                <table className="tabela">
                                    <thead>
                                        <tr>
                                            <th>Descrição</th>
                                            <th>Categoria</th>
                                            <th>Data</th>
                                            <th className="direita">Valor</th>
                                            <th className="acoes" aria-label="Ações" />
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filtrados.map((t) => (
                                            <tr key={t.id}>
                                                <td className="titulo-celula">{t.titulo}</td>
                                                <td><span className={etiquetaDaCategoria(t.categoria)}>{t.categoria}</span></td>
                                                <td className="numero">{formatarData(t.data)}</td>
                                                <td className={`direita numero ${receita ? "valor-receita" : "valor-despesa"}`}>{brl(t.valor)}</td>
                                                <td className="acoes">
                                                    <button type="button" className="botao-icone" onClick={() => setEmEdicao(t)} aria-label={`Editar ${t.titulo}`} title="Editar">
                                                        <Pencil size={16} />
                                                    </button>
                                                    <button type="button" className="botao-icone perigo" onClick={() => setAExcluir(t)} aria-label={`Excluir ${t.titulo}`} title="Excluir">
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="tabela-rodape">
                            <span>{filtrados.length} de {itens.length} lançamento{itens.length > 1 ? "s" : ""}</span>
                            <span>Total exibido: <strong className="numero">{brl(somar(filtrados))}</strong></span>
                        </div>
                    </>
                )}
            </section>

            {emEdicao !== undefined ? (
                <FormularioDeTransacao tipo={tipo} existente={emEdicao} aoFechar={() => setEmEdicao(undefined)} />
            ) : null}

            {aExcluir ? (
                <Confirmacao
                    titulo={`Excluir ${singular}`}
                    mensagem={`Excluir "${aExcluir.titulo}", de ${brl(aExcluir.valor)}? Esta ação não pode ser desfeita.`}
                    acao="Excluir"
                    aoConfirmar={() => removerTransacao(aExcluir.id)}
                    aoFechar={() => setAExcluir(null)}
                />
            ) : null}
        </div>
    )
}

function FormularioDeTransacao({
    tipo,
    existente,
    aoFechar,
}: {
    tipo: TipoTransacao
    existente: Transacao | null
    aoFechar: () => void
}) {
    const { salvarTransacao } = useEstado()
    const receita = tipo === "RECEITA"
    const categorias = receita ? categoriasReceita : categoriasDespesa

    const [titulo, setTitulo] = useState(existente?.titulo ?? "")
    const [valor, setValor] = useState(existente ? valorParaCampo(existente.valor) : "")
    const [categoria, setCategoria] = useState(existente?.categoria ?? categorias[0])
    const [data, setData] = useState(existente?.data ?? hojeISO())
    const [erro, setErro] = useState("")
    const [salvando, setSalvando] = useState(false)

    async function salvar(e: FormEvent) {
        e.preventDefault()
        const valorLido = lerValor(valor)
        if (!titulo.trim()) return setErro("Informe a descrição.")
        if (valorLido === null) return setErro("Informe um valor maior que zero, como 150,00.")
        if (!data) return setErro("Informe a data.")
        setErro("")
        setSalvando(true)
        try {
            await salvarTransacao({ id: existente?.id, tipo, titulo: titulo.trim(), categoria, valor: valorLido, data })
            aoFechar()
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível salvar.")
            setSalvando(false)
        }
    }

    return (
        <Janela titulo={`${existente ? "Editar" : "Nova"} ${receita ? "receita" : "despesa"}`} aoFechar={aoFechar}>
            <form onSubmit={salvar} noValidate style={{ display: "grid", gap: 16 }}>
                <Campo rotulo="Descrição">
                    <input className="entrada" placeholder={receita ? "Ex.: Salário" : "Ex.: Supermercado"} value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} />
                </Campo>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <Campo rotulo="Valor (R$)">
                        <input className="entrada numero" placeholder="0,00" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} />
                    </Campo>
                    <Campo rotulo="Data">
                        <input className="entrada" type="date" value={data} onChange={(e) => setData(e.target.value)} />
                    </Campo>
                </div>
                <Segmentos rotulo="Categoria" opcoes={categorias} valor={categoria} aoMudar={setCategoria} />
                {erro ? <div className="erro-formulario" role="alert">{erro}</div> : null}
                <div className="janela-acoes">
                    <button type="button" className="botao botao-secundario" onClick={aoFechar}>Cancelar</button>
                    <button type="submit" className="botao botao-primario" disabled={salvando}>{salvando ? "Salvando..." : "Salvar"}</button>
                </div>
            </form>
        </Janela>
    )
}
