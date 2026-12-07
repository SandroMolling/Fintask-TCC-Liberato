export const colors = {
    primary: "#4F6CF3",
    primaryDark: "#3B57D6",
    bg: "#F6F7F9",
    card: "#FFFFFF",
    text: "#1B1B2A",
    textMuted: "#7A7A8C",
    border: "#ECECF1",
    green: "#21B45A",
    red: "#EF4444",
    blue: "#3B82F6",
    purple: "#8B5CF6",
    orange: "#F59E0B",
    yellow: "#D9A400",
}

export type TagColor = "green" | "red" | "blue" | "purple" | "orange" | "yellow"

export const tagColors: Record<TagColor, { bg: string; fg: string }> = {
    green: { bg: "#E6F7EE", fg: "#1FA254" },
    red: { bg: "#FDEDED", fg: "#E04545" },
    blue: { bg: "#EAF1FE", fg: "#3B82F6" },
    purple: { bg: "#F1EAFD", fg: "#8B5CF6" },
    orange: { bg: "#FFF1E0", fg: "#E08A00" },
    yellow: { bg: "#FBF2D6", fg: "#B58A00" },
}

// Formata um número como moeda brasileira: 5200 -> "R$ 5.200,00"
export function brl(value: number): string {
    const [int, dec] = Math.abs(value).toFixed(2).split(".")
    const formatted = int.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + dec
    return (value < 0 ? "- R$ " : "R$ ") + formatted
}

/** Valida formato básico de e-mail. */
export function isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

export const shadow = {
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
}
