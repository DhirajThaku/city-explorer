package com.cityexplorer.backend.user.service;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cityexplorer.backend.user.entity.RefreshToken;
import com.cityexplorer.backend.user.entity.User;
import com.cityexplorer.backend.user.repository.RefreshTokenRepository;

@Service
public class RefreshTokenService {
    private final RefreshTokenRepository refreshTokenRepository;
    private final SecureRandom secureRandom = new SecureRandom();
    private final Duration refreshTokenExpiration;

    public RefreshTokenService(
            RefreshTokenRepository refreshTokenRepository,
            @Value("${jwt.refresh-token-expiration-ms}") long refreshTokenExpirationMs) {

        this.refreshTokenRepository = refreshTokenRepository;
        this.refreshTokenExpiration = Duration.ofMillis(refreshTokenExpirationMs);
    }

    private String generateSecureToken() {
        byte[] randomBytes = new byte[32];
        secureRandom.nextBytes(randomBytes);

        return Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(randomBytes);
    }

    private String hashToken(String token) {
        try {
            MessageDigest messageDigest = MessageDigest.getInstance("SHA-256");

            byte[] hashBytes = messageDigest.digest(
                    token.getBytes(java.nio.charset.StandardCharsets.UTF_8));

            return HexFormat.of().formatHex(hashBytes);

        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 algorithm is unavailable", ex);
        }
    }

    @Transactional
    public String createRefreshToken(User user) {
        UUID tokenFamily = UUID.randomUUID();
        return saveRefreshToken(user, tokenFamily);
    }

    @Transactional
    public String createRefreshToken(User user, UUID tokenFamily) {
        return saveRefreshToken(user, tokenFamily);
    }

    private String saveRefreshToken(User user, UUID tokenFamily) {

        String rawToken = generateSecureToken();

        String tokenHash = hashToken(rawToken);

        Instant expiresAt = Instant.now().plus(refreshTokenExpiration);

        RefreshToken refreshToken = new RefreshToken(
                user,
                tokenHash,
                tokenFamily,
                expiresAt);

        refreshTokenRepository.save(refreshToken);

        return rawToken;
    }

    @Transactional
    public RefreshTokenRotationResult rotateRefreshToken(String rawToken) {

        if (rawToken == null || rawToken.isBlank()) {
            return new RefreshTokenRotationResult(false, null, null);
        }

        String tokenHash = hashToken(rawToken);

        Optional<RefreshToken> tokenOptional = refreshTokenRepository.findByTokenHashForUpdate(tokenHash);

        // Scenario 1: Token does not exist
        if (tokenOptional.isEmpty()) {
            return new RefreshTokenRotationResult(false, null, null);
        }

        RefreshToken existingToken = tokenOptional.get();

        // Scenario 2: Token was already revoked
        if (existingToken.isRevoked()) {

            refreshTokenRepository.revokeAllByTokenFamily(
                    existingToken.getTokenFamily(),
                    Instant.now());

            return new RefreshTokenRotationResult(false, null, null);
        }

        // Scenario 3: Token has expired
        if (existingToken.isExpired()) {
            return new RefreshTokenRotationResult(false, null, null);
        }

        // Scenario 4: Token is valid
        User user = existingToken.getUser();
        UUID tokenFamily = existingToken.getTokenFamily();

        // Revoke the old token
        existingToken.revoke();

        // Create a replacement in the same token family
        String newRefreshToken = saveRefreshToken(user, tokenFamily);

        return new RefreshTokenRotationResult(
                true,
                existingToken.getUser().getEmail(),
                newRefreshToken);
    }

    @Transactional
    public void revokeRefreshToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) {
            return;
        }

        String tokenHash = hashToken(rawToken);

        Optional<RefreshToken> tokenOptional = refreshTokenRepository.findByTokenHashForUpdate(tokenHash);

        if (tokenOptional.isEmpty()) {
            return;
        }

        RefreshToken refreshToken = tokenOptional.get();

        refreshTokenRepository.revokeAllByTokenFamily(
                refreshToken.getTokenFamily(),
                Instant.now());
    }

}
