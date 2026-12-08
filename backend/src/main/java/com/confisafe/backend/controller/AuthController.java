package com.confisafe.backend.controller;

import com.confisafe.backend.dto.LoginRequest;
import com.confisafe.backend.dto.LoginResponse;
import com.confisafe.backend.security.JwtUtil;
import com.confisafe.backend.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        try {
            LoginResponse response = authService.login(request);
            return ResponseEntity.ok(response);
            
        } catch (RuntimeException e) {
            Map<String, String> error = new HashMap<>();
            error.put("erro", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }

    @GetMapping("/validate")
    public ResponseEntity<?> validateToken(@RequestHeader("Authorization") String authHeader) {
        try {
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                
                if (jwtUtil.validateToken(token) && !jwtUtil.isTokenExpired(token)) {
                    Map<String, Object> response = new HashMap<>();
                    response.put("valido", true);
                    response.put("email", jwtUtil.extractEmail(token));
                    return ResponseEntity.ok(response);
                }
            }
            
            Map<String, Boolean> error = new HashMap<>();
            error.put("valido", false);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
            
        } catch (Exception e) {
            Map<String, Boolean> error = new HashMap<>();
            error.put("valido", false);
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(error);
        }
    }
}
