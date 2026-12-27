package com.mavrista.service;

import com.mavrista.dto.AboutPayloadDto;
import com.mavrista.dto.CompanyProfileDto;
import com.mavrista.dto.CompanyStatDto;
import com.mavrista.dto.HomepagePayloadDto;
import com.mavrista.dto.ItServiceResponse;
import com.mavrista.dto.PageResponse;
import com.mavrista.dto.TeamMemberDto;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.CompanyProfile;
import com.mavrista.model.TeamMember;
import com.mavrista.repository.CompanyProfileRepository;
import com.mavrista.repository.CompanyStatRepository;
import com.mavrista.repository.InternshipDomainRepository;
import com.mavrista.repository.ItServiceOfferingRepository;
import com.mavrista.repository.TeamMemberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@Service
public class AboutCmsService {

    @Autowired
    private CompanyProfileRepository companyProfileRepository;

    @Autowired
    private TeamMemberRepository teamMemberRepository;

    @Autowired
    private ItServiceOfferingRepository serviceRepository;

    @Autowired
    private InternshipDomainRepository domainRepository;

    @Autowired
    private CompanyStatRepository statRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @Autowired
    private AuditService auditService;

    @Transactional(readOnly = true)
    public AboutPayloadDto getPublicAboutPayload() {
        CompanyProfile profile = companyProfileRepository.findById("default")
                .orElseThrow(() -> new ResourceNotFoundException("Company profile has not been initialized."));

        List<ItServiceResponse> services = serviceRepository.findByActiveTrueAndArchivedFalseOrderByCreatedAtAsc()
                .stream().map(ItServiceResponse::from).toList();
        List<HomepagePayloadDto.DomainSummary> domains = domainRepository.findByActiveTrueAndArchivedFalseOrderByTitleAsc()
                .stream().map(HomepagePayloadDto.DomainSummary::from).toList();
        List<CompanyStatDto> stats = statRepository.findByPublishedTrueAndArchivedFalseOrderByDisplayOrderAscCreatedAtAsc()
                .stream().map(CompanyStatDto::from).toList();

        List<TeamMemberDto> allActiveMembers = teamMemberRepository.findByActiveTrueAndArchivedFalseOrderByDisplayOrderAscCreatedAtAsc()
                .stream().map(TeamMemberDto::from).toList();

        List<TeamMemberDto> leadership = allActiveMembers.stream().filter(TeamMemberDto::isLeadership).toList();
        List<TeamMemberDto> teamMembers = allActiveMembers.stream().filter(m -> !m.isLeadership()).toList();

        return new AboutPayloadDto(
                CompanyProfileDto.from(profile),
                services,
                domains,
                stats,
                leadership,
                teamMembers
        );
    }

    @Transactional(readOnly = true)
    public CompanyProfileDto getAdminCompanyProfile() {
        CompanyProfile profile = companyProfileRepository.findById("default")
                .orElseThrow(() -> new ResourceNotFoundException("Company profile has not been initialized."));
        return CompanyProfileDto.from(profile);
    }

