import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, TouchableOpacityProps } from "react-native";

type ButtonProps = TouchableOpacityProps & {
    label: string
    /** Mostra um indicador de carregamento e impede novos toques. */
    loading?: boolean
}

export function Button({ label, loading = false, disabled, style, ...rest}: ButtonProps) {
    return(
        <TouchableOpacity
            style={[styles.container, (loading || disabled) && styles.disabled, style]}
            activeOpacity={0.8}
            disabled={loading || disabled}
            {...rest}
        >
            {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.label}>{label}</Text>}
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        width: "100%",
        height: 48,
        backgroundColor: "#3366FF",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 8,
    },
    disabled: {
        opacity: 0.6,
    },
    label: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: 600,
    }
})
