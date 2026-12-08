package com.confisafe.backend.dto;

import com.confisafe.backend.model.Camera;

import java.net.URI;

public record CameraResponse(
        Long id, String nome, String setor, String protocolo, String endereco, boolean monitorarEpi, boolean alertas
) {
    public static CameraResponse from(Camera camera) {
        return new CameraResponse(camera.getId(), camera.getNome(), camera.getSetor(),
                URI.create(camera.getEndereco()).getScheme(), camera.getEndereco(),
                camera.isMonitorarEpi(), camera.isAlertas());
    }
}
