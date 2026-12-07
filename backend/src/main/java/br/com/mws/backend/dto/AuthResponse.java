package br.com.mws.backend.dto;

import java.util.UUID;

/** Resposta do cadastro e do login: o token da sessão e os dados do usuário. */
public record AuthResponse(String token, UUID id, String nome, String email) {
}
