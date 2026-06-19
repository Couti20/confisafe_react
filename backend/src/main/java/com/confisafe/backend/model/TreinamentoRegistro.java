package com.confisafe.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "treinamentos")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TreinamentoRegistro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Nome do funcionário é obrigatório")
    @Column(name = "funcionario_nome", nullable = false)
    private String funcionarioNome;

    @NotBlank(message = "Cargo é obrigatório")
    @Column(name = "funcionario_cargo", nullable = false)
    private String funcionarioCargo;

    @NotBlank(message = "Curso é obrigatório")
    @Column(nullable = false)
    private String curso;

    @Column(name = "data_conclusao")
    private LocalDate dataConclusao;

    @Column(name = "validade")
    private LocalDate validade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusTreinamento status = StatusTreinamento.VALIDO;

    public enum StatusTreinamento {
        VALIDO, VENCENDO, VENCIDO
    }

    /** Iniciais do funcionário para avatar */
    @Transient
    public String getIniciais() {
        if (funcionarioNome == null || funcionarioNome.isBlank()) return "?";
        String[] partes = funcionarioNome.trim().split("\\s+");
        if (partes.length == 1) return partes[0].substring(0, Math.min(2, partes[0].length())).toUpperCase();
        return (partes[0].charAt(0) + "" + partes[partes.length - 1].charAt(0)).toUpperCase();
    }
}
