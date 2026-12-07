import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { useMemo, useState } from "react"
import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { confirmar } from "@/components/dialogo"
import { Card, Chips, EmptyState, Screen, ScreenHeader, SearchBar, StatCard, Tag } from "@/components/ui"
import { indicadores } from "@/data/calculos"
import { formatarData, hojeISO, nomeDoMes } from "@/data/datas"
import { TipoTransacao, Transacao, visualDaCategoria } from "@/data/types"
import { useApp } from "@/store"
import { brl, colors } from "@/theme"

type Props = {
    tipo: TipoTransacao
    title: string
    subtitle: string
    accent: string
    addLabel: string
    /** Categorias para os chips de filtro. */
    filters: string[]
}

/** Tela de listagem usada tanto para receitas quanto para despesas. */
export function TransactionList({ tipo, title, subtitle, accent, addLabel, filters }: Props) {
    const router = useRouter()
    const { transacoes, removerTransacao } = useApp()
    const [active, setActive] = useState("Todas")
    const [search, setSearch] = useState("")

    const items = useMemo(() => transacoes.filter((t) => t.tipo === tipo), [transacoes, tipo])
    const { totalDoMes, mediaMensal, maior } = useMemo(() => indicadores(items), [items])
    const totalLabel = `Total de ${title} (Mês)`

    const filtered = items.filter((t) => {
        const byFilter = active === "Todas" || t.categoria === active
        const bySearch = t.titulo.toLowerCase().includes(search.trim().toLowerCase())
        return byFilter && bySearch
    })

    function confirmRemove(t: Transacao) {
        confirmar("Excluir", `Excluir "${t.titulo}"?`, "Excluir", () => removerTransacao(t.id))
    }

    return (
        <Screen>
            <ScreenHeader
                title={title}
                subtitle={subtitle}
                action={
                    <TouchableOpacity
                        style={[styles.addBtn, { backgroundColor: accent }]}
                        activeOpacity={0.85}
                        onPress={() => router.push({ pathname: "/transacao", params: { tipo } })}
                    >
                        <Ionicons name="add" size={18} color="#fff" />
                        <Text style={styles.addText}>{addLabel}</Text>
                    </TouchableOpacity>
                }
            />

            {/* Estatísticas */}
            <View style={styles.statsRow}>
                <StatCard icon="wallet-outline" label="Total do Mês" value={brl(totalDoMes)} color={accent} />
                <StatCard icon="stats-chart-outline" label="Média Mensal" value={brl(mediaMensal)} color={accent} />
                <StatCard icon="trending-up-outline" label="Maior" value={brl(maior)} color={accent} />
            </View>

            {/* Busca */}
            <View style={{ marginTop: 16 }}>
                <SearchBar
                    placeholder={`Buscar ${title.toLowerCase()}...`}
                    value={search}
                    onChangeText={setSearch}
                />
            </View>

            {/* Chips de filtro por categoria */}
            <View style={{ marginTop: 16 }}>
                <Chips options={["Todas", ...filters]} value={active} onChange={setActive} color={accent} />
            </View>

            {/* Lista */}
            <Card style={styles.listCard}>
                {items.length === 0 ? (
                    <EmptyState
                        icon="receipt-outline"
                        title={`Nenhuma ${title.toLowerCase().slice(0, -1)} cadastrada`}
                        description={`Toque em "${addLabel}" para começar.`}
                    />
                ) : filtered.length === 0 ? (
                    <Text style={styles.emptyText}>Nenhum resultado para a busca.</Text>
                ) : (
                    filtered.map((t, i) => {
                        const visual = visualDaCategoria(t.categoria)
                        return (
                            <TouchableOpacity
                                key={t.id}
                                style={[styles.row, i < filtered.length - 1 && styles.rowDivider]}
                                activeOpacity={0.7}
                                onPress={() => router.push({ pathname: "/transacao", params: { id: t.id } })}
                            >
                                <View style={[styles.rowIcon, { backgroundColor: accent + "1A" }]}>
                                    <Ionicons name={visual.icon} size={18} color={accent} />
                                </View>
                                <View style={{ flex: 1, gap: 4 }}>
                                    <Text style={styles.rowTitle}>{t.titulo}</Text>
                                    <Tag label={t.categoria} color={visual.cor} />
                                </View>
                                <View style={styles.rowRight}>
                                    <Text style={[styles.rowValue, { color: accent }]}>{brl(t.valor)}</Text>
                                    <Text style={styles.rowDate}>{formatarData(t.data)}</Text>
                                </View>
                                <TouchableOpacity
                                    onPress={() => confirmRemove(t)}
                                    style={styles.delBtn}
                                    accessibilityLabel={`Excluir ${t.titulo}`}
                                >
                                    <Ionicons name="trash-outline" size={18} color={colors.red} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        )
                    })
                )}
            </Card>

            {/* Total */}
            {items.length > 0 ? (
                <View style={[styles.totalRow, { backgroundColor: accent + "14" }]}>
                    <View style={[styles.totalIcon, { backgroundColor: accent }]}>
                        <Ionicons name="wallet-outline" size={18} color="#fff" />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={styles.totalLabel}>{totalLabel}</Text>
                        <Text style={styles.totalMonth}>{nomeDoMes(hojeISO())}</Text>
                    </View>
                    <Text style={[styles.totalValue, { color: accent }]}>{brl(totalDoMes)}</Text>
                </View>
            ) : null}
        </Screen>
    )
}

const styles = StyleSheet.create({
    addBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 14,
        height: 40,
        borderRadius: 12,
    },
    addText: { color: "#fff", fontSize: 13, fontWeight: "700" },
    statsRow: { flexDirection: "row", gap: 10, marginTop: 18 },
    listCard: { marginTop: 16, paddingVertical: 4 },
    row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
    rowDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
    rowIcon: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: "center",
    },
    rowTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
    rowRight: { alignItems: "flex-end", marginRight: 4 },
    rowValue: { fontSize: 14, fontWeight: "800" },
    rowDate: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
    delBtn: { padding: 4 },
    emptyText: { textAlign: "center", color: colors.textMuted, paddingVertical: 24 },
    totalRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        borderRadius: 14,
        padding: 16,
        marginTop: 16,
    },
    totalIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    totalLabel: { fontSize: 14, fontWeight: "700", color: colors.text },
    totalMonth: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
    totalValue: { fontSize: 18, fontWeight: "800" },
})
