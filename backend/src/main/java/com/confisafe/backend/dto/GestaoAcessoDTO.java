package com.confisafe.backend.dto;

import com.confisafe.backend.model.PerfilAcesso;
import jakarta.validation.constraints.*;

import java.util.List;

public final class GestaoAcessoDTO {
    private GestaoAcessoDTO() {}

    public record UnidadeView(long id, String nome) {}
    public record Contexto(String empresa, String perfil, List<UnidadeView> unidades) {}
    public record UsuarioView(long id, String nome, String email, long unidadeId, PerfilAcesso perfil) {}
    public record UnidadeRequest(@NotBlank @Size(max = 120) String nome) {}
    public record NovoUsuario(@NotBlank @Size(max = 255) String nome,
                              @NotBlank @Email @Size(max = 254) String email,
                              @NotBlank @Size(min = 12, max = 72) String senha,
                              @NotNull @PositiveOrZero Long unidadeId, @NotNull PerfilAcesso perfil) {}
    public record Atribuicao(@NotNull @PositiveOrZero Long unidadeId, @NotNull PerfilAcesso perfil) {}
}
