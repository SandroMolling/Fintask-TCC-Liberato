package br.com.mws.backend;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

/** Sobe a API inteira (com banco H2 em memória) e faz chamadas HTTP de verdade. */
@SpringBootTest(webEnvironment = WebEnvironment.RANDOM_PORT)
class BackendApplicationTests {

    private static final String ID_TX = "11111111-1111-4111-8111-111111111111";
    private static final String ID_TAREFA = "22222222-2222-4222-8222-222222222222";

    @Value("${local.server.port}")
    int porta;

    private final HttpClient http = HttpClient.newHttpClient();

    private HttpResponse<String> post(String caminho, String token, String json) throws Exception {
        HttpRequest.Builder req = HttpRequest.newBuilder(URI.create("http://localhost:" + porta + caminho))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json));
        if (token != null) req.header("Authorization", "Bearer " + token);
        return http.send(req.build(), HttpResponse.BodyHandlers.ofString());
    }

    private String campo(String json, String nome) {
        Matcher m = Pattern.compile("\"" + nome + "\":\"([^\"]+)\"").matcher(json);
        assertTrue(m.find(), "campo " + nome + " não encontrado em " + json);
        return m.group(1);
    }

    private String cadastrar(String email) throws Exception {
        HttpResponse<String> r = post("/api/auth/cadastro", null,
                "{\"nome\":\"Ana\",\"email\":\"" + email + "\",\"senha\":\"segredo1\"}");
        assertEquals(201, r.statusCode(), r.body());
        return campo(r.body(), "token");
    }

    private String transacao(String titulo, String atualizadoEm, String excluidoEm) {
        return "{\"id\":\"" + ID_TX + "\",\"tipo\":\"RECEITA\",\"titulo\":\"" + titulo
                + "\",\"categoria\":\"Trabalho\",\"valor\":3200.50,\"data\":\"2026-11-05\",\"atualizadoEm\":\""
                + atualizadoEm + "\",\"excluidoEm\":" + (excluidoEm == null ? "null" : "\"" + excluidoEm + "\"") + "}";
    }

    private String sync(String desde, String transacoes, String tarefas) {
        return "{\"ultimaSincronizacao\":" + (desde == null ? "null" : "\"" + desde + "\"")
                + ",\"transacoes\":[" + transacoes + "],\"tarefas\":[" + tarefas + "]}";
    }

    @Test
    void cadastroLoginELogout() throws Exception {
        String token = cadastrar("Login@Email.com");

        assertEquals(409, post("/api/auth/cadastro", null,
                "{\"nome\":\"Ana\",\"email\":\"login@email.com\",\"senha\":\"segredo1\"}").statusCode());
        assertEquals(400, post("/api/auth/cadastro", null,
                "{\"nome\":\"Ana\",\"email\":\"outra@email.com\",\"senha\":\"123\"}").statusCode());

        HttpResponse<String> errado = post("/api/auth/login", null,
                "{\"email\":\"login@email.com\",\"senha\":\"errada99\"}");
        assertEquals(401, errado.statusCode());
        assertTrue(errado.body().contains("mensagem"), errado.body());

        HttpResponse<String> certo = post("/api/auth/login", null,
                "{\"email\":\"login@email.com\",\"senha\":\"segredo1\"}");
        assertEquals(200, certo.statusCode(), certo.body());
        assertFalse(certo.body().toLowerCase().contains("senha"), "a resposta não pode expor a senha");

        assertEquals(401, post("/api/sincronizacao", null, sync(null, "", "")).statusCode());
        assertEquals(401, post("/api/sincronizacao", "token-invalido", sync(null, "", "")).statusCode());
        assertEquals(200, post("/api/sincronizacao", token, sync(null, "", "")).statusCode());

        assertEquals(204, post("/api/auth/logout", token, "").statusCode());
        assertEquals(401, post("/api/sincronizacao", token, sync(null, "", "")).statusCode());
    }

    @Test
    void sincronizacaoEntreDoisAparelhos() throws Exception {
        String aparelhoA = cadastrar("sync@email.com");
        String aparelhoB = campo(post("/api/auth/login", null,
                "{\"email\":\"sync@email.com\",\"senha\":\"segredo1\"}").body(), "token");
        String outroUsuario = cadastrar("intruso@email.com");

        String tarefa = "{\"id\":\"" + ID_TAREFA + "\",\"titulo\":\"Entregar TCC\",\"categoria\":\"Estudos\","
                + "\"prioridade\":\"ALTA\",\"dataPrazo\":\"2026-11-30\",\"concluida\":false,"
                + "\"atualizadoEm\":\"2026-11-17T10:00:00.000Z\",\"excluidoEm\":null}";

        // A envia uma transação e uma tarefa; não recebe de volta o que acabou de enviar.
        HttpResponse<String> envioA = post("/api/sincronizacao", aparelhoA,
                sync(null, transacao("Salario", "2026-11-17T10:00:00.000Z", null), tarefa));
        assertEquals(200, envioA.statusCode(), envioA.body());
        assertFalse(envioA.body().contains("Salario"), envioA.body());
        String cursorA = campo(envioA.body(), "sincronizadoEm");

        // B (mesmo usuário, primeira sincronização) recebe os dois registros.
        HttpResponse<String> primeiraB = post("/api/sincronizacao", aparelhoB, sync(null, "", ""));
        assertTrue(primeiraB.body().contains("Salario") && primeiraB.body().contains("Entregar TCC"), primeiraB.body());
        assertTrue(primeiraB.body().contains("3200.5"), primeiraB.body());
        String cursorB = campo(primeiraB.body(), "sincronizadoEm");

        // Outro usuário não enxerga nada e não consegue sobrescrever o registro alheio.
        HttpResponse<String> intruso = post("/api/sincronizacao", outroUsuario,
                sync(null, transacao("Invadido", "2026-11-17T23:00:00.000Z", null), ""));
        assertFalse(intruso.body().contains("Salario"), intruso.body());

        Thread.sleep(5);
        // B edita com data mais nova: vence. Uma edição mais antiga de A é ignorada.
        post("/api/sincronizacao", aparelhoB, sync(cursorB, transacao("Salario novembro", "2026-11-17T12:00:00.000Z", null), ""));
        HttpResponse<String> atrasadoA = post("/api/sincronizacao", aparelhoA,
                sync(cursorA, transacao("Edicao antiga", "2026-11-17T11:00:00.000Z", null), ""));
        assertTrue(atrasadoA.body().contains("Salario novembro"), atrasadoA.body());
        assertFalse(atrasadoA.body().contains("Invadido"), atrasadoA.body());
        assertFalse(atrasadoA.body().contains("Entregar TCC"), "tarefa não mudou, não deve voltar: " + atrasadoA.body());
        cursorA = campo(atrasadoA.body(), "sincronizadoEm");

        Thread.sleep(5);
        // A exclui; B recebe a exclusão.
        post("/api/sincronizacao", aparelhoA, sync(cursorA,
                transacao("Salario novembro", "2026-11-17T13:00:00.000Z", "2026-11-17T13:00:00.000Z"), ""));
        HttpResponse<String> exclusaoB = post("/api/sincronizacao", aparelhoB, sync(cursorB, "", ""));
        assertTrue(exclusaoB.body().contains("\"excluidoEm\":\"2026-11-17T13:00:00Z\""), exclusaoB.body());
    }
}
