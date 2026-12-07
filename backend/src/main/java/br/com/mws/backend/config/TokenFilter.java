package br.com.mws.backend.config;

import br.com.mws.backend.service.AuthService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/**
 * Lê o cabeçalho "Authorization: Bearer <token>" de cada requisição e, se o
 * token for de uma sessão válida, identifica o usuário para o Spring Security.
 */
@Component
public class TokenFilter extends OncePerRequestFilter {

    private static final String PREFIXO = "Bearer ";

    private final AuthService authService;

    public TokenFilter(AuthService authService) {
        this.authService = authService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecalho = request.getHeader("Authorization");
        if (cabecalho != null && cabecalho.startsWith(PREFIXO)) {
            String token = cabecalho.substring(PREFIXO.length());
            authService.usuarioDoToken(token).ifPresent(usuarioId ->
                    SecurityContextHolder.getContext().setAuthentication(
                            new UsernamePasswordAuthenticationToken(usuarioId, token, List.of())));
        }
        chain.doFilter(request, response);
    }
}
