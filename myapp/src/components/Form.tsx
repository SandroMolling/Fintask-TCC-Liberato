import { ReactNode } from "react"
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native"
import { colors } from "@/theme"

/** Estrutura das telas de formulário: rolagem, teclado e largura máxima. */
export function FormScreen({ children }: { children: ReactNode }) {
    return (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.select({ ios: "padding", android: "height" })}>
            <ScrollView
                style={styles.flex}
                contentContainerStyle={styles.scroll}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.inner}>{children}</View>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

/** Um campo do formulário com o rótulo acima. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <View style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            {children}
        </View>
    )
}

export function FormError({ message }: { message: string }) {
    return message ? <Text style={styles.error}>{message}</Text> : null
}

const styles = StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.card },
    scroll: { alignItems: "center", paddingBottom: 32 },
    inner: { width: "100%", maxWidth: 480, padding: 20, gap: 18 },
    field: { gap: 8 },
    label: { fontSize: 13, fontWeight: "700", color: colors.text },
    error: { color: colors.red, fontSize: 14 },
})
