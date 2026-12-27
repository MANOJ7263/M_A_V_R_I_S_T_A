package com.mavrista.service;

import com.mavrista.dto.SessionSummaryDto;
import com.mavrista.exception.BadRequestException;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.RefreshToken;
import com.mavrista.model.User;
import com.mavrista.repository.RefreshTokenRepository;
import com.mavrista.security.TokenHashUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.util.List;

@Service
public class RefreshTokenService {

    private static final long REMEMBER_ME_MULTIPLIER = 4L; // 7d -> 28d when rememberMe=true

    @Value("${app.jwt.refresh-expiration-ms:604800000}")
    private long refreshExpirationMs;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Transactional
    public String createRefreshToken(User user) {
        return createRefreshToken(user, false, null, null);
    }

    @Transactional
    public String createRefreshToken(User user, boolean rememberMe, String ipAddress, String userAgent) {
        String rawToken = TokenHashUtil.generateSecureToken();
        long ttlMs = rememberMe ? refreshExpirationMs * REMEMBER_ME_MULTIPLIER : refreshExpirationMs;

        RefreshToken entity = new RefreshToken(
                user,
                TokenHashUtil.sha256(rawToken),
                Instant.now().plusMillis(ttlMs)
        );
        entity.setRememberMe(rememberMe);
        entity.setIpAddress(truncate(ipAddress, 64));
        entity.setUserAgent(truncate(userAgent, 255));
        entity.setLastUsedAt(Instant.now());
        refreshTokenRepository.save(entity);
        return rawToken;
    }

    @Transactional
    public RotationResult rotateRefreshToken(String rawToken, String ipAddress, String userAgent) {
        if (rawToken == null || rawToken.isBlank()) {
            throw new BadRequestException("Missing refresh session.");
        }
        RefreshToken existing = refreshTokenRepository.findByTokenHash(TokenHashUtil.sha256(rawToken))
                .orElseThrow(() -> new BadRequestException("Invalid refresh session."));

        if (existing.isRevoked() || existing.getExpiresAt().isBefore(Instant.now())) {
            throw new BadRequestException("Session has expired or been revoked. Please sign in again.");
        }

        User user = existing.getUser();
        if (!user.isActive()) {
            throw new BadRequestException("User account is disabled.");
        }
        if (user.getLockedUntil() != null && user.getLockedUntil().isAfter(Instant.now())) {
            throw new BadRequestException("Account is temporarily locked.");
        }

        existing.setRevoked(true);
        existing.setLastUsedAt(Instant.now());
        refreshTokenRepository.save(existing);

        String newRawToken = createRefreshToken(user, existing.isRememberMe(), ipAddress, userAgent);
        long maxAgeSec = getRefreshMaxAgeSeconds(existing.isRememberMe());
        return new RotationResult(user, newRawToken, maxAgeSec);
    }

    @Transactional
    public void revokeToken(String rawToken) {
        if (rawToken == null || rawToken.isBlank()) return;
        refreshTokenRepository.findByTokenHash(TokenHashUtil.sha256(rawToken)).ifPresent(token -> {
            token.setRevoked(true);
            refreshTokenRepository.save(token);
        });
    }

    @Transactional
    public void revokeAllForUser(User user) {
        refreshTokenRepository.revokeAllByUser(user);
    }

    @Transactional(readOnly = true)
    public List<SessionSummaryDto> listActiveSessions(String userId, String currentRawRefreshToken) {
        String currentHash = (currentRawRefreshToken != null && !currentRawRefreshToken.isBlank())
                ? TokenHashUtil.sha256(currentRawRefreshToken)
                : null;
        return refreshTokenRepository.findByUserIdAndRevokedFalseAndExpiresAtAfterOrderByCreatedAtDesc(userId, Instant.now())
                .stream()
                .map(rt -> new SessionSummaryDto(
                        rt.getId(),
                        rt.getIpAddress(),
                        rt.getUserAgent(),
                        rt.isRememberMe(),
                        rt.getCreatedAt(),
                        rt.getLastUsedAt(),
                        rt.getExpiresAt(),
                        currentHash != null && currentHash.equals(rt.getTokenHash())
                ))
                .toList();
    }

    @Transactional
    public void revokeSessionById(String sessionId, User user) {
        RefreshToken token = refreshTokenRepository.findById(sessionId)
                .filter(rt -> rt.getUser().getId().equals(user.getId()))
                .orElseThrow(() -> new ResourceNotFoundException("Session not found."));
        token.setRevoked(true);
        refreshTokenRepository.save(token);
    }

    public long getRefreshMaxAgeSeconds(boolean rememberMe) {
        long ttlMs = rememberMe ? refreshExpirationMs * REMEMBER_ME_MULTIPLIER : refreshExpirationMs;
        return Math.max(60L, ttlMs / 1000L);
    }

    private String truncate(String s, int max) {
        if (s == null) return null;
        return s.length() <= max ? s : s.substring(0, max);
    }

    public record RotationResult(User user, String refreshToken, long maxAgeSeconds) {}
}
