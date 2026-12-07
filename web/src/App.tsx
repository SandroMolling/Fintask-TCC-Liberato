import { Navigate, Route, Routes } from "react-router-dom"
import Acesso from "./pages/Acesso"
import Configuracoes from "./pages/Configuracoes"
import Inicio from "./pages/Inicio"
import Painel from "./pages/Painel"
import Tarefas from "./pages/Tarefas"
import Transacoes from "./pages/Transacoes"
import VisaoGeral from "./pages/VisaoGeral"

export default function App() {
    return (
        <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/entrar" element={<Acesso key="entrar" modo="entrar" />} />
            <Route path="/cadastro" element={<Acesso key="cadastro" modo="cadastro" />} />
            <Route path="/painel" element={<Painel />}>
                <Route index element={<VisaoGeral />} />
                <Route path="receitas" element={<Transacoes key="receitas" tipo="RECEITA" />} />
                <Route path="despesas" element={<Transacoes key="despesas" tipo="DESPESA" />} />
                <Route path="tarefas" element={<Tarefas />} />
                <Route path="configuracoes" element={<Configuracoes />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    )
}
