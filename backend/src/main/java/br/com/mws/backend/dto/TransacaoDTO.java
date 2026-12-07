package br.com.mws.backend.dto;

import br.com.mws.backend.model.TipoTransacao;
import br.com.mws.backend.model.Transacao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record TransacaoDTO(
        @NotNull UUID id,
        @NotNull TipoTransacao tipo,
        @NotBlank @Size(max = 120) String titulo,
        @NotBlank @Size(max = 60) String categoria,
        @NotNull @Positive BigDecimal valor,
        @NotNull LocalDate data,
        @NotNull Instant atualizadoEm,
        Instant excluidoEm) {

    public static TransacaoDTO de(Transacao t) {
        return new TransacaoDTO(t.getId(), t.getTipo(), t.getTitulo(), t.getCategoria(),
                t.getValor(), t.getData(), t.getAtualizadoEm(), t.getExcluidoEm());
    }
}
