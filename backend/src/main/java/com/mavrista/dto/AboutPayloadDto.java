package com.mavrista.dto;

import java.util.List;

public class AboutPayloadDto {
    private CompanyProfileDto companyProfile;
    private List<ItServiceResponse> services;
    private List<HomepagePayloadDto.DomainSummary> domains;
    private List<CompanyStatDto> stats;
    private List<TeamMemberDto> leadership;
    private List<TeamMemberDto> teamMembers;

    public AboutPayloadDto(
            CompanyProfileDto companyProfile,
            List<ItServiceResponse> services,
            List<HomepagePayloadDto.DomainSummary> domains,
            List<CompanyStatDto> stats,
            List<TeamMemberDto> leadership,
            List<TeamMemberDto> teamMembers) {
        this.companyProfile = companyProfile;
        this.services = services;
        this.domains = domains;
        this.stats = stats;
        this.leadership = leadership;
        this.teamMembers = teamMembers;
    }

    public CompanyProfileDto getCompanyProfile() { return companyProfile; }
    public List<ItServiceResponse> getServices() { return services; }
    public List<HomepagePayloadDto.DomainSummary> getDomains() { return domains; }
    public List<CompanyStatDto> getStats() { return stats; }
    public List<TeamMemberDto> getLeadership() { return leadership; }
    public List<TeamMemberDto> getTeamMembers() { return teamMembers; }
}
