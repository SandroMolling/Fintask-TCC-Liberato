import Svg, { Circle, G } from "react-native-svg"
import { colors } from "@/theme"

type DonutProps = {
    size?: number
    thickness?: number
    /** Porcentagem (0-100) preenchida com `color`; o restante usa `trackColor`. */
    percent: number
    color?: string
    trackColor?: string
    /** Quando true, mostra um anel cinza neutro (sem dados). */
    empty?: boolean
}

export function Donut({
    size = 140,
    thickness = 22,
    percent,
    color = colors.green,
    trackColor = colors.red,
    empty = false,
}: DonutProps) {
    const p = Math.min(100, Math.max(0, percent))
    const radius = (size - thickness) / 2
    const circumference = 2 * Math.PI * radius
    const dash = (p / 100) * circumference
    const center = size / 2

    if (empty) {
        return (
            <Svg width={size} height={size}>
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={colors.border}
                    strokeWidth={thickness}
                    fill="none"
                />
            </Svg>
        )
    }

    return (
        <Svg width={size} height={size}>
            {/* gira -90° para começar no topo */}
            <G rotation={-90} origin={`${center}, ${center}`}>
                {/* restante (despesas) */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={trackColor}
                    strokeWidth={thickness}
                    fill="none"
                />
                {/* preenchido (receitas) */}
                <Circle
                    cx={center}
                    cy={center}
                    r={radius}
                    stroke={color}
                    strokeWidth={thickness}
                    fill="none"
                    strokeDasharray={`${dash} ${circumference}`}
                    strokeLinecap="round"
                />
            </G>
        </Svg>
    )
}
