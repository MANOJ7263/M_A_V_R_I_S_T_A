package com.mavrista.dto;

import com.mavrista.model.InternshipDomain;
import java.math.BigDecimal;
import java.util.List;

public class HomepagePayloadDto {
    private List<ItServiceResponse> services;
    private List<DomainSummary> domains;
    private List<ShowcaseProjectDto> projects;
    private List<CompanyStatDto> stats;
    private List<TestimonialDto> testimonials;

    public HomepagePayloadDto(
            List<ItServiceResponse> services,
            List<DomainSummary> domains,
            List<ShowcaseProjectDto> projects,
            List<CompanyStatDto> stats,
            List<TestimonialDto> testimonials) {
        this.services = services;
        this.domains = domains;
        this.projects = projects;
        this.stats = stats;
        this.testimonials = testimonials;
    }

    public List<ItServiceResponse> getServices() { return services; }
    public List<DomainSummary> getDomains() { return domains; }
    public List<ShowcaseProjectDto> getProjects() { return projects; }
    public List<CompanyStatDto> getStats() { return stats; }
    public List<TestimonialDto> getTestimonials() { return testimonials; }

    public record DomainSummary(
            String id,
            String title,
            String slug,
            String category,
            String description,
            String skills,
            String durationOptions,
            BigDecimal feeInr
    ) {
        public static DomainSummary from(InternshipDomain d) {
            return new DomainSummary(
                    d.getId(),
                    d.getTitle(),
                    d.getSlug(),
                    d.getCategory(),
                    d.getDescription(),
                    d.getSkills(),
                    d.getDurationOptions(),
                    d.getFeeInr()
            );
        }
    }
}
