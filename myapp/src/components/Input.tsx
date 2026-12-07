import { StyleSheet, TextInput, TextInputProps } from "react-native"
import { colors } from "@/theme"

export function Input({ style, ...rest } : TextInputProps) {
    // A cor do texto é definida aqui: sem isso, com o celular em modo escuro,
    // o Android escreve em branco sobre o fundo branco do campo.
    return <TextInput style={[styles.input, style]} placeholderTextColor={colors.textMuted} {...rest}/>
}

const styles = StyleSheet.create({
    input: {
        width: "100%",
        height: 48,
        borderWidth: 1,
        borderColor: "#DCDCDC",
        borderRadius: 8,
        fontSize: 16,
        paddingLeft: 12,
        color: colors.text,
        backgroundColor: "#FFFFFF",
    },
})
