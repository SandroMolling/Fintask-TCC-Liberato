import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useMemo, useState } from "react"
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { Card, EmptyState, Screen, ScreenHeader, Tag } from "@/components/ui"
import { grupoDaTarefa, GRUPOS_DE_TAREFA } from "@/data/calculos"
import { dataCurta } from "@/data/datas"
import { prioridadeInfo } from "@/data/types"
import { useApp } from "@/store"
import { colors } from "@/theme"

const TABS = ["Todas", "Pendentes", "Concluídas"] as const

export default function Tarefas() {
    const router = useRouter()
    const { tarefas, alternarTarefa } = useApp()
    const [tab, setTab] = useState<(typeof TABS)[number]>("Todas")

    // Cada tarefa com o grupo (Atrasadas, Hoje, Amanhã...) calculado pelo prazo.
    const agrupadas = useMemo(() => tarefas.map((t) => ({ ...t, grupo: grupoDaTarefa(t) })), [tarefas])

    const stats = useMemo(() => {
        const done = agrupadas.filter((t) => t.concluida).length
        const late = agrupadas.filter((t) => t.grupo === "Atrasadas").length
        return { total: agrupadas.length, done, pending: agrupadas.length - done, late }
    }, [agrupadas])

    const visible = useMemo(() => {
        if (tab === "Concluídas") return agrupadas.filter((t) => t.concluida)
        if (tab === "Pendentes") return agrupadas.filter((t) => !t.concluida)
        return agrupadas
    }, [agrupadas, tab])

    return (
        <Screen
            floating={
                <TouchableOpacity
                    style={styles.fab}
                    activeOpacity={0.85}
                    onPress={() => router.push("/tarefa")}
                    accessibilityLabel="Nova tarefa"
                >
                    <Ionicons name="add" size={28} color="#fff" />
                </TouchableOpacity>
            }
        >
            <ScreenHeader title="Tarefas" subtitle="Organize suas tarefas e aumente sua produtividade." />

            {/* Estatísticas */}
            <View style={styles.statsRow}>
                <MiniStat icon="albums-outline" value={stats.total} label="Total" color={colors.blue} />
                <MiniStat icon="checkmark-done-outline" value={stats.done} label="Concluídas" color={colors.green} />
                <MiniStat icon="time-outline" value={stats.pending} label="Pendentes" color={colors.orange} />
                <MiniStat icon="alert-circle-outline" value={stats.late} label="Atrasadas" color={colors.red} />
            </View>

            {/* Abas */}
            <View style={styles.tabsRow}>
                {TABS.map((t) => {
                    const on = tab === t
                    return (
                        <TouchableOpacity key={t} onPress={() => setTab(t)} activeOpacity={0.8}>
                            <Text style={[styles.tabText, on && styles.tabTextOn]}>{t}</Text>
                            {on ? <View style={styles.tabUnderline} /> : null}
                        </TouchableOpacity>
                    )
                })}
            </View>

            {tarefas.length === 0 ? (
                <Card style={{ marginTop: 18 }}>
                    <EmptyState
                        icon="clipboard-outline"
                        title="Nenhuma tarefa ainda"
                        description="Toque no botão + para criar sua primeira tarefa."
                    />
                </Card>
            ) : visible.length === 0 ? (
                <Card style={{ marginTop: 18 }}>
                    <EmptyState icon="clipboard-outline" title={`Nenhuma tarefa em "${tab}"`} />
                </Card>
            ) : (
                GRUPOS_DE_TAREFA.map((group) => {
                    const groupItems = visible.filter((t) => t.grupo === group)
                    if (groupItems.length === 0) return null
                    return (
                        <View key={group} style={{ marginTop: 18 }}>
                            <Text style={[styles.groupTitle, group === "Atrasadas" && { color: colors.red }]}>{group}</Text>
                            <Card style={{ paddingVertical: 4 }}>
                                {groupItems.map((t, i) => (
                                    <View key={t.id} style={[styles.row, i < groupItems.length - 1 && styles.divider]}>
                                        {/* Tocar na caixa conclui; tocar no restante abre a edição. */}
                                        <TouchableOpacity
                                            onPress={() => alternarTarefa(t.id)}
                                            activeOpacity={0.7}
                                            accessibilityLabel={t.concluida ? `Reabrir ${t.titulo}` : `Concluir ${t.titulo}`}
                                        >
                                            <Ionicons
                                                name={t.concluida ? "checkbox" : "square-outline"}
                                                size={24}
                                                color={t.concluida ? colors.primary : colors.textMuted}
                                            />
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={styles.rowBody}
                                            activeOpacity={0.7}
                                            onPress={() => router.push({ pathname: "/tarefa", params: { id: t.id } })}
                                        >
                                            <View style={{ flex: 1 }}>
                                                <Text
                                                    style={[
                                                        styles.rowTitle,
                                                        t.concluida && { textDecorationLine: "line-through", color: colors.textMuted },
                                                    ]}
                                                >
                                                    {t.titulo}
                                                </Text>
                                                <Text style={styles.rowCategory}>{t.categoria}</Text>
                                            </View>
                                            <Tag label={prioridadeInfo[t.prioridade].rotulo} color={prioridadeInfo[t.prioridade].cor} />
                                            <View style={styles.rowDate}>
                                                <Ionicons name="calendar-outline" size={12} color={colors.textMuted} />
                                                <Text style={styles.rowDateText}>{dataCurta(t.dataPrazo)}</Text>
                                            </View>
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </Card>
                        </View>
                    )
                })
            )}
        </Screen>
    )
}

function MiniStat({
    icon,
    value,
    label,
    color,
}: {
    icon: keyof typeof Ionicons.glyphMap
    value: number
    label: string
    color: string
}) {
    return (
        <Card style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: color + "1A" }]}>
                <Ionicons name={icon} size={18} color={color} />
            </View>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
        </Card>
    )
}

const styles = StyleSheet.create({
    statsRow: { flexDirection: "row", gap: 8, marginTop: 18 },
    statCard: { flex: 1, alignItems: "center", padding: 10, gap: 2 },
    statIcon: {
        width: 34,
        height: 34,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 2,
    },
    statValue: { fontSize: 18, fontWeight: "800" },
    statLabel: { fontSize: 10, color: colors.textMuted },
    tabsRow: { flexDirection: "row", gap: 22, marginTop: 22 },
    tabText: { fontSize: 14, color: colors.textMuted, fontWeight: "600" },
    tabTextOn: { color: colors.primary, fontWeight: "800" },
    tabUnderline: {
        height: 3,
        borderRadius: 2,
        backgroundColor: colors.primary,
        marginTop: 6,
    },
    groupTitle: { fontSize: 13, fontWeight: "800", color: colors.textMuted, marginBottom: 8 },
    row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
    rowBody: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
    divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
    rowTitle: { fontSize: 14, fontWeight: "600", color: colors.text },
    rowCategory: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    rowDate: { flexDirection: "row", alignItems: "center", gap: 3 },
    rowDateText: { fontSize: 11, color: colors.textMuted },
    fab: {
        position: "absolute",
        right: 20,
        bottom: 20,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
        shadowColor: colors.primary,
        shadowOpacity: 0.4,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
    },
})
