// Funções de data e de valor. As datas são guardadas como texto "AAAA-MM-DD",
// que pode ser comparado e ordenado diretamente.

const pad = (n: number) => String(n).padStart(2, "0")

function paraISO(d: Date): string {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function hojeISO(): string {
    return paraISO(new Date())
}

export function somarDias(iso: string, dias: number): string {
    const [a, m, d] = iso.split("-").map(Number)
    return paraISO(new Date(a, m - 1, d + dias))
}

/** "2026-11-17" -> "17/11/2026" */
export function formatarData(iso: string): string {
    const [a, m, d] = iso.split("-")
    return `${d}/${m}/${a}`
}

/** "2026-11-17" -> "17/11" */
export function dataCurta(iso: string): string {
    return formatarData(iso).slice(0, 5)
}

/** "17/11/2026" -> "2026-11-17"; devolve null se a data não existir. */
export function lerData(texto: string): string | null {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto.trim())
    if (!m) return null
    const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])]
    const d = new Date(ano, mes - 1, dia)
    const existe = d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia
    return existe ? paraISO(d) : null
}

/** Coloca as barras enquanto o usuário digita: "17112026" -> "17/11/2026". */
export function mascararData(texto: string): string {
    const n = texto.replace(/\D/g, "").slice(0, 8)
    return [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join("/")
}

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"]

/** "2026-11-17" -> "Novembro/2026" */
export function nomeDoMes(iso: string): string {
    const [a, m] = iso.split("-")
    return `${MESES[Number(m) - 1]}/${a}`
}

/** "1.234,56" ou "1234.56" -> 1234.56; devolve null se não for um valor positivo. */
export function lerValor(texto: string): number | null {
    const limpo = texto.trim().replace(/^R\$\s*/, "")
    const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo
    if (!/^\d+(\.\d+)?$/.test(normalizado)) return null
    const valor = Math.round(Number(normalizado) * 100) / 100
    return valor > 0 ? valor : null
}

/** 1234.5 -> "1234,50" (para preencher o campo ao editar). */
export function valorParaCampo(valor: number): string {
    return valor.toFixed(2).replace(".", ",")
}
