import { ArrowDownCircle, ArrowUpCircle, LayoutDashboard, ListChecks, Settings, WifiOff } from "lucide-react"
import { Link, Navigate, NavLink, Outlet } from "react-router-dom"
import logo from "../assets/logo.png"
import { useEstado } from "../estado"

const ITENS = [
    { para: "/painel", rotulo: "Visão geral", icone: LayoutDashboard, exato: true },
    { para: "/painel/receitas", rotulo: "Receitas", icone: ArrowUpCircle },
    { para: "/painel/despesas", rotulo: "Despesas", icone: ArrowDownCircle },
    { para: "/painel/tarefas", rotulo: "Tarefas", icone: ListChecks },
]

/** Estrutura da área logada: menu lateral fixo e a página escolhida ao lado. */
export default function Painel() {
    const { sessao, carregando, semConexao } = useEstado()

    // A área logada só existe para quem tem sessão aberta.
    if (!sessao) return <Navigate to="/entrar" replace />

    return (
        <div className="painel">
            <aside className="lateral">
                <Link to="/" className="marca" aria-label="Fintask, página inicial">
                    <img src={logo} alt="MWS" />
                </Link>
                <nav aria-label="Principal">
                    {ITENS.map(({ para, rotulo, icone: Icone, exato }) => (
                        <NavLink key={para} to={para} end={exato} className="lateral-item" title={rotulo}>
                            <Icone size={18} />
                            <span>{rotulo}</span>
                        </NavLink>
                    ))}
                    <p className="lateral-rotulo">Conta</p>
                    <NavLink to="/painel/configuracoes" className="lateral-item" title="Configurações">
                        <Settings size={18} />
                        <span>Configurações</span>
                    </NavLink>
                </nav>
                <div className="lateral-conta">
                    <div className="avatar" aria-hidden="true">{sessao.nome.charAt(0).toUpperCase()}</div>
                    <div>
                        <strong>{sessao.nome}</strong>
                        <span>{sessao.email}</span>
                    </div>
                </div>
            </aside>

            <main className="conteudo">
                {semConexao ? (
                    <div className="aviso-conexao" role="status">
                        <WifiOff size={16} />
                        Sem conexão com o servidor. Os dados exibidos podem estar desatualizados.
                    </div>
                ) : null}
                {carregando ? <div className="carregando">Carregando seus dados...</div> : <Outlet />}
            </main>
        </div>
    )
}
