package com.confisafe.backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CameraRequest(
        @NotBlank @Size(max = 120) String nome,
        @NotBlank @Size(max = 120) String setor,
        @NotBlank @Pattern(regexp = "rtsp|http|https") String protocolo,
        @NotBlank @Size(max = 495) String endereco,
        @Min(1) @Max(65535) Integer porta,
        boolean monitorarEpi,
        boolean alertas
) {}
