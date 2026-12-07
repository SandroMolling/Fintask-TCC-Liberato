import { FormEvent, useState } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import ilustracao from "../assets/ilustracao.png"
import logo from "../assets/logo.png"
import { Campo } from "../components/ui"
import { useEstado } from "../estado"
import { emailValido } from "../lib/formato"

/** Tela de entrar (modo "entrar") e de criar conta (modo "cadastro"). */
export default function Acesso({ modo }: { modo: "entrar" | "cadastro" }) {
    const navegar = useNavigate()
    const { sessao, entrar, cadastrar } = useEstado()
    const [nome, setNome] = useState("")
    const [email, setEmail] = useState("")
    const [senha, setSenha] = useState("")
    const [confirmacao, setConfirmacao] = useState("")
    const [erro, setErro] = useState("")
    const [demorando, setDemorando] = useState(false)
    const [enviando, setEnviando] = useState(false)

    // Quem já está logado vai direto para o painel.
    if (sessao) return <Navigate to="/painel" replace />

    const criando = modo === "cadastro"

    function validar(): string {
        if (criando && nome.trim().length < 2) return "Informe seu nome."
        if (!emailValido(email)) return "Digite um e-mail válido, como nome@email.com."
        if (senha.length < 6) return "A senha deve ter pelo menos 6 caracteres."
        if (criando && senha !== confirmacao) return "As senhas não conferem."
        return ""
    }

    async function enviar(e: FormEvent) {
        e.preventDefault()
        const problema = validar()
        setErro(problema)
        if (problema) return
        setEnviando(true)
        // Se a resposta demorar, avisa que o servidor está iniciando.
        const aviso = setTimeout(() => setDemorando(true), 4000)
        try {
            if (criando) await cadastrar(nome.trim(), email.trim(), senha)
            else await entrar(email.trim(), senha)
            navegar("/painel", { replace: true })
        } catch (e) {
            setErro(e instanceof Error ? e.message : "Não foi possível concluir a operação.")
            setEnviando(false)
        } finally {
            clearTimeout(aviso)
            setDemorando(false)
        }
    }

    return (
        <div className="acesso">
            <div className="acesso-formulario">
                <Link to="/" className="marca" aria-label="Fintask, página inicial">
                    <img src={logo} alt="MWS" style={{ height: 30 }} />
                </Link>
                <div className="acesso-centro">
                    <h1>{criando ? "Crie sua conta" : "Entrar"}</h1>
                    <p>{criando ? "A mesma conta serve para o site e para o aplicativo." : "Acesse sua conta com e-mail e senha."}</p>

                    <form onSubmit={enviar} noValidate>
                        {criando ? (
                            <Campo rotulo="Nome">
                                <input className="entrada" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" autoFocus />
                            </Campo>
                        ) : null}
                        <Campo rotulo="E-mail">
                            <input className="entrada" type="email" placeholder="nome@email.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoFocus={!criando} />
                        </Campo>
                        <Campo rotulo="Senha">
                            <input className="entrada" type="password" placeholder={criando ? "Pelo menos 6 caracteres" : ""} value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete={criando ? "new-password" : "current-password"} />
                        </Campo>
                        {criando ? (
                            <Campo rotulo="Confirmar senha">
                                <input className="entrada" type="password" value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} autoComplete="new-password" />
                            </Campo>
                        ) : null}
                        {erro ? <div className="erro-formulario" role="alert">{erro}</div> : null}
                        {demorando ? <p className="aviso-espera" role="status">O servidor está iniciando. Isso pode levar até um minuto; não feche a página.</p> : null}
                        <button type="submit" className="botao botao-primario botao-grande botao-largo" disabled={enviando}>
                            {enviando ? "Aguarde..." : criando ? "Criar conta" : "Entrar"}
                        </button>
                    </form>

                    <p className="acesso-troca">
                        {criando ? "Já tem uma conta? " : "Ainda não tem uma conta? "}
                        <Link to={criando ? "/entrar" : "/cadastro"}>{criando ? "Entrar" : "Criar conta"}</Link>
                    </p>
                </div>
            </div>

            <aside className="acesso-lado">
                <img src={ilustracao} alt="" />
                <blockquote>
                    <strong>Finanças e tarefas em um só lugar.</strong>
                    <span>Registre receitas, despesas e tarefas no computador ou no celular, com os mesmos dados.</span>
                </blockquote>
            </aside>
        </div>
    )
}
