package com.confisafe.backend.controller;

import com.confisafe.backend.dto.CameraRequest;
import com.confisafe.backend.dto.CameraResponse;
import com.confisafe.backend.service.CameraService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cameras")
public class CameraController {

    private final CameraService service;

    public CameraController(CameraService service) {
        this.service = service;
    }

    @GetMapping
    public List<CameraResponse> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CameraResponse criar(@Valid @RequestBody CameraRequest request) {
        return service.criar(request);
    }

    @PutMapping("/{id}")
    public CameraResponse editar(@PathVariable Long id, @Valid @RequestBody CameraRequest request) {
        return service.editar(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluir(@PathVariable Long id) {
        service.excluir(id);
    }
}