    @Transactional
    public CompanyProfileDto updateCompanyProfile(CompanyProfileDto dto, String actorEmail, String actorRoles, String ip) {
        CompanyProfile profile = companyProfileRepository.findById("default").orElse(new CompanyProfile());
        profile.setId("default");
        profile.setCompanyName(dto.getCompanyName().trim());
        profile.setHeroTitle(dto.getHeroTitle().trim());
        profile.setHeroSubtitle(dto.getHeroSubtitle().trim());
        profile.setOverview(dto.getOverview().trim());
        profile.setMission(dto.getMission().trim());
        profile.setVision(dto.getVision().trim());
        profile.setCoreValues(dto.getCoreValues() != null ? dto.getCoreValues().trim() : null);
        profile.setWhatWeDo(dto.getWhatWeDo() != null ? dto.getWhatWeDo().trim() : null);
        profile.setItServicesSummary(dto.getItServicesSummary() != null ? dto.getItServicesSummary().trim() : null);
        profile.setSoftwareTrainingSummary(dto.getSoftwareTrainingSummary() != null ? dto.getSoftwareTrainingSummary().trim() : null);
        profile.setMethodologySummary(dto.getMethodologySummary() != null ? dto.getMethodologySummary().trim() : null);
        profile.setWhyChooseUsSummary(dto.getWhyChooseUsSummary() != null ? dto.getWhyChooseUsSummary().trim() : null);
        profile.setUdyamNumber(dto.getUdyamNumber() != null && !dto.getUdyamNumber().isBlank() ? dto.getUdyamNumber().trim() : null);
        profile.setDpiitNumber(dto.getDpiitNumber() != null && !dto.getDpiitNumber().isBlank() ? dto.getDpiitNumber().trim() : null);
        profile.setLocation(dto.getLocation() != null ? dto.getLocation().trim() : null);
        profile.setContactEmail(dto.getContactEmail() != null ? dto.getContactEmail().trim() : null);

        CompanyProfile saved = companyProfileRepository.save(profile);
        auditService.log(actorEmail, actorRoles, "COMPANY_PROFILE_UPDATED", "CompanyProfile", saved.getId(), saved.getCompanyName(), ip);
        return CompanyProfileDto.from(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<TeamMemberDto> listAdminTeamMembers(int page, int size) {
        return PageResponse.from(
                teamMemberRepository.findByArchivedFalseOrderByDisplayOrderAscCreatedAtAsc(
                        PageRequest.of(Math.max(0, page), Math.min(Math.max(size, 1), 100)))
                        .map(TeamMemberDto::from)
        );
    }

    @Transactional
    public TeamMemberDto createTeamMember(
            TeamMemberDto dto,
            MultipartFile image,
            String actorId,
            String actorEmail,
            String actorRoles,
            String ip) {
        TeamMember member = new TeamMember();
        applyTeamMember(member, dto);
        if (image != null && !image.isEmpty()) {
            member.setProfileImagePath(fileStorageService.storeFile(image, "team", actorId));
        }
        TeamMember saved = teamMemberRepository.save(member);
        auditService.log(actorEmail, actorRoles, "TEAM_MEMBER_CREATED", "TeamMember", saved.getId(), saved.getFullName(), ip);
        return TeamMemberDto.from(saved);
    }

    @Transactional
    public TeamMemberDto updateTeamMember(
            String id,
            TeamMemberDto dto,
            MultipartFile image,
            String actorId,
            String actorEmail,
            String actorRoles,
            String ip) {
        TeamMember member = teamMemberRepository.findById(id)
                .filter(m -> !m.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found."));
        applyTeamMember(member, dto);
        if (image != null && !image.isEmpty()) {
            member.setProfileImagePath(fileStorageService.storeFile(image, "team", actorId));
        }
        TeamMember saved = teamMemberRepository.save(member);
        auditService.log(actorEmail, actorRoles, "TEAM_MEMBER_UPDATED", "TeamMember", saved.getId(), saved.getFullName(), ip);
        return TeamMemberDto.from(saved);
    }

    @Transactional
    public void archiveTeamMember(String id, String actorEmail, String actorRoles, String ip) {
        TeamMember member = teamMemberRepository.findById(id)
                .filter(m -> !m.isArchived())
                .orElseThrow(() -> new ResourceNotFoundException("Team member not found."));
        member.setArchived(true);
        member.setActive(false);
        teamMemberRepository.save(member);
        auditService.log(actorEmail, actorRoles, "TEAM_MEMBER_ARCHIVED", "TeamMember", member.getId(), member.getFullName(), ip);
    }

    private void applyTeamMember(TeamMember member, TeamMemberDto dto) {
        member.setFullName(dto.getFullName().trim());
        member.setRoleTitle(dto.getRoleTitle().trim());
        member.setDepartment(dto.getDepartment() != null ? dto.getDepartment().trim() : null);
        member.setBio(dto.getBio().trim());
        member.setLeadership(dto.isLeadership());
        member.setLinkedinUrl(dto.getLinkedinUrl() != null && !dto.getLinkedinUrl().isBlank() ? dto.getLinkedinUrl().trim() : null);
        member.setDisplayOrder(dto.getDisplayOrder() != null ? dto.getDisplayOrder() : 0);
        member.setActive(dto.isActive());
    }
}
