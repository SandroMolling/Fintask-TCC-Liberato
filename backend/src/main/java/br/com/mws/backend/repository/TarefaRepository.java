package br.com.mws.backend.repository;

import br.com.mws.backend.model.Tarefa;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TarefaRepository extends JpaRepository<Tarefa, UUID> {
    /** Tarefas do usuário que o servidor recebeu depois do momento informado. */
    List<Tarefa> findByUsuarioIdAndSincronizadoEmAfter(UUID usuarioId, Instant momento);
}
