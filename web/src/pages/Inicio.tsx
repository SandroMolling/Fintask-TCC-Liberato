import { ArrowRight, ListChecks, RefreshCw, Wallet } from "lucide-react"
import { Link } from "react-router-dom"
import ilustracao from "../assets/ilustracao.png"
import logo from "../assets/logo.png"
import { useEstado } from "../estado"

/** Página inicial pública do site. */
export default function Inicio() {
    const { sessao } = useEstado()

    return (
        <div className="site">
            <header className="site-topo">
                <div className="largura">
                    <Link to="/" className="marca" aria-label="Fintask, página inicial">
                        <img src={logo} alt="MWS" />
                    </Link>
                    <nav className="site-nav">
                        {sessao ? (
                            <Link to="/painel" className="botao botao-primario">Abrir o painel</Link>
                        ) : (
                            <>
                                <Link to="/entrar" className="botao botao-secundario">Entrar</Link>
                                <Link to="/cadastro" className="botao botao-primario">Criar conta</Link>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main>
                <section className="abertura">
                    <div className="largura">
                        <div>
                            <p className="sobretitulo">Controle financeiro e tarefas</p>
                            <h1>Suas finanças e suas tarefas em um só lugar.</h1>
                            <p className="abertura-texto">
                                O Fintask reúne o registro de receitas e despesas e a organização das tarefas do dia a dia.
                                Use no navegador ou no celular, com a mesma conta e os mesmos dados.
                            </p>
                            <div className="abertura-acoes">
                                <Link to={sessao ? "/painel" : "/cadastro"} className="botao botao-primario botao-grande">
                                    {sessao ? "Abrir o painel" : "Criar conta gratuita"}
                                    <ArrowRight size={18} />
                                </Link>
                                {sessao ? null : (
                                    <Link to="/entrar" className="botao botao-secundario botao-grande">Já tenho conta</Link>
                                )}
                            </div>
                            <p className="abertura-nota">Gratuito. O cadastro pede apenas nome, e-mail e senha.</p>
                        </div>
                        <div className="abertura-imagem">
                            <img src={ilustracao} alt="Mascote do Fintask usando o sistema em um notebook" />
                        </div>
                    </div>
                </section>

                <section className="secao cinza">
                    <div className="largura">
                        <div className="secao-titulo">
                            <p className="sobretitulo">O que você encontra</p>
                            <h2>O essencial para se organizar, sem complicação.</h2>
                        </div>
                        <div className="recursos">
                            <article className="recurso">
                                <div className="recurso-icone"><Wallet size={20} /></div>
                                <h3>Controle financeiro</h3>
                                <p>Registre receitas e despesas por categoria e acompanhe o saldo, o total do mês e a média mensal.</p>
                            </article>
                            <article className="recurso">
                                <div className="recurso-icone"><ListChecks size={20} /></div>
                                <h3>Tarefas com prazo e prioridade</h3>
                                <p>Veja o que vence hoje, o que vem a seguir e o que ficou atrasado, sempre em ordem de prazo.</p>
                            </article>
                            <article className="recurso">
                                <div className="recurso-icone"><RefreshCw size={20} /></div>
                                <h3>Computador e celular sincronizados</h3>
                                <p>O que você registra aqui aparece no aplicativo, que também funciona sem internet e envia os dados depois.</p>
                            </article>
                        </div>
                    </div>
                </section>

                <section className="secao">
                    <div className="largura">
                        <div className="secao-titulo">
                            <p className="sobretitulo">Como funciona</p>
                            <h2>Três passos para começar.</h2>
                        </div>
                        <ol className="passos">
                            <li>
                                <h3>Crie sua conta</h3>
                                <p>Informe nome, e-mail e uma senha. A mesma conta serve para o site e para o aplicativo.</p>
                            </li>
                            <li>
                                <h3>Registre seus lançamentos</h3>
                                <p>Cadastre o que entrou, o que saiu e as tarefas que precisa cumprir.</p>
                            </li>
                            <li>
                                <h3>Acompanhe o seu mês</h3>
                                <p>O painel mostra o saldo, os gastos por categoria e as tarefas mais próximas do prazo.</p>
                            </li>
                        </ol>
                    </div>
                </section>

                {sessao ? null : (
                    <section className="secao">
                        <div className="largura">
                            <div className="chamada">
                                <div>
                                    <h2>Comece a se organizar hoje.</h2>
                                    <p>Leva menos de um minuto para criar a conta.</p>
                                </div>
                                <Link to="/cadastro" className="botao botao-primario botao-grande">
                                    Criar conta gratuita
                                    <ArrowRight size={18} />
                                </Link>
                            </div>
                        </div>
                    </section>
                )}
            </main>

            <footer className="site-rodape">
                <div className="largura">
                    <span>Fintask · Controle financeiro pessoal e gerenciamento de tarefas</span>
                    <span>Trabalho de Conclusão de Curso · Fundação Liberato · 2026</span>
                </div>
            </footer>
        </div>
    )
}
