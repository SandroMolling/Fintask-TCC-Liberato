package br.com.mws.backend.service;

import br.com.mws.backend.dto.SincronizacaoRequest;
import br.com.mws.backend.dto.SincronizacaoResponse;
import br.com.mws.backend.dto.TarefaDTO;
import br.com.mws.backend.dto.TransacaoDTO;
import br.com.mws.backend.model.RegistroSincronizavel;
import br.com.mws.backend.model.Tarefa;
import br.com.mws.backend.model.Transacao;
import br.com.mws.backend.model.Usuario;
import br.com.mws.backend.repository.TarefaRepository;
import br.com.mws.backend.repository.TransacaoRepository;
import br.com.mws.backend.repository.UsuarioRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Supplier;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Sincronização entre o banco local do celular (SQLite) e o banco do servidor.
 *
 * 1. Grava o que o app enviou. Se o mesmo registro já existe no servidor,
 *    vence a alteração mais recente (campo atualizadoEm).
 * 2. Devolve tudo que chegou ao servidor desde a última sincronização do app,
 *    inclusive alterações feitas pelo mesmo usuário em outro aparelho.
 */
@Service
public class SincronizacaoService {

    private final UsuarioRepository usuarios;
    private final TransacaoRepository transacoes;
    private final TarefaRepository tarefas;

    public SincronizacaoService(UsuarioRepository usuarios, TransacaoRepository transacoes, TarefaRepository tarefas) {
        this.usuarios = usuarios;
        this.transacoes = transacoes;
        this.tarefas = tarefas;
    }

    @Transactional
    public SincronizacaoResponse sincronizar(UUID usuarioId, SincronizacaoRequest req) {
        Usuario usuario = usuarios.getReferenceById(usuarioId);
        // Milissegundos, a mesma precisão das datas no JavaScript do app.
        Instant agora = Instant.now().truncatedTo(ChronoUnit.MILLIS);
        Instant desde = req.ultimaSincronizacao() != null ? req.ultimaSincronizacao() : Instant.EPOCH;

        // Busca antes de gravar, para não devolver ao app o que ele acabou de enviar.
        List<Transacao> transacoesAlteradas = transacoes.findByUsuarioIdAndSincronizadoEmAfter(usuarioId, desde);
        List<Tarefa> tarefasAlteradas = tarefas.findByUsuarioIdAndSincronizadoEmAfter(usuarioId, desde);

        for (TransacaoDTO dto : req.transacoes()) {
            Transacao t = registroParaGravar(transacoes.findById(dto.id()), Transacao::new, dto.id(), dto.atualizadoEm(), usuario);
            if (t == null) continue;
            t.setTipo(dto.tipo());
            t.setTitulo(dto.titulo());
            t.setCategoria(dto.categoria());
            t.setValor(dto.valor());
            t.setData(dto.data());
            t.setAtualizadoEm(dto.atualizadoEm());
            t.setExcluidoEm(dto.excluidoEm());
            t.setSincronizadoEm(agora);
            transacoes.save(t);
            transacoesAlteradas.remove(t);
        }

        for (TarefaDTO dto : req.tarefas()) {
            Tarefa t = registroParaGravar(tarefas.findById(dto.id()), Tarefa::new, dto.id(), dto.atualizadoEm(), usuario);
            if (t == null) continue;
            t.setTitulo(dto.titulo());
            t.setCategoria(dto.categoria());
            t.setPrioridade(dto.prioridade());
            t.setDataPrazo(dto.dataPrazo());
            t.setConcluida(dto.concluida());
            t.setAtualizadoEm(dto.atualizadoEm());
            t.setExcluidoEm(dto.excluidoEm());
            t.setSincronizadoEm(agora);
            tarefas.save(t);
            tarefasAlteradas.remove(t);
        }

        return new SincronizacaoResponse(
                agora,
                transacoesAlteradas.stream().map(TransacaoDTO::de).toList(),
                tarefasAlteradas.stream().map(TarefaDTO::de).toList());
    }

    /**
     * Decide se o registro enviado pelo app deve ser gravado.
     * Devolve o registro a preencher, ou null quando o envio deve ser ignorado:
     * o registro pertence a outro usuário ou o servidor já tem uma versão mais nova.
     */
    private <T extends RegistroSincronizavel> T registroParaGravar(
            Optional<T> existente, Supplier<T> novo, UUID id, Instant atualizadoEm, Usuario usuario) {
        if (existente.isEmpty()) {
            T registro = novo.get();
            registro.setId(id);
            registro.setUsuario(usuario);
            return registro;
        }
        T registro = existente.get();
        boolean deOutroUsuario = !registro.getUsuario().getId().equals(usuario.getId());
        boolean servidorMaisNovo = !atualizadoEm.isAfter(registro.getAtualizadoEm());
        return (deOutroUsuario || servidorMaisNovo) ? null : registro;
    }
}
