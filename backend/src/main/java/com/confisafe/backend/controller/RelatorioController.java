package com.confisafe.backend.controller;

import com.confisafe.backend.dto.FiltroRelatorio;
import com.confisafe.backend.dto.PaginaRelatorio;
import com.confisafe.backend.dto.TipoRelatorio;
import com.confisafe.backend.service.RelatorioService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioController {

    private final RelatorioService service;

    public RelatorioController(RelatorioService service) {
        this.service = service;
    }

    @GetMapping("/setores")
    public ResponseEntity<List<String>> setores() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.setores());
    }

    @GetMapping("/{codigo}")
    public ResponseEntity<PaginaRelatorio> consultar(
            @PathVariable String codigo,
            @RequestParam(required = false) String setor,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate,
            @RequestParam(defaultValue = "1") int pagina,
            @RequestParam(defaultValue = "20") int tamanho) {
        if (pagina < 1 || tamanho < 1 || tamanho > 100 || (long) (pagina - 1) * tamanho > Integer.MAX_VALUE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Paginação inválida.");
        }
        TipoRelatorio tipo = TipoRelatorio.peloCodigo(codigo);
        var filtro = FiltroRelatorio.validar(tipo, setor, status, de, ate);
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(service.consultar(tipo, filtro, pagina, tamanho));
    }

    @GetMapping("/{codigo}/csv")
    public ResponseEntity<byte[]> exportar(
            @PathVariable String codigo,
            @RequestParam(required = false) String setor,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate de,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ate) {
        TipoRelatorio tipo = TipoRelatorio.peloCodigo(codigo);
        var filtro = FiltroRelatorio.validar(tipo, setor, status, de, ate);
        byte[] arquivo = service.exportarCsv(tipo, filtro);

        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .contentType(MediaType.parseMediaType("text/csv;charset=UTF-8"))
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment().filename(tipo.nomeArquivo()).build().toString())
                .body(arquivo);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> erroRelatorio(ResponseStatusException erro) {
        return ResponseEntity.status(erro.getStatusCode()).body(Map.of("erro", erro.getReason()));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> filtroInvalido() {
        return ResponseEntity.badRequest().body(Map.of("erro", "Informe datas e valores de paginação válidos."));
    }
}
