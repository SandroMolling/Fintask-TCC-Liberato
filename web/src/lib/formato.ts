// Formatação de valores e datas. As datas são texto "AAAA-MM-DD".

const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

/** 5200 -> "R$ 5.200,00" */
export const brl = (valor: number) => moeda.format(valor)

const pad = (n: number) => String(n).padStart(2, "0")
const paraISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const hojeISO = () => paraISO(new Date())

export function somarDias(iso: string, dias: number): string {
    const [a, m, d] = iso.split("-").map(Number)
    return paraISO(new Date(a, m - 1, d + dias))
}

/** "2026-11-17" -> "17/11/2026" */
export function formatarData(iso: string): string {
    const [a, m, d] = iso.split("-")
    return `${d}/${m}/${a}`
}

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]

/** "2026-11" ou "2026-11-17" -> "Novembro de 2026" */
export function nomeDoMes(iso: string): string {
    const [a, m] = iso.split("-")
    return `${MESES[Number(m) - 1]} de ${a}`
}

/** "2026-11" -> "nov" */
export const mesCurto = (iso: string) => MESES[Number(iso.split("-")[1]) - 1].slice(0, 3).toLowerCase()

/** "1.234,56" ou "1234.56" -> 1234.56; devolve null se não for um valor positivo. */
export function lerValor(texto: string): number | null {
    const limpo = texto.trim().replace(/^R\$\s*/, "")
    const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo
    if (!/^\d+(\.\d+)?$/.test(normalizado)) return null
    const valor = Math.round(Number(normalizado) * 100) / 100
    return valor > 0 ? valor : null
}

/** 1234.5 -> "1234,50" (para preencher o campo ao editar). */
export const valorParaCampo = (valor: number) => valor.toFixed(2).replace(".", ",")

export const emailValido = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())

/** Identificador único gerado no navegador (funciona também fora de HTTPS). */
export function novoId(): string {
    if (typeof crypto.randomUUID === "function") return crypto.randomUUID()
    const b = crypto.getRandomValues(new Uint8Array(16))
    b[6] = (b[6] & 0x0f) | 0x40
    b[8] = (b[8] & 0x3f) | 0x80
    const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("")
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`
}
