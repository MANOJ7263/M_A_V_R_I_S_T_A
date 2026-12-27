package com.mavrista.security;

import com.mavrista.service.AppMetricsRegistry;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;

@Component
public class PerformanceMetricsFilter extends OncePerRequestFilter {

    @Autowired(required = false)
    private AppMetricsRegistry metricsRegistry;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        long startNs = System.nanoTime();
        try {
            filterChain.doFilter(request, response);
        } finally {
            if (metricsRegistry != null && request.getRequestURI().startsWith("/api/")) {
                long elapsedMs = (System.nanoTime() - startNs) / 1_000_000L;
                metricsRegistry.recordRequest(
                        request.getMethod(),
                        request.getRequestURI(),
                        response.getStatus(),
                        elapsedMs
                );
            }
        }
    }
}
