import { TransactionList } from "@/components/TransactionList"
import { categoriasDespesa } from "@/data/types"
import { colors } from "@/theme"

export default function Despesas() {
    return (
        <TransactionList
            tipo="DESPESA"
            title="Despesas"
            subtitle="Gerencie suas despesas e controle seus gastos."
            accent={colors.red}
            addLabel="Nova Despesa"
            filters={categoriasDespesa}
        />
    )
}
