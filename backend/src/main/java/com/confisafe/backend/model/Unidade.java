package com.confisafe.backend.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "unidades", uniqueConstraints =
        @UniqueConstraint(name = "uk_unidade_empresa_nome", columnNames = {"empresa_id", "nome"}))
@Getter
@Setter
public class Unidade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "empresa_id", nullable = false, updatable = false,
            foreignKey = @ForeignKey(name = "fk_unidade_empresa"))
    private Empresa empresa;

    @Column(nullable = false, length = 120)
    private String nome;
}
