package br.com.mws.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.util.List;

/**
 * O que o app envia ao sincronizar: os registros alterados no celular desde a
 * última sincronização e o momento (informado pelo servidor) dessa última vez.
 * Na primeira sincronização, ultimaSincronizacao vem nulo.
 */
public record SincronizacaoRequest(
        Instant ultimaSincronizacao,
        @NotNull List<@Valid TransacaoDTO> transacoes,
        @NotNull List<@Valid TarefaDTO> tarefas) {
}
