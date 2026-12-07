import { TransactionList } from "@/components/TransactionList"
import { categoriasReceita } from "@/data/types"
import { colors } from "@/theme"

export default function Receitas() {
    return (
        <TransactionList
            tipo="RECEITA"
            title="Receitas"
            subtitle="Gerencie suas receitas e acompanhe seus ganhos."
            accent={colors.green}
            addLabel="Nova Receita"
            filters={categoriasReceita}
        />
    )
}
