import { Button } from "@/components/Button"
import { Input } from "@/components/Input"
import { useApp } from "@/store"
import { isValidEmail } from "@/theme"
import { Link, useRouter } from "expo-router"
import { useState } from "react"
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native"
export default function Signup(){
    const router = useRouter()
    const { signUp } = useApp()
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirm, setConfirm] = useState("")

    const [erro, setErro] = useState("")
    const [enviando, setEnviando] = useState(false)

    async function handleSignUp(){
        if(!name.trim() || !email.trim() || !password.trim() || !confirm.trim()){
            setErro("Preencha todos os campos.")
            return
        }
        if(name.trim().length < 2){
            setErro("Informe seu nome completo.")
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
        if(password !== confirm){
            setErro("As senhas não conferem.")
            return
        }
        setErro("")
        setEnviando(true)
        try {
            await signUp(name.trim(), email.trim(), password)
            router.replace("/dashboard")
        } catch(e) {
            setErro(e instanceof Error ? e.message : "Não foi possível criar a conta.")
            setEnviando(false)
        }
    }

    return(
        <KeyboardAvoidingView style={{ flex: 1}} behavior={Platform.select({ ios: "padding", android: "height"})}>
            <ScrollView contentContainerStyle={{ flexGrow: 1}} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={styles.container}>
                    <Image
                        source={require("@/assets/singup.png")}
                        style={styles.illustration}
                        resizeMode="contain"
                    />

                    <Text style={styles.title}>Cadastrar</Text>
                    <Text style={styles.subtitle}>Crie sua conta para acessar.</Text>

                    <View style={styles.form}>
                        <Input placeholder="Nome" value={name} onChangeText={setName}/>
                        <Input placeholder="E-mail" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail}/>
                        <Input placeholder="Senha" secureTextEntry value={password} onChangeText={setPassword}/>
                        <Input placeholder="Confirmar Senha" secureTextEntry value={confirm} onChangeText={setConfirm}/>
                        {erro ? <Text style={styles.erro}>{erro}</Text> : null}
                        <Button label="Cadastrar" onPress={handleSignUp} loading={enviando}/>
                    </View>
                
                    <Text style={styles.footerText}>Já tem uma Conta? {""}
                        <Link href="/" style={styles.footerLink}>Entre aqui.</Link>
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