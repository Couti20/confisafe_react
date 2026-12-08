package com.confisafe.backend.controller;

import com.confisafe.backend.config.SecurityConfig;
import com.confisafe.backend.dto.LoginRequest;
import com.confisafe.backend.dto.LoginResponse;
import com.confisafe.backend.security.ContaAutenticada;
import com.confisafe.backend.security.ContaAtual;
import com.confisafe.backend.security.JwtAuthenticationFilter;
import com.confisafe.backend.security.JwtUtil;
import com.confisafe.backend.service.AuthService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AuthController.class, properties = "jwt.secret=confisafe-test-key-only-do-not-use-in-production")
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtUtil.class})
class AuthSecurityTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JwtUtil jwtUtil;

    @MockBean
    private AuthService authService;

    @MockBean
    private ContaAtual contaAtual;

    @BeforeEach
    void habilitarSessaoDeTeste() {
        when(contaAtual.sessaoAtiva(any(ContaAutenticada.class))).thenReturn(true);
    }

    @ParameterizedTest
    @ValueSource(strings = {"/api/auth/verificar-email", "/api/auth/redefinir-senha-direta"})
    void rotasAntigasDeRecuperacaoNaoEstaoDisponiveis(String path) throws Exception {
        mvc.perform(post(path).contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isUnauthorized());

        mvc.perform(post(path)
                    .header("Authorization", "Bearer " + jwtUtil.generateToken(new ContaAutenticada(1L, ContaAutenticada.Tipo.EMPRESA, "conta@example.com", 0)))
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{}"))
                .andExpect(status().isNotFound());

        verifyNoInteractions(authService);
    }

    @Test
    void loginContinuaPublico() throws Exception {
        when(authService.login(any(LoginRequest.class)))
                .thenReturn(new LoginResponse("token-de-teste", null, "Login realizado com sucesso"));

        mvc.perform(post("/api/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("""
                            {"email":"conta@example.com","senha":"senha-de-teste"}
                            """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("token-de-teste"));
    }

    @Test
    void validacaoExigeSessao() throws Exception {
        mvc.perform(get("/api/auth/validate")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/auth/validate")
                    .header("Authorization", "Bearer " + jwtUtil.generateToken(new ContaAutenticada(1L, ContaAutenticada.Tipo.EMPRESA, "conta@example.com", 0))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valido").value(true))
                .andExpect(jsonPath("$.email").value("conta@example.com"));
    }
}
