package com.mavrista.security;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;

public final class CookieUtil {

    public static final String ACCESS_COOKIE = "mavrista_access";
    public static final String REFRESH_COOKIE = "mavrista_refresh";

    private CookieUtil() {}

    public static String extractCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie cookie : cookies) {
            if (name.equals(cookie.getName()) && cookie.getValue() != null && !cookie.getValue().isBlank()) {
                return cookie.getValue();
            }
        }
        return null;
    }

    public static void addAccessCookie(HttpServletRequest req, HttpServletResponse res, String jwt, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from(ACCESS_COOKIE, jwt)
                .httpOnly(true)
                .secure(isSecureRequest(req))
                .sameSite("Lax")
                .path("/api")
                .maxAge(Math.max(1, maxAgeSeconds))
                .build();
        res.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    public static void addRefreshCookie(HttpServletRequest req, HttpServletResponse res, String rawToken, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from(REFRESH_COOKIE, rawToken)
                .httpOnly(true)
                .secure(isSecureRequest(req))
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(Math.max(1, maxAgeSeconds))
                .build();
        res.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    public static void clearAuthCookies(HttpServletRequest req, HttpServletResponse res) {
        boolean secure = isSecureRequest(req);
        res.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(ACCESS_COOKIE, "")
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path("/api")
                .maxAge(0)
                .build().toString());
        res.addHeader(HttpHeaders.SET_COOKIE, ResponseCookie.from(REFRESH_COOKIE, "")
                .httpOnly(true)
                .secure(secure)
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(0)
                .build().toString());
    }

    private static boolean isSecureRequest(HttpServletRequest req) {
        if (req == null) return false;
        String forwardedProto = req.getHeader("X-Forwarded-Proto");
        return req.isSecure() || "https".equalsIgnoreCase(forwardedProto);
    }
}
