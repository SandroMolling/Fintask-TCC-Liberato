import { Ionicons } from "@expo/vector-icons"
import { useFocusEffect, useRouter } from "expo-router"
import { useCallback, useMemo, useState } from "react"
import {
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { Donut } from "@/components/Donut"
import { Card, EmptyState, Screen, SectionTitle, SyncBadge, Tag } from "@/components/ui"
import { mensagensDoBanner, resumoFinanceiro } from "@/data/calculos"
import { dataCurta } from "@/data/datas"
import { prioridadeInfo, visualDaCategoria } from "@/data/types"
import { useApp } from "@/store"
import { brl, colors } from "@/theme"

export default function Dashboard() {
    const router = useRouter()
    const { user, transacoes, tarefas, alternarTarefa } = useApp()

    const { saldo, receitasDoMes, despesasDoMes } = resumoFinanceiro(transacoes)
    // As listas do store já vêm ordenadas: transações pela data, tarefas pelo prazo.
    const lastTx = transacoes.slice(0, 4)
    const upcoming = tarefas.filter((t) => !t.concluida).slice(0, 3)
    const totalDoMes = receitasDoMes + despesasDoMes
    const receitaPct = totalDoMes > 0 ? (receitasDoMes / totalDoMes) * 100 : 0

    // Banner: as mensagens são calculadas com os lançamentos. A mensagem troca
    // quando o usuário volta para esta tela ou depois de 5 minutos nela.
    const mensagens = useMemo(() => mensagensDoBanner(transacoes, brl), [transacoes])
    const [trocas, setTrocas] = useState(-1)
    useFocusEffect(
        useCallback(() => {
            setTrocas((n) => n + 1)
            const intervalo = setInterval(() => setTrocas((n) => n + 1), 5 * 60 * 1000)
            return () => clearInterval(intervalo)
        }, [])
    )
    const mensagem = mensagens[Math.max(trocas, 0) % mensagens.length]

    return (
        <Screen>
            {/* Cabeçalho */}
            <View style={styles.topRow}>
                <SyncBadge />
            </View>
            <Text style={styles.greeting}>Olá, {user?.name ?? "bem-vindo"}! 👋</Text>
            <Text style={styles.greetingSub}>Aqui está o resumo das suas finanças.</Text>

            {/* Mini cards */}
            <View style={styles.miniRow}>
                <MiniStat label="Saldo Atual" value={brl(saldo)} color={colors.primary} />
                <MiniStat label="Receitas (Mês)" value={brl(receitasDoMes)} color={colors.green} icon="arrow-up" />
                <MiniStat label="Despesas (Mês)" value={brl(despesasDoMes)} color={colors.red} icon="arrow-down" />
            </View>

            {/* Resumo do Mês */}
            <Card style={styles.block}>
                <SectionTitle title="Resumo do Mês" />
                <View style={styles.chartRow}>
                    <Donut
                        percent={receitaPct}
                        color={colors.green}
                        trackColor={colors.red}
                        size={140}
                        thickness={22}
                        empty={totalDoMes === 0}
                    />
                    <View style={styles.legend}>
                        <LegendItem color={colors.green} label="Receitas" value={brl(receitasDoMes)} />
                        <LegendItem color={colors.red} label="Despesas" value={brl(despesasDoMes)} />
                    </View>
                </View>
            </Card>

            {/* Últimas Transações */}
            <Card style={styles.block}>
                <SectionTitle title="Últimas Transações" />
                {lastTx.length === 0 ? (
                    <EmptyState
                        icon="swap-horizontal-outline"
                        title="Nenhuma transação ainda"
                        description="Adicione receitas e despesas para vê-las aqui."
                    />
                ) : (
                    lastTx.map((tx) => {
                        const cor = tx.tipo === "RECEITA" ? colors.green : colors.red
                        return (
                            <View key={tx.id} style={styles.txRow}>
                                <View style={[styles.txIcon, { backgroundColor: cor + "1A" }]}>
                                    <Ionicons name={visualDaCategoria(tx.categoria).icon} size={18} color={cor} />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={styles.txTitle}>{tx.titulo}</Text>
                                    <Text style={styles.txDate}>{dataCurta(tx.data)}</Text>
                                </View>
                                <Text style={[styles.txValue, { color: cor }]}>
                                    {tx.tipo === "RECEITA" ? "+ " : "- "}
                                    {brl(tx.valor)}
                                </Text>
                            </View>
                        )
                    })
                )}
            </Card>

            {/* Tarefas Próximas */}
            <Card style={styles.block}>
                <SectionTitle
                    title="Tarefas Próximas"
                    action={upcoming.length ? "Ver todas" : undefined}
                    onPressAction={() => router.navigate("/tarefas")}
                />
                {upcoming.length === 0 ? (
                    <EmptyState
                        icon="checkbox-outline"
                        title="Nenhuma tarefa pendente"
                        description="Crie tarefas na aba Tarefas."
                    />
                ) : (
                    upcoming.map((t) => (
                        <TouchableOpacity
                            key={t.id}
                            style={styles.taskRow}
                            activeOpacity={0.7}
                            onPress={() => alternarTarefa(t.id)}
                        >
                            <Ionicons name="square-outline" size={22} color={colors.textMuted} />
                            <Text style={styles.taskTitle}>{t.titulo}</Text>
                            <Text style={styles.taskDate}>{dataCurta(t.dataPrazo)}</Text>
                            <Tag label={prioridadeInfo[t.prioridade].rotulo} color={prioridadeInfo[t.prioridade].cor} />
                        </TouchableOpacity>
                    ))
                )}
            </Card>

            {/* Banner da marca, com mensagens sobre a situação financeira do mês */}
            <TouchableOpacity
                style={styles.banner}
                activeOpacity={0.9}
                onPress={() => router.navigate(transacoes.length ? "/despesas" : "/receitas")}
            >
                <Image source={require("@/assets/mascote-banner.png")} style={styles.bannerImage} />
                <View style={styles.bannerBody}>
                    <Text style={styles.bannerTitle}>{mensagem.titulo}</Text>
                    <Text style={styles.bannerText}>{mensagem.texto}</Text>
                </View>
                <View style={styles.bannerButton}>
                    <Ionicons name="arrow-forward" size={20} color={BANNER_BLUE} />
                </View>
            </TouchableOpacity>
        </Screen>
    )
}

function MiniStat({
    label,
    value,
    color,
    icon,
}: {
    label: string
    value: string
    color: string
    icon?: keyof typeof Ionicons.glyphMap
}) {
    return (
        <Card style={styles.miniCard}>
            <View style={styles.miniLabelRow}>
                {icon ? <Ionicons name={icon} size={12} color={color} /> : null}
                <Text style={styles.miniLabel}>{label}</Text>
            </View>
            <Text style={[styles.miniValue, { color }]}>{value}</Text>
        </Card>
    )
}

function LegendItem({ color, label, value }: { color: string; label: string; value: string }) {
    return (
        <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: color }]} />
            <View>
                <Text style={styles.legendLabel}>{label}</Text>
                <Text style={styles.legendValue}>{value}</Text>
            </View>
        </View>
    )
}

