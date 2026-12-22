package com.tfg.carepet.service;

import com.tfg.carepet.dto.LoginRequest;
import com.tfg.carepet.dto.RegisterRequest;
import com.tfg.carepet.model.User;
import com.tfg.carepet.repository.UserRepository;
import com.tfg.carepet.security.JwtUtil;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    private static final String EXISTING_EMAIL = "ana@email.com";
    private static final String INVALID_CREDENTIALS_MESSAGE = "Email o contraseña incorrectos.";

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private AuthService authService;

    @Test
    void register_whenEmailAlreadyExists_throwsAndDoesNotSaveUser() {
        RegisterRequest request = new RegisterRequest();
        request.setName("Ana");
        request.setEmail(EXISTING_EMAIL);
        request.setPassword("secret123");
        when(userRepository.existsByEmail(EXISTING_EMAIL)).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("El email ya está registrado.");

        verify(userRepository, never()).save(any());
    }

    @Test
    void login_whenEmailIsNotRegistered_throwsInvalidCredentialsAndDoesNotIssueToken() {
        when(userRepository.findByEmail(EXISTING_EMAIL)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(loginRequest("secret123")))
                .isInstanceOf(RuntimeException.class)
                .hasMessage(INVALID_CREDENTIALS_MESSAGE);

        verify(jwtUtil, never()).generateToken(anyLong());
    }

    @Test
    void login_whenPasswordIsWrong_throwsInvalidCredentialsAndDoesNotIssueToken() {
        User user = new User();
        user.setEmail(EXISTING_EMAIL);
        user.setPassword("hashed-password");
        when(userRepository.findByEmail(EXISTING_EMAIL)).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong-password", "hashed-password")).thenReturn(false);

        assertThatThrownBy(() -> authService.login(loginRequest("wrong-password")))
                .isInstanceOf(RuntimeException.class)
                .hasMessage(INVALID_CREDENTIALS_MESSAGE);

        verify(jwtUtil, never()).generateToken(anyLong());
    }

    private static LoginRequest loginRequest(String password) {
        LoginRequest request = new LoginRequest();
        request.setEmail(EXISTING_EMAIL);
        request.setPassword(password);
        return request;
    }
}
