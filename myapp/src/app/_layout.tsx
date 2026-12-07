import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import { criarTabelas } from "@/data/db";
import { AppProvider } from "@/store";

export default function Layout() {
    return (
        <SQLiteProvider databaseName="mws.db" onInit={criarTabelas}>
            <AppProvider>
                <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="transacao" options={{ presentation: "modal", headerShown: true }} />
                    <Stack.Screen name="tarefa" options={{ presentation: "modal", headerShown: true }} />
                </Stack>
            </AppProvider>
        </SQLiteProvider>
    )
}
