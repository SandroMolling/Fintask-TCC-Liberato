import { LogOut, RefreshCw } from "lucide-react"
import { useState } from "react"
import { useEstado } from "../estado"

/** Funcionalidades planejadas para as próximas versões do sistema. */
const EM_BREVE = [
    { nome: "Notificações de tarefas", descricao: "Lembretes para tarefas que vencem hoje ou estão atrasadas." },
    { nome: "Orçamento mensal", descricao: "Limite de gastos por mês, com aviso ao se aproximar dele." },
    { nome: "Relatórios financeiros", descricao: "Comparativos por período e por categoria, com exportação." },
    { nome: "Recuperação de senha", descricao: "Redefinição da senha por e-mail." },
    { nome: "Edição do perfil", descricao: "Alteração de nome, e-mail e senha e exclusão da conta." },
]

export default function Configuracoes() {
    const { sessao, sair, atualizar, atualizadoEm, semConexao } = useEstado()
    const [atualizando, setAtualizando] = useState(false)

    async function atualizarAgora() {
        setAtualizando(true)
        await atualizar()
        setAtualizando(false)
    }

    if (!sessao) return null

    return (
        <>
            <div className="pagina-topo">
                <div>
                    <h1>Configurações</h1>
                    <p>Sua conta e a sincronização dos dados.</p>
                </div>
            </div>

            <div className="config">
                <section className="cartao">
                    <div className="cartao-topo"><h2>Conta</h2></div>
                    <div className="cartao-corpo">
                        <div className="config-linha">
                            <div className="perfil">
                                <div className="avatar grande" aria-hidden="true">{sessao.nome.charAt(0).toUpperCase()}</div>
                                <div>
                                    <strong>{sessao.nome}</strong>
                                    <small>{sessao.email}</small>
                                </div>
                            </div>
                        </div>
                        <div className="config-linha">
                            <div>
                                <strong>Sair da conta</strong>
                                <small>Encerra a sessão neste navegador. Seus dados continuam salvos.</small>
                            </div>
                            <button type="button" className="botao botao-secundario" onClick={sair}>
                                <LogOut size={16} />
                                Sair
                            </button>
                        </div>
                    </div>
                </section>

                <section className="cartao">
                    <div className="cartao-topo"><h2>Sincronização</h2></div>
                    <div className="cartao-corpo">
                        <div className="config-linha">
                            <div>
                                <strong>{semConexao ? "Sem conexão com o servidor" : "Dados atualizados"}</strong>
                                <small>
                                    {atualizadoEm
                                        ? `Última atualização às ${atualizadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}. `
                                        : ""}
                                    O site e o aplicativo do celular usam a mesma conta: o que é alterado em um aparece no outro.
                                </small>
                            </div>
                            <button type="button" className="botao botao-secundario" onClick={atualizarAgora} disabled={atualizando}>
                                <RefreshCw size={16} />
                                {atualizando ? "Atualizando..." : "Atualizar agora"}
                            </button>
                        </div>
                    </div>
                </section>

                <section className="cartao">
                    <div className="cartao-topo"><h2>Próximas funcionalidades</h2></div>
                    <div className="cartao-corpo">
                        {EM_BREVE.map((f) => (
                            <div className="config-linha" key={f.nome}>
                                <div>
                                    <strong>{f.nome}</strong>
                                    <small>{f.descricao}</small>
                                </div>
                                <span className="etiqueta breve">Em breve</span>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </>
    )
}
