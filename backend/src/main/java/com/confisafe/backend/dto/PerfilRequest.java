package com.confisafe.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PerfilRequest {

    @NotBlank(message = "Nome é obrigatório")
    @Size(max = 255)
    private String nomeCompleto;

    @Size(max = 64)
    private String telefone;
    @Size(max = 32)
    private String ramal;
    @Size(max = 255)
    private String departamento;
}
