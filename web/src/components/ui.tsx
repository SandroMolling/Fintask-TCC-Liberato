import { X } from "lucide-react"
import { ReactNode, useEffect, useRef, useState } from "react"

/** Janela sobreposta (modal). Fecha com Esc ou clicando fora. */
export function Janela({
    titulo,
    aoFechar,
    estreita = false,
    children,
}: {
    titulo: string
    aoFechar: () => void
    estreita?: boolean
    children: ReactNode
}) {
    const caixa = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && aoFechar()
        document.addEventListener("keydown", aoTeclar)
        // Leva o foco para o primeiro campo, ou para a janela se não houver campos.
        const primeiro = caixa.current?.querySelector<HTMLElement>("input, select, [data-foco]")
        ;(primeiro ?? caixa.current)?.focus()
        return () => document.removeEventListener("keydown", aoTeclar)
    }, [aoFechar])

    return (
        <div className="janela-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
            <div className={estreita ? "janela estreita" : "janela"} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1} ref={caixa}>
                <div className="janela-topo">
                    <h2>{titulo}</h2>
                    <button type="button" className="botao-icone" onClick={aoFechar} aria-label="Fechar">
                        <X size={18} />
                    </button>
                </div>
                <div className="janela-corpo">{children}</div>
            </div>
        </div>
    )
}

/** Pergunta de confirmação antes de uma ação que não pode ser desfeita. */
export function Confirmacao({
    titulo,
    mensagem,
    acao,
    aoConfirmar,
    aoFechar,
}: {
    titulo: string
    mensagem: string
    acao: string
    aoConfirmar: () => Promise<void>
    aoFechar: () => void
}) {
    const [enviando, setEnviando] = useState(false)
    const [erro, setErro] = useState("")

    async function confirmar() {
        setEnviando(true)
        try {
            await aoConfirmar()
            aoFechar()
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível concluir a operação.")
            setEnviando(false)
        }
    }

    return (
        <Janela titulo={titulo} aoFechar={aoFechar} estreita>
            <p>{mensagem}</p>
            {erro ? <div className="erro-formulario" role="alert">{erro}</div> : null}
            <div className="janela-acoes">
                <button type="button" className="botao botao-secundario" onClick={aoFechar}>Cancelar</button>
                <button type="button" className="botao botao-perigo" onClick={confirmar} disabled={enviando} data-foco>
                    {enviando ? "Aguarde..." : acao}
                </button>
            </div>
        </Janela>
    )
}

/** Campo de formulário com o rótulo acima. */
export function Campo({ rotulo, children }: { rotulo: string; children: ReactNode }) {
    return (
        <label className="campo">
            <span>{rotulo}</span>
            {children}
        </label>
    )
}

/** Opções em que uma fica selecionada (categoria, prioridade). */
export function Segmentos<T extends string>({
    rotulo,
    opcoes,
    valor,
    aoMudar,
    texto = (o) => o,
}: {
    rotulo: string
    opcoes: readonly T[]
    valor: T
    aoMudar: (o: T) => void
    texto?: (o: T) => string
}) {
    return (
        <div className="campo" role="group" aria-label={rotulo}>
            <span>{rotulo}</span>
            <div className="segmentos">
                {opcoes.map((o) => (
                    <button key={o} type="button" aria-pressed={valor === o} onClick={() => aoMudar(o)}>
                        {texto(o)}
                    </button>
                ))}
            </div>
        </div>
    )
}

/** Mensagem exibida quando ainda não há dados. */
export function Vazio({
    icone,
    titulo,
    texto,
    children,
}: {
    icone: ReactNode
    titulo: string
    texto?: string
    children?: ReactNode
}) {
    return (
        <div className="vazio">
            <div className="vazio-icone">{icone}</div>
            <strong>{titulo}</strong>
            {texto ? <p>{texto}</p> : null}
            {children}
        </div>
    )
}

/** Cartão com um número em destaque; a cor tinge o ícone e o valor. */
export function Indicador({
    rotulo,
    valor,
    nota,
    alerta = false,
    icone,
    cor,
}: {
    rotulo: string
    valor: string
    nota?: string
    alerta?: boolean
    icone?: ReactNode
    cor?: "azul" | "verde" | "vermelho" | "laranja"
}) {
    return (
        <div className={cor ? `cartao indicador cor-${cor}` : "cartao indicador"}>
            <div className="indicador-rotulo">
                {icone ? <span className="indicador-icone">{icone}</span> : null}
                {rotulo}
            </div>
            <div className="indicador-valor numero">{valor}</div>
            {nota ? <div className={alerta ? "indicador-nota alerta" : "indicador-nota"}>{nota}</div> : null}
        </div>
    )
}
