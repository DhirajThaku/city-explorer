package com.cityexplorer.backend.user.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cityexplorer.backend.common.exception.InvalidRefreshTokenException;
import com.cityexplorer.backend.user.dto.LoginRequest;
import com.cityexplorer.backend.user.dto.LoginResponse;
import com.cityexplorer.backend.user.dto.RefreshTokenResponse;
import com.cityexplorer.backend.user.dto.RegisterRequest;
import com.cityexplorer.backend.user.dto.RegisterResponse;
import com.cityexplorer.backend.user.entity.User;
import com.cityexplorer.backend.user.service.JwtService;
import com.cityexplorer.backend.user.service.RefreshTokenRotationResult;
import com.cityexplorer.backend.user.service.RefreshTokenService;
import com.cityexplorer.backend.user.service.UserService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final UserService userService;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final RefreshTokenService refreshTokenService;
    private final boolean cookieSecure;

    public AuthController(
            UserService userService,
            JwtService jwtService,
            AuthenticationManager authenticationManager, RefreshTokenService refreshTokenService,
            @Value("${app.cookie.secure}") boolean cookieSecure) {
        this.userService = userService;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.refreshTokenService = refreshTokenService;
        this.cookieSecure = cookieSecure;
    }

    @Operation(summary = "Register a new user", description = "Creates a new user account. Authentication is not required.")
    @SecurityRequirements
    @PostMapping("/register")
    public ResponseEntity<RegisterResponse> register(@Valid @RequestBody RegisterRequest request) {

        User user = userService.register(request);

        RegisterResponse response = new RegisterResponse(user.getId(), user.getName(), user.getEmail());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @Operation(summary = "User login", description = "Authenticates a user and returns a JWT token.")
    @SecurityRequirements
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        // User user = userService.login(request);

        // String token = jwtService.generateToken(user.getEmail());
        // LoginResponse response = new LoginResponse(user.getId(), user.getName(),
        // user.getEmail(), token);
        // return ResponseEntity.ok(response);

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail().trim(),
                        request.getPassword()));

        User user = userService.findUserByEmail(request.getEmail().trim());

        String token = jwtService.generateToken(user.getEmail());

        // Generate and persist refresh token
        String refreshToken = refreshTokenService.createRefreshToken(user);

        // Create HttpOnly refresh-token cookie
        ResponseCookie cookie = createRefreshTokenCookie(refreshToken);

        LoginResponse response = new LoginResponse(
                user.getId(), user.getName(), user.getEmail(), token);

        return ResponseEntity.ok().header("Set-Cookie", cookie.toString()).body(response);
    }

    private ResponseCookie createRefreshTokenCookie(String refreshToken) {
        return ResponseCookie.from("refreshToken", refreshToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .path("/api/auth")
                .sameSite("Lax")
                .maxAge(604800)
                .build();
    }

    @Operation(summary = "Refresh access token", description = "Rotates the refresh token and issues a new access token.")
    @SecurityRequirements
    @PostMapping("/refresh")
    public ResponseEntity<RefreshTokenResponse> refresh(
            @CookieValue(name = "refreshToken", required = false) String refreshToken) {

        RefreshTokenRotationResult result = refreshTokenService.rotateRefreshToken(refreshToken);

        if (!result.successful()) {
            throw new InvalidRefreshTokenException();
        }

        String accessToken = jwtService.generateToken(result.userEmail());

        ResponseCookie cookie = createRefreshTokenCookie(result.newRefreshToken());

        RefreshTokenResponse response = new RefreshTokenResponse(accessToken);

        return ResponseEntity.ok()
                .header("Set-Cookie", cookie.toString())
                .body(response);
    }

    @Operation(summary = "Get CSRF token", description = "Provides a CSRF token for the frontend.")
    @SecurityRequirements
    @GetMapping("/csrf")
    public CsrfToken csrf(CsrfToken csrfToken) {
        return csrfToken;
    }

    @Operation(summary = "User logout", description = "Revokes the refresh-token family and clears the refresh-token cookie.")
    @SecurityRequirements
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = "refreshToken", required = false) String refreshToken,
            @RequestHeader("X-XSRF-TOKEN") String csrfToken) {

        refreshTokenService.revokeRefreshToken(refreshToken);

        ResponseCookie cookie = createRefreshTokenCookie("")
                .mutate()
                .maxAge(0)
                .build();

        return ResponseEntity.noContent()
                .header("Set-Cookie", cookie.toString())
                .build();
    }

}
