package br.com.mws.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MappedSuperclass;
import java.time.Instant;
import java.util.UUID;

/**
 * Campos comuns aos registros que são criados no celular (offline) e depois
 * sincronizados com o servidor: transações e tarefas.
 */
@MappedSuperclass
public abstract class RegistroSincronizavel {

    /** Gerado no celular, para o registro poder ser criado sem internet. */
    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;

    /** Momento da última alteração feita pelo usuário (relógio do celular). */
    @Column(nullable = false)
    private Instant atualizadoEm;

    /** Momento em que o servidor recebeu a alteração (relógio do servidor). */
    @Column(nullable = false)
    private Instant sincronizadoEm;

    /** Preenchido quando o registro foi excluído (exclusão lógica). */
    private Instant excluidoEm;

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Usuario getUsuario() { return usuario; }
    public void setUsuario(Usuario usuario) { this.usuario = usuario; }
    public Instant getAtualizadoEm() { return atualizadoEm; }
    public void setAtualizadoEm(Instant atualizadoEm) { this.atualizadoEm = atualizadoEm; }
    public Instant getSincronizadoEm() { return sincronizadoEm; }
    public void setSincronizadoEm(Instant sincronizadoEm) { this.sincronizadoEm = sincronizadoEm; }
    public Instant getExcluidoEm() { return excluidoEm; }
    public void setExcluidoEm(Instant excluidoEm) { this.excluidoEm = excluidoEm; }
}
