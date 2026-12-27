package com.mavrista.service;

import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Deque;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class AppMetricsRegistry {

    public record SlowEndpointSample(String method, String path, int status, long durationMs, Instant timestamp) {}

    private static final int SAMPLE_WINDOW = 200;

    private final Instant startedAt = Instant.now();
    private final AtomicLong totalRequests = new AtomicLong();
    private final AtomicLong serverErrors5xx = new AtomicLong();
    private final AtomicLong clientErrors4xx = new AtomicLong();
    private final AtomicLong totalLatencyMs = new AtomicLong();
    private final Deque<Long> recentDurations = new ArrayDeque<>();
    private final Deque<SlowEndpointSample> slowSamples = new ArrayDeque<>();

    public void recordRequest(String method, String path, int status, long durationMs) {
        totalRequests.incrementAndGet();
        totalLatencyMs.addAndGet(durationMs);
        if (status >= 500) {
            serverErrors5xx.incrementAndGet();
        } else if (status >= 400) {
            clientErrors4xx.incrementAndGet();
        }
        synchronized (recentDurations) {
            if (recentDurations.size() >= SAMPLE_WINDOW) {
                recentDurations.pollFirst();
            }
            recentDurations.addLast(durationMs);
        }
        if (durationMs >= 400 || status >= 500) {
            synchronized (slowSamples) {
                if (slowSamples.size() >= 15) {
                    slowSamples.pollFirst();
                }
                slowSamples.addLast(new SlowEndpointSample(method, path, status, durationMs, Instant.now()));
            }
        }
    }

    public Instant getStartedAt() { return startedAt; }
    public long getTotalRequests() { return totalRequests.get(); }
    public long getServerErrors5xx() { return serverErrors5xx.get(); }
    public long getClientErrors4xx() { return clientErrors4xx.get(); }

    public double getAverageLatencyMs() {
        long count = totalRequests.get();
        return count == 0 ? 0.0 : Math.round((totalLatencyMs.get() * 10.0) / count) / 10.0;
    }

    public long getP95LatencyMs() {
        long[] copy;
        synchronized (recentDurations) {
            if (recentDurations.isEmpty()) return 0L;
            copy = recentDurations.stream().mapToLong(Long::longValue).toArray();
        }
        Arrays.sort(copy);
        int idx = Math.min(copy.length - 1, (int) Math.ceil(copy.length * 0.95) - 1);
        return copy[Math.max(0, idx)];
    }

    public List<SlowEndpointSample> getRecentSlowOrFailedSamples() {
        synchronized (slowSamples) {
            List<SlowEndpointSample> list = new ArrayList<>(slowSamples);
            java.util.Collections.reverse(list);
            return list;
        }
    }
}
