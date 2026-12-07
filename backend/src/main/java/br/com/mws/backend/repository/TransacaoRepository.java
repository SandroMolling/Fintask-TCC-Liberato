package br.com.mws.backend.repository;

import br.com.mws.backend.model.Transacao;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransacaoRepository extends JpaRepository<Transacao, UUID> {
    /** Transações do usuário que o servidor recebeu depois do momento informado. */
    List<Transacao> findByUsuarioIdAndSincronizadoEmAfter(UUID usuarioId, Instant momento);
}
