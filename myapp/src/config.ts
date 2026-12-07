import Constants from "expo-constants"
import { Platform } from "react-native"

/**
 * Endereço da API Spring Boot.
 *
 * Por padrão usa a mesma máquina em que o Expo está rodando (porta 8080), o
 * que funciona tanto no navegador quanto no celular ligado na mesma rede.
 * Para apontar para um servidor na nuvem, defina EXPO_PUBLIC_API_URL no
 * arquivo .env (ex.: EXPO_PUBLIC_API_URL=https://minha-api.exemplo.com).
 */
function hostPadrao(): string {
    const hostDoExpo = Constants.expoConfig?.hostUri?.split(":")[0]
    if (hostDoExpo) return hostDoExpo
    if (Platform.OS === "web" && typeof window !== "undefined") return window.location.hostname
    return "localhost"
}

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${hostPadrao()}:8080`
