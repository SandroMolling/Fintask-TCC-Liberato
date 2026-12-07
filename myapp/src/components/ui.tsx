import { Ionicons } from "@expo/vector-icons"
import { ReactNode } from "react"
import {
    ScrollView,
    StyleProp,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    ViewStyle,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useApp } from "@/store"
import { colors, shadow, TagColor, tagColors } from "@/theme"

/**
 * Estrutura de tela: área segura + scroll + conteúdo centralizado com
 * largura máxima (evita que a UI estique em telas largas / web).
 */
export function Screen({
    children,
    floating,
}: {
    children: ReactNode
    floating?: ReactNode
}) {
    return (
        <SafeAreaView style={styles.screenSafe} edges={["top"]}>
            <ScrollView
                contentContainerStyle={styles.screenScroll}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.screenInner}>{children}</View>
            </ScrollView>
            {floating}
        </SafeAreaView>
    )
}

/** Estado vazio com ícone e mensagem. */
export function EmptyState({
    icon = "documents-outline",
    title,
    description,
}: {
    icon?: keyof typeof Ionicons.glyphMap
    title: string
    description?: string
}) {
    return (
        <View style={styles.empty}>
            <View style={styles.emptyIcon}>
                <Ionicons name={icon} size={26} color={colors.textMuted} />
            </View>
            <Text style={styles.emptyTitle}>{title}</Text>
            {description ? <Text style={styles.emptyDesc}>{description}</Text> : null}
        </View>
    )
}

/** Container branco arredondado com sombra suave. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
    return <View style={[styles.card, style]}>{children}</View>
}

/** Etiqueta colorida (categoria / prioridade). */
export function Tag({ label, color = "blue" }: { label: string; color?: TagColor }) {
    const c = tagColors[color]
    return (
        <View style={[styles.tag, { backgroundColor: c.bg }]}>
            <Text style={[styles.tagText, { color: c.fg }]}>{label}</Text>
        </View>
    )
}

/** Mostra se os dados do aparelho já foram enviados ao servidor. */
export function SyncBadge() {
    const { statusSync, pendentes } = useApp()
    const info = {
        ok: { icon: "cloud-done-outline", cor: colors.green, texto: "Sincronizado" },
        sincronizando: { icon: "sync-outline", cor: colors.blue, texto: "Sincronizando..." },
        offline: {
            icon: "cloud-offline-outline",
            cor: colors.orange,
            texto: pendentes > 0 ? `Offline · ${pendentes} a enviar` : "Offline",
        },
    } as const
    const { icon, cor, texto } = info[statusSync]
    return (
        <View style={[styles.syncBadge, { backgroundColor: cor + "1A" }]}>
            <Ionicons name={icon} size={14} color={cor} />
            <Text style={[styles.syncText, { color: cor }]}>{texto}</Text>
        </View>
    )
}

/** Cabeçalho de tela: situação da sincronização, título, subtítulo e ação opcional. */
export function ScreenHeader({
    title,
    subtitle,
    action,
}: {
    title: string
    subtitle?: string
    action?: ReactNode
}) {
    return (
        <View>
            <View style={styles.headerTopRow}>
                <SyncBadge />
            </View>
            <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.headerTitle}>{title}</Text>
                    {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
                </View>
                {action}
            </View>
        </View>
    )
}

/** Título de seção com ação opcional ("Ver todas"). */
export function SectionTitle({
    title,
    action,
    onPressAction,
}: {
    title: string
    action?: string
    onPressAction?: () => void
}) {
    return (
        <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>{title}</Text>
            {action ? (
                <TouchableOpacity onPress={onPressAction} activeOpacity={0.7}>
                    <Text style={styles.sectionAction}>{action}</Text>
                </TouchableOpacity>
            ) : null}
        </View>
    )
}

/** Cartão de estatística com ícone, rótulo e valor. */
export function StatCard({
    icon,
    label,
    value,
    color = colors.text,
    style,
}: {
    icon: keyof typeof Ionicons.glyphMap
    label: string
    value: string
    color?: string
    style?: StyleProp<ViewStyle>
}) {
    return (
        <Card style={[styles.statCard, style]}>
            <View style={[styles.statIcon, { backgroundColor: color + "1A" }]}>
                <Ionicons name={icon} size={18} color={color} />
            </View>
            <Text style={styles.statLabel}>{label}</Text>
            <Text style={[styles.statValue, { color }]}>{value}</Text>
        </Card>
    )
}

/** Barra de busca. */
export function SearchBar({
    placeholder = "Buscar...",
    value,
    onChangeText,
}: {
    placeholder?: string
    value?: string
    onChangeText?: (t: string) => void
}) {
    return (
        <View style={styles.searchBox}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
                placeholder={placeholder}
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
                value={value}
                onChangeText={onChangeText}
            />
        </View>
    )
}

/** Fileira de opções em que uma fica selecionada (categorias, prioridades, filtros). */
export function Chips<T extends string>({
    options,
    value,
    onChange,
    color = colors.primary,
    label = (o) => o,
    wrap = false,
}: {
    options: readonly T[]
    value: T
    onChange: (o: T) => void
    color?: string
    label?: (o: T) => string
    /** Quebra em várias linhas em vez de rolar na horizontal. */
    wrap?: boolean
}) {
    const chips = options.map((o) => {
        const on = value === o
        return (
            <TouchableOpacity
                key={o}
                onPress={() => onChange(o)}
                activeOpacity={0.8}
                style={[styles.chip, on && { backgroundColor: color, borderColor: color }]}
            >
                <Text style={[styles.chipText, on && { color: "#fff" }]}>{label(o)}</Text>
            </TouchableOpacity>
        )
    })
    if (wrap) return <View style={styles.chipsWrap}>{chips}</View>
    return (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {chips}
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    screenSafe: { flex: 1, backgroundColor: colors.bg },
    screenScroll: { alignItems: "center", paddingBottom: 32 },
    screenInner: { width: "100%", maxWidth: 480, padding: 20 },
    empty: { alignItems: "center", paddingVertical: 28, gap: 8 },
    emptyIcon: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.bg,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 4,
    },
    emptyTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
    emptyDesc: { fontSize: 13, color: colors.textMuted, textAlign: "center", maxWidth: 260 },
    card: {
        backgroundColor: colors.card,
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadow,
    },
    tag: {
        alignSelf: "flex-start",
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 999,
    },
    tagText: { fontSize: 11, fontWeight: "700" },
    headerTopRow: { flexDirection: "row", justifyContent: "flex-end", marginBottom: 10 },
    headerRow: { flexDirection: "row", alignItems: "center", gap: 12 },
    syncBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
    },
    syncText: { fontSize: 11, fontWeight: "700" },
    headerTitle: { fontSize: 26, fontWeight: "800", color: colors.text },
    headerSubtitle: { fontSize: 14, color: colors.textMuted, marginTop: 2 },
    sectionRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 12,
    },
    sectionTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
    sectionAction: { fontSize: 13, fontWeight: "700", color: colors.primary },
    statCard: { flex: 1, padding: 12, gap: 4 },
    statIcon: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 4,
    },
    statLabel: { fontSize: 11, color: colors.textMuted },
    statValue: { fontSize: 15, fontWeight: "800" },
    searchBox: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
    },
    searchInput: { flex: 1, fontSize: 14, color: colors.text },
    chipsRow: { gap: 8 },
    chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    chip: {
        paddingHorizontal: 16,
        height: 36,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.card,
        alignItems: "center",
        justifyContent: "center",
    },
    chipText: { fontSize: 13, fontWeight: "600", color: colors.text },
})
