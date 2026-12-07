import { AlertCircle, Check, CheckCheck, Clock, Layers, ListChecks, Pencil, Plus, Trash2 } from "lucide-react"
import { FormEvent, useMemo, useState } from "react"
import { Campo, Confirmacao, Indicador, Janela, Segmentos, Vazio } from "../components/ui"
import { useEstado } from "../estado"
import { grupoDaTarefa, GRUPOS_DE_TAREFA } from "../lib/calculos"
import { formatarData, hojeISO } from "../lib/formato"
import { categoriasTarefa, etiquetaDaCategoria, Prioridade, prioridades, rotuloPrioridade, Tarefa } from "../lib/types"

const ABAS = ["Todas", "Pendentes", "Concluídas"] as const

export default function Tarefas() {
    const { tarefas, alternarTarefa, removerTarefa } = useEstado()
    const [aba, setAba] = useState<(typeof ABAS)[number]>("Todas")
    // undefined = formulário fechado; null = nova tarefa; objeto = edição.
    const [emEdicao, setEmEdicao] = useState<Tarefa | null | undefined>(undefined)
    const [aExcluir, setAExcluir] = useState<Tarefa | null>(null)

    // Cada tarefa com o grupo (Atrasadas, Hoje, Amanhã...) calculado pelo prazo.
    const agrupadas = useMemo(
        () => tarefas
            .map((t) => ({ ...t, grupo: grupoDaTarefa(t) }))
            .sort((a, b) => a.dataPrazo.localeCompare(b.dataPrazo)),
        [tarefas]
    )
    const concluidas = agrupadas.filter((t) => t.concluida).length
    const atrasadas = agrupadas.filter((t) => t.grupo === "Atrasadas").length

    const visiveis = agrupadas.filter((t) =>
        aba === "Todas" || (aba === "Concluídas" ? t.concluida : !t.concluida)
    )

    return (
        <>
            <div className="pagina-topo">
                <div>
                    <h1>Tarefas</h1>
                    <p>Organizadas pelo prazo.</p>
                </div>
                <button type="button" className="botao botao-primario" onClick={() => setEmEdicao(null)}>
                    <Plus size={18} />
                    Nova tarefa
                </button>
            </div>

            <div className="indicadores">
                <Indicador rotulo="Total" valor={String(agrupadas.length)} cor="azul" icone={<Layers size={17} />} />
                <Indicador rotulo="Pendentes" valor={String(agrupadas.length - concluidas)} cor="laranja" icone={<Clock size={17} />} />
                <Indicador rotulo="Concluídas" valor={String(concluidas)} cor="verde" icone={<CheckCheck size={17} />} />
                <Indicador rotulo="Atrasadas" valor={String(atrasadas)} nota={atrasadas ? "Prazo já passou" : undefined} alerta={atrasadas > 0} cor="vermelho" icone={<AlertCircle size={17} />} />
            </div>

            <section className="cartao">
                {tarefas.length === 0 ? (
                    <Vazio icone={<ListChecks size={20} />} titulo="Nenhuma tarefa cadastrada" texto="Crie uma tarefa com prazo e prioridade para começar a se organizar.">
                        <button type="button" className="botao botao-primario" onClick={() => setEmEdicao(null)}>
                            <Plus size={18} />
                            Nova tarefa
                        </button>
                    </Vazio>
                ) : (
                    <>
                        <div className="abas" role="tablist">
                            {ABAS.map((a) => (
                                <button key={a} type="button" role="tab" aria-selected={aba === a} onClick={() => setAba(a)}>{a}</button>
                            ))}
                        </div>
                        {visiveis.length === 0 ? (
                            <Vazio icone={<ListChecks size={20} />} titulo={`Nenhuma tarefa em "${aba}"`} />
                        ) : (
                            GRUPOS_DE_TAREFA.map((grupo) => {
                                const doGrupo = visiveis.filter((t) => t.grupo === grupo)
                                if (doGrupo.length === 0) return null
                                return (
                                    <div key={grupo}>
                                        <div className={grupo === "Atrasadas" ? "grupo-titulo atrasadas" : "grupo-titulo"}>{grupo}</div>
                                        {doGrupo.map((t) => (
                                            <div key={t.id} className={t.concluida ? "tarefa concluida" : "tarefa"}>
                                                <button
                                                    type="button"
                                                    className="caixa"
                                                    role="checkbox"
                                                    aria-checked={t.concluida}
                                                    aria-label={t.concluida ? `Reabrir ${t.titulo}` : `Concluir ${t.titulo}`}
                                                    onClick={() => alternarTarefa(t.id).catch(() => {})}
                                                >
                                                    {t.concluida ? <Check size={14} strokeWidth={3} /> : null}
                                                </button>
                                                <div className="tarefa-texto">
                                                    <strong>{t.titulo}</strong>
                                                </div>
                                                <span className={etiquetaDaCategoria(t.categoria)}>{t.categoria}</span>
                                                <span className={`etiqueta ${t.prioridade.toLowerCase()}`}>{rotuloPrioridade[t.prioridade]}</span>
                                                <span className={grupo === "Atrasadas" ? "tarefa-prazo atrasada numero" : "tarefa-prazo numero"}>{formatarData(t.dataPrazo)}</span>
                                                <button type="button" className="botao-icone" onClick={() => setEmEdicao(t)} aria-label={`Editar ${t.titulo}`} title="Editar">
                                                    <Pencil size={16} />
                                                </button>
                                                <button type="button" className="botao-icone perigo" onClick={() => setAExcluir(t)} aria-label={`Excluir ${t.titulo}`} title="Excluir">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )
                            })
                        )}
                    </>
                )}
            </section>

            {emEdicao !== undefined ? <FormularioDeTarefa existente={emEdicao} aoFechar={() => setEmEdicao(undefined)} /> : null}

            {aExcluir ? (
                <Confirmacao
                    titulo="Excluir tarefa"
                    mensagem={`Excluir "${aExcluir.titulo}"? Esta ação não pode ser desfeita.`}
                    acao="Excluir"
                    aoConfirmar={() => removerTarefa(aExcluir.id)}
                    aoFechar={() => setAExcluir(null)}
                />
            ) : null}
        </>
    )
}

function FormularioDeTarefa({ existente, aoFechar }: { existente: Tarefa | null; aoFechar: () => void }) {
    const { salvarTarefa } = useEstado()
    const [titulo, setTitulo] = useState(existente?.titulo ?? "")
    const [categoria, setCategoria] = useState(existente?.categoria ?? categoriasTarefa[0])
    const [prioridade, setPrioridade] = useState<Prioridade>(existente?.prioridade ?? "MEDIA")
    const [prazo, setPrazo] = useState(existente?.dataPrazo ?? hojeISO())
    const [erro, setErro] = useState("")
    const [salvando, setSalvando] = useState(false)

    async function salvar(e: FormEvent) {
        e.preventDefault()
        if (!titulo.trim()) return setErro("Informe o título da tarefa.")
        if (!prazo) return setErro("Informe o prazo.")
        setErro("")
        setSalvando(true)
        try {
            await salvarTarefa({ id: existente?.id, titulo: titulo.trim(), categoria, prioridade, dataPrazo: prazo })
            aoFechar()
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível salvar.")
            setSalvando(false)
        }
    }

    return (
        <Janela titulo={existente ? "Editar tarefa" : "Nova tarefa"} aoFechar={aoFechar}>
            <form onSubmit={salvar} noValidate style={{ display: "grid", gap: 16 }}>
                <Campo rotulo="Título">
                    <input className="entrada" placeholder="Ex.: Pagar conta de água" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={120} />
                </Campo>
                <Campo rotulo="Prazo">
                    <input className="entrada" type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
                </Campo>
                <Segmentos rotulo="Categoria" opcoes={categoriasTarefa} valor={categoria} aoMudar={setCategoria} />
                <Segmentos rotulo="Prioridade" opcoes={prioridades} valor={prioridade} aoMudar={setPrioridade} texto={(p) => rotuloPrioridade[p]} />
                {erro ? <div className="erro-formulario" role="alert">{erro}</div> : null}
                <div className="janela-acoes">
                    <button type="button" className="botao botao-secundario" onClick={aoFechar}>Cancelar</button>
                    <button type="submit" className="botao botao-primario" disabled={salvando}>{salvando ? "Salvando..." : "Salvar"}</button>
                </div>
            </form>
        </Janela>
    )
}
