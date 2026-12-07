package br.com.mws.backend.service;

import br.com.mws.backend.dto.AuthResponse;
import br.com.mws.backend.dto.CadastroRequest;
import br.com.mws.backend.dto.LoginRequest;
import br.com.mws.backend.model.Sessao;
import br.com.mws.backend.model.Usuario;
import br.com.mws.backend.repository.SessaoRepository;
import br.com.mws.backend.repository.UsuarioRepository;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Optional;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Regras de negócio de cadastro, login e sessão. */
@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final SessaoRepository sessoes;
    private final PasswordEncoder passwordEncoder;
    private final SecureRandom random = new SecureRandom();

    public AuthService(UsuarioRepository usuarios, SessaoRepository sessoes, PasswordEncoder passwordEncoder) {
        this.usuarios = usuarios;
        this.sessoes = sessoes;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponse cadastrar(CadastroRequest req) {
        String email = normalizarEmail(req.email());
        if (usuarios.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe uma conta com este e-mail.");
        }
        Usuario usuario = new Usuario();
        usuario.setNome(req.nome().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(req.senha()));
        usuarios.save(usuario);
        return abrirSessao(usuario);
    }

    @Transactional
    public AuthResponse login(LoginRequest req) {
        Usuario usuario = usuarios.findByEmail(normalizarEmail(req.email()))
                .filter(u -> passwordEncoder.matches(req.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos."));
        return abrirSessao(usuario);
    }

    @Transactional
    public void logout(String token) {
        sessoes.deleteById(token);
    }

    /** Devolve o id do usuário dono do token, se a sessão existir. */
    @Transactional(readOnly = true)
    public Optional<UUID> usuarioDoToken(String token) {
        return sessoes.findById(token).map(s -> s.getUsuario().getId());
    }

    private AuthResponse abrirSessao(Usuario usuario) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        sessoes.save(new Sessao(token, usuario));
        return new AuthResponse(token, usuario.getId(), usuario.getNome(), usuario.getEmail());
    }

    private String normalizarEmail(String email) {
        return email.trim().toLowerCase();
    }
}
