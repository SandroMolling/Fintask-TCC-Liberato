import { Ionicons } from "@expo/vector-icons"
import { Redirect, Tabs } from "expo-router"
import { useApp } from "@/store"
import { colors } from "@/theme"

export default function TabsLayout() {
    const { user } = useApp()
    // As abas só existem para quem está logado.
    if (!user) return <Redirect href="/" />

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textMuted,
                tabBarStyle: {
                    height: 64,
                    paddingBottom: 6,
                    paddingTop: 4,
                    borderTopColor: colors.border,
                    backgroundColor: colors.card,
                },
                tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
            }}
        >
            <Tabs.Screen
                name="dashboard"
                options={{
                    title: "Dashboard",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home-outline" size={size} color={String(color)} />
                    ),
                }}
            />
            <Tabs.Screen
                name="receitas"
                options={{
                    title: "Receitas",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="arrow-up-circle-outline" size={size} color={String(color)} />
                    ),
                }}
            />
            <Tabs.Screen
                name="despesas"
                options={{
                    title: "Despesas",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="arrow-down-circle-outline" size={size} color={String(color)} />
                    ),
                }}
            />
            <Tabs.Screen
                name="tarefas"
                options={{
                    title: "Tarefas",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="checkbox-outline" size={size} color={String(color)} />
                    ),
                }}
            />
            <Tabs.Screen
                name="mais"
                options={{
                    title: "Mais",
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="grid-outline" size={size} color={String(color)} />
                    ),
                }}
            />
        </Tabs>
    )
}
