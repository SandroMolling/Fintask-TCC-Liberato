import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { useApp } from "@/store"
import { isValidEmail } from "@/theme"
import { Link, Redirect, useRouter } from "expo-router"
import { useState } from "react"
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native"
export default function Index(){
    const router = useRouter()
    const { user, signIn } = useApp()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [erro, setErro] = useState("")
    const [enviando, setEnviando] = useState(false)

    // Quem já está logado (sessão salva no aparelho) vai direto para o app.
    if(user) return <Redirect href="/dashboard" />

    async function handleSignIn(){
        if(!email.trim() || !password.trim()){
            setErro("Preencha e-mail e senha para continuar.")
            return
        }
        if(!isValidEmail(email)){
            setErro("Digite um e-mail válido, como nome@email.com.")
            return
        }
        if(password.length < 6){
            setErro("A senha deve ter pelo menos 6 caracteres.")
            return
        }
        setErro("")
        setEnviando(true)
        try {
            await signIn(email.trim(), password)
            router.replace("/dashboard")
        } catch(e) {
            setErro(e instanceof Error ? e.message : "Não foi possível entrar.")
            setEnviando(false)
        }
    }

    return(
        <KeyboardAvoidingView style={{ flex: 1}} behavior={Platform.select({ ios: "padding", android: "height"})}>
            <ScrollView contentContainerStyle={{ flexGrow: 1}} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={styles.container}>
                    <Image
                        source={require("@/assets/logoMWS.png")}
                        style={styles.illustration}
                        resizeMode="contain"
                    />

                    <Text style={styles.title}>Entrar</Text>
                    <Text style={styles.subtitle}>Acesse sua conta com e-mail e senha.</Text>

                    <View style={styles.form}>
                        <Input placeholder="E-mail" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail}/>
                        <Input placeholder="Senha" secureTextEntry value={password} onChangeText={setPassword}/>
                        {erro ? <Text style={styles.erro}>{erro}</Text> : null}
                        <Button label="Entrar" onPress={handleSignIn} loading={enviando}/>
                    </View>
                
                    <Text style={styles.footerText}>Não tem uma Conta? {""}
                        <Link href="/signup" style={styles.footerLink}>Cadastre-se aqui.</Link>
                    </Text>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
        
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#FDFDFD",
        padding: 32,
        width: "100%",
        maxWidth: 480,
        alignSelf: "center",
    },
    illustration: {
        width: "100%",
        height: 330,
        marginTop: 25
    },
    title: {
        fontSize: 32,
        fontWeight: 900,
    },
    subtitle: {
        fontSize: 16,
    },
    form: {
        marginTop: 24,
        gap: 12,
    },
    erro: {
        color: "#E04545",
        fontSize: 14,
    },
    footerText: {
        textAlign: "center",
        marginTop: 24,
        color: "#585860"
    },
    footerLink: {
        color: "#4F6CF3",
        fontWeight: 700,
    },
})