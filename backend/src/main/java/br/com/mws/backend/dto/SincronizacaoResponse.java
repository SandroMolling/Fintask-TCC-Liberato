package br.com.mws.backend.dto;

import java.time.Instant;
import java.util.List;

/**
 * O que o servidor devolve: tudo que mudou desde a última sincronização do app
 * e o momento desta sincronização, que o app guarda para a próxima vez.
 */
public record SincronizacaoResponse(
        Instant sincronizadoEm,
        List<TransacaoDTO> transacoes,
        List<TarefaDTO> tarefas) {
}