// Azul de fundo da ilustração do mascote (mascote-banner.png).
const BANNER_BLUE = "#2368F4"

const styles = StyleSheet.create({
    topRow: { flexDirection: "row", justifyContent: "flex-end", marginBottom: 10 },
    greeting: { fontSize: 24, fontWeight: "800", color: colors.text },
    greetingSub: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
    miniRow: { flexDirection: "row", gap: 10, marginTop: 18 },
    miniCard: { flex: 1, padding: 12, gap: 6 },
    miniLabelRow: { flexDirection: "row", alignItems: "center", gap: 4 },
    miniLabel: { fontSize: 10, color: colors.textMuted },
    miniValue: { fontSize: 14, fontWeight: "800" },
    block: { marginTop: 16 },
    chartRow: { flexDirection: "row", alignItems: "center", gap: 16 },
    legend: { flex: 1, gap: 16 },
    legendItem: { flexDirection: "row", alignItems: "center", gap: 10 },
    legendDot: { width: 12, height: 12, borderRadius: 4 },
    legendLabel: { fontSize: 13, color: colors.textMuted },
    legendValue: { fontSize: 15, fontWeight: "800", color: colors.text },
    txRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 8 },
    txIcon: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    txTitle: { fontSize: 14, fontWeight: "600", color: colors.text },
    txDate: { fontSize: 12, color: colors.textMuted },
    txValue: { fontSize: 14, fontWeight: "700" },
    taskRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
    taskTitle: { flex: 1, fontSize: 14, color: colors.text },
    taskDate: { fontSize: 12, color: colors.textMuted },
    banner: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 16,
        minHeight: 88,
        borderRadius: 16,
        backgroundColor: BANNER_BLUE,
        overflow: "hidden",
    },
    // O mascote fica encostado na base, mesmo quando o texto aumenta a altura do banner.
    bannerImage: { width: 109, height: 88, alignSelf: "flex-end" },
    bannerBody: { flex: 1, paddingHorizontal: 8, paddingVertical: 10, gap: 3 },
    bannerTitle: { color: "#fff", fontSize: 15, fontWeight: "800" },
    bannerText: { color: "#fff", fontSize: 12, lineHeight: 17 },
    bannerButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 14,
    },
})
