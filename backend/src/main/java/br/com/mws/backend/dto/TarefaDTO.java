package br.com.mws.backend.dto;

import br.com.mws.backend.model.Prioridade;
import br.com.mws.backend.model.Tarefa;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TarefaDTO(
        @NotNull UUID id,
        @NotBlank @Size(max = 120) String titulo,
        @NotBlank @Size(max = 60) String categoria,
        @NotNull Prioridade prioridade,
        @NotNull LocalDate dataPrazo,
        boolean concluida,
        @NotNull Instant atualizadoEm,
        Instant excluidoEm) {

    public static TarefaDTO de(Tarefa t) {
        return new TarefaDTO(t.getId(), t.getTitulo(), t.getCategoria(), t.getPrioridade(),
                t.getDataPrazo(), t.isConcluida(), t.getAtualizadoEm(), t.getExcluidoEm());
    }
}
