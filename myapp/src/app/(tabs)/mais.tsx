import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { confirmar } from "@/components/dialogo"
import { Card, Screen, SyncBadge, Tag } from "@/components/ui"
import { useApp } from "@/store"
import { colors } from "@/theme"

/** Funcionalidades planejadas para as próximas versões do aplicativo. */
const EM_BREVE: { icon: keyof typeof Ionicons.glyphMap; label: string }[] = [
    { icon: "notifications-outline", label: "Notificações de tarefas" },
    { icon: "pie-chart-outline", label: "Orçamento mensal" },
    { icon: "bar-chart-outline", label: "Relatórios financeiros" },
    { icon: "key-outline", label: "Recuperação de senha" },
    { icon: "person-outline", label: "Edição do perfil" },
]

export default function Mais() {
    const router = useRouter()
    const { user, signOut, sincronizar, statusSync, pendentes } = useApp()

    function logout() {
        const aviso = pendentes > 0
            ? `Há ${pendentes} alteração(ões) ainda não enviada(s) ao servidor, que será(ão) perdida(s). Deseja sair mesmo assim?`
            : "Deseja realmente sair?"
        confirmar("Sair", aviso, "Sair", async () => {
            await signOut()
            router.replace("/")
        })
    }

    return (
        <Screen>
            <Text style={styles.title}>Mais</Text>

            {/* Perfil */}
            <Card style={styles.profile}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {(user?.name ?? "U").charAt(0).toUpperCase()}
                    </Text>
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={styles.profileName}>{user?.name}</Text>
                    <Text style={styles.profileEmail}>{user?.email}</Text>
                </View>
            </Card>

            {/* Sincronização */}
            <Card style={{ marginTop: 16, gap: 12 }}>
                <View style={styles.syncRow}>
                    <Text style={styles.syncTitle}>Sincronização</Text>
                    <SyncBadge />
                </View>
                <Text style={styles.syncDesc}>
                    {pendentes > 0
                        ? `${pendentes} alteração(ões) guardada(s) neste aparelho aguardando envio ao servidor.`
                        : "Todos os dados deste aparelho já estão salvos no servidor."}
                    {" "}O app funciona sem internet e envia as alterações quando a conexão voltar.
                </Text>
                <TouchableOpacity
                    style={styles.syncBtn}
                    activeOpacity={0.8}
                    onPress={sincronizar}
                    disabled={statusSync === "sincronizando"}
                >
                    <Ionicons name="sync-outline" size={18} color={colors.primary} />
                    <Text style={styles.syncBtnText}>Sincronizar agora</Text>
                </TouchableOpacity>
            </Card>

            {/* Próximas funcionalidades (ainda não disponíveis) */}
            <Card style={{ marginTop: 16, paddingVertical: 12 }}>
                <Text style={[styles.syncTitle, { marginBottom: 4 }]}>Próximas funcionalidades</Text>
                {EM_BREVE.map((item, i) => (
                    <View key={item.label} style={[styles.soonRow, i < EM_BREVE.length - 1 && styles.soonDivider]}>
                        <Ionicons name={item.icon} size={18} color={colors.textMuted} />
                        <Text style={styles.soonLabel}>{item.label}</Text>
                        <Tag label="Em breve" color="blue" />
                    </View>
                ))}
            </Card>

            {/* Sair */}
            <TouchableOpacity style={styles.logout} activeOpacity={0.8} onPress={logout}>
                <Ionicons name="log-out-outline" size={20} color={colors.red} />
                <Text style={styles.logoutText}>Sair</Text>
            </TouchableOpacity>
        </Screen>
    )
}

const styles = StyleSheet.create({
    title: { fontSize: 26, fontWeight: "800", color: colors.text, marginBottom: 16 },
    profile: { flexDirection: "row", alignItems: "center", gap: 14 },
    avatar: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: colors.primary,
        alignItems: "center",
        justifyContent: "center",
    },
    avatarText: { color: "#fff", fontSize: 22, fontWeight: "800" },
    profileName: { fontSize: 16, fontWeight: "800", color: colors.text },
    profileEmail: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
    syncRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
    syncTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
    syncDesc: { fontSize: 13, color: colors.textMuted, lineHeight: 19 },
    syncBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        height: 44,
        borderRadius: 12,
        backgroundColor: colors.primary + "1A",
    },
    soonRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11 },
    soonDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
    soonLabel: { flex: 1, fontSize: 14, color: colors.text },
    syncBtnText: { color: colors.primary, fontSize: 14, fontWeight: "700" },
    logout: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginTop: 20,
        height: 50,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.red + "55",
        backgroundColor: colors.red + "10",
    },
    logoutText: { color: colors.red, fontSize: 15, fontWeight: "700" },
})
