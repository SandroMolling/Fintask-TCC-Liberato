import { Alert, Platform } from "react-native"

/**
 * Pede confirmação antes de uma ação. No celular usa o Alert nativo; no
 * navegador usa window.confirm, pois lá o Alert do React Native não aparece.
 */
export function confirmar(titulo: string, mensagem: string, rotuloAcao: string, aoConfirmar: () => void) {
    if (Platform.OS === "web") {
        if (window.confirm(`${titulo}\n\n${mensagem}`)) aoConfirmar()
        return
    }
    Alert.alert(titulo, mensagem, [
        { text: "Cancelar", style: "cancel" },
        { text: rotuloAcao, style: "destructive", onPress: aoConfirmar },
    ])
}
