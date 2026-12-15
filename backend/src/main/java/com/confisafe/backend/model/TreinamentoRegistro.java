package com.confisafe.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "treinamentos", indexes = {
        @Index(name = "idx_treinamentos_empresa", columnList = "empresa_id"),
        @Index(name = "idx_treinamentos_empresa_unidade", columnList = "empresa_id, unidade_id")
})
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TreinamentoRegistro {

    public static final int DIAS_AVISO_VALIDADE = 30;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "empresa_id", updatable = false, foreignKey = @ForeignKey(name = "fk_treinamentos_empresa"))
    private Empresa empresa;

    @JsonIgnore
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "unidade_id", updatable = false, foreignKey = @ForeignKey(name = "fk_treinamentos_unidade"))
    private Unidade unidade;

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

    public StatusTreinamento statusNaData(LocalDate dia) {
        if (validade == null) return status;
        if (validade.isBefore(dia)) return StatusTreinamento.VENCIDO;
        if (validade.isBefore(dia.plusDays(DIAS_AVISO_VALIDADE))) return StatusTreinamento.VENCENDO;
        return StatusTreinamento.VALIDO;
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
