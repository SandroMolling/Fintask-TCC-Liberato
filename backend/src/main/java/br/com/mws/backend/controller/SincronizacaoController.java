package br.com.mws.backend.controller;

import br.com.mws.backend.dto.SincronizacaoRequest;
import br.com.mws.backend.dto.SincronizacaoResponse;
import br.com.mws.backend.service.SincronizacaoService;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sincronizacao")
public class SincronizacaoController {

    private final SincronizacaoService sincronizacaoService;

    public SincronizacaoController(SincronizacaoService sincronizacaoService) {
        this.sincronizacaoService = sincronizacaoService;
    }

    @PostMapping
    public SincronizacaoResponse sincronizar(@AuthenticationPrincipal UUID usuarioId,
                                             @Valid @RequestBody SincronizacaoRequest req) {
        return sincronizacaoService.sincronizar(usuarioId, req);
    }
}
