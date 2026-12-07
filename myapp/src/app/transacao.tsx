import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { Button } from "@/components/Button"
import { Field, FormError, FormScreen } from "@/components/Form"
import { Input } from "@/components/Input"
import { Chips } from "@/components/ui"
import { formatarData, hojeISO, lerData, lerValor, mascararData, valorParaCampo } from "@/data/datas"
import { categoriasDespesa, categoriasReceita, TipoTransacao } from "@/data/types"
import { useApp } from "@/store"
import { colors } from "@/theme"

/** Formulário de cadastro e edição de receita ou despesa. */
export default function TransacaoForm() {
    const router = useRouter()
    const params = useLocalSearchParams<{ tipo?: string; id?: string }>()
    const { transacoes, salvarTransacao } = useApp()

    // Com "id" é edição de um registro existente; sem "id" é um novo cadastro.
    const existente = transacoes.find((t) => t.id === params.id)
    const tipo: TipoTransacao = existente?.tipo ?? (params.tipo === "DESPESA" ? "DESPESA" : "RECEITA")
    const categorias = tipo === "RECEITA" ? categoriasReceita : categoriasDespesa
    const nome = tipo === "RECEITA" ? "Receita" : "Despesa"
    const cor = tipo === "RECEITA" ? colors.green : colors.red

    const [titulo, setTitulo] = useState(existente?.titulo ?? "")
    const [valor, setValor] = useState(existente ? valorParaCampo(existente.valor) : "")
    const [categoria, setCategoria] = useState(existente?.categoria ?? categorias[0])
    const [data, setData] = useState(formatarData(existente?.data ?? hojeISO()))
    const [erro, setErro] = useState("")
    const [salvando, setSalvando] = useState(false)

    async function salvar() {
        const valorLido = lerValor(valor)
        const dataLida = lerData(data)
        if (!titulo.trim()) return setErro("Informe a descrição.")
        if (valorLido === null) return setErro("Informe um valor maior que zero, como 150,00.")
        if (dataLida === null) return setErro("Informe uma data válida no formato DD/MM/AAAA.")
        setErro("")
        setSalvando(true)
        await salvarTransacao({
            id: existente?.id,
            tipo,
            titulo: titulo.trim(),
            categoria,
            valor: valorLido,
            data: dataLida,
        })
        router.back()
    }

    return (
        <FormScreen>
            <Stack.Screen options={{ title: existente ? `Editar ${nome}` : `Nova ${nome}` }} />
            <Field label="Descrição">
                <Input placeholder={tipo === "RECEITA" ? "Ex.: Salário" : "Ex.: Supermercado"} value={titulo} onChangeText={setTitulo} maxLength={120} />
            </Field>
            <Field label="Valor (R$)">
                <Input placeholder="0,00" keyboardType="decimal-pad" value={valor} onChangeText={setValor} />
            </Field>
            <Field label="Categoria">
                <Chips options={categorias} value={categoria} onChange={setCategoria} color={cor} wrap />
            </Field>
            <Field label="Data">
                <Input placeholder="DD/MM/AAAA" keyboardType="number-pad" value={data} onChangeText={(t) => setData(mascararData(t))} maxLength={10} />
            </Field>
            <FormError message={erro} />
            <Button label="Salvar" onPress={salvar} loading={salvando} />
        </FormScreen>
    )
}
