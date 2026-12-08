package com.confisafe.backend.security;

import java.security.Principal;

public record ContaAutenticada(Long id, Tipo tipo, String email) implements Principal {

    public enum Tipo {
        EMPRESA, USUARIO
    }

    @Override
    public String getName() {
        return email;
    }
}
