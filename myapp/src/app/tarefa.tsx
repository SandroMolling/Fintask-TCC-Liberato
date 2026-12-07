import { Stack, useLocalSearchParams, useRouter } from "expo-router"
import { useState } from "react"
import { StyleSheet, Text, TouchableOpacity } from "react-native"
import { Button } from "@/components/Button"
import { confirmar } from "@/components/dialogo"
import { Field, FormError, FormScreen } from "@/components/Form"
import { Input } from "@/components/Input"
import { Chips } from "@/components/ui"
import { formatarData, hojeISO, lerData, mascararData } from "@/data/datas"
import { categoriasTarefa, Prioridade, prioridadeInfo, prioridades } from "@/data/types"
import { useApp } from "@/store"
import { colors } from "@/theme"

/** Formulário de cadastro e edição de tarefa. */
export default function TarefaForm() {
    const router = useRouter()
    const { id } = useLocalSearchParams<{ id?: string }>()
    const { tarefas, salvarTarefa, removerTarefa } = useApp()

    // Com "id" é edição de uma tarefa existente; sem "id" é um novo cadastro.
    const existente = tarefas.find((t) => t.id === id)

    const [titulo, setTitulo] = useState(existente?.titulo ?? "")
    const [categoria, setCategoria] = useState(existente?.categoria ?? categoriasTarefa[0])
    const [prioridade, setPrioridade] = useState<Prioridade>(existente?.prioridade ?? "MEDIA")
    const [prazo, setPrazo] = useState(formatarData(existente?.dataPrazo ?? hojeISO()))
    const [erro, setErro] = useState("")
    const [salvando, setSalvando] = useState(false)

    async function salvar() {
        const prazoLido = lerData(prazo)
        if (!titulo.trim()) return setErro("Informe o título da tarefa.")
        if (prazoLido === null) return setErro("Informe um prazo válido no formato DD/MM/AAAA.")
        setErro("")
        setSalvando(true)
        await salvarTarefa({ id: existente?.id, titulo: titulo.trim(), categoria, prioridade, dataPrazo: prazoLido })
        router.back()
    }

    function excluir() {
        if (!existente) return
        confirmar("Excluir", `Excluir "${existente.titulo}"?`, "Excluir", async () => {
            await removerTarefa(existente.id)
            router.back()
        })
    }

    return (
        <FormScreen>
            <Stack.Screen options={{ title: existente ? "Editar Tarefa" : "Nova Tarefa" }} />
            <Field label="Título">
                <Input placeholder="Ex.: Pagar conta de água" value={titulo} onChangeText={setTitulo} maxLength={120} />
            </Field>
            <Field label="Categoria">
                <Chips options={categoriasTarefa} value={categoria} onChange={setCategoria} wrap />
            </Field>
            <Field label="Prioridade">
                <Chips options={prioridades} value={prioridade} onChange={setPrioridade} label={(p) => prioridadeInfo[p].rotulo} wrap />
            </Field>
            <Field label="Prazo">
                <Input placeholder="DD/MM/AAAA" keyboardType="number-pad" value={prazo} onChangeText={(t) => setPrazo(mascararData(t))} maxLength={10} />
            </Field>
            <FormError message={erro} />
            <Button label="Salvar" onPress={salvar} loading={salvando} />
            {existente ? (
                <TouchableOpacity style={styles.excluir} onPress={excluir} activeOpacity={0.7}>
                    <Text style={styles.excluirTexto}>Excluir tarefa</Text>
                </TouchableOpacity>
            ) : null}
        </FormScreen>
    )
}

const styles = StyleSheet.create({
    excluir: { alignItems: "center", paddingVertical: 8 },
    excluirTexto: { color: colors.red, fontSize: 15, fontWeight: "700" },
})
