package com.mavrista.service;

import com.mavrista.dto.InternshipInfoPayloadDto;
import com.mavrista.dto.InternshipProgramConfigDto;
import com.mavrista.dto.TrainingProgramResponse;
import com.mavrista.exception.ResourceNotFoundException;
import com.mavrista.model.InternshipBatch;
import com.mavrista.model.InternshipDomain;
import com.mavrista.model.InternshipProgramConfig;
import com.mavrista.repository.InternshipBatchRepository;
import com.mavrista.repository.InternshipDomainRepository;
import com.mavrista.repository.InternshipProgramConfigRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;

@Service
public class InternshipInfoService {

    @Autowired
    private InternshipProgramConfigRepository configRepository;

    @Autowired
    private InternshipDomainRepository domainRepository;

    @Autowired
    private InternshipBatchRepository batchRepository;

    @Autowired
    private AuditService auditService;

    @Transactional(readOnly = true)
    public InternshipInfoPayloadDto getPublicInternshipInfo() {
        InternshipProgramConfig config = configRepository.findById("default")
                .orElseThrow(() -> new ResourceNotFoundException("Internship program configuration not found."));

        List<InternshipDomain> domains = domainRepository.findByActiveTrueAndArchivedFalseOrderByTitleAsc();
        List<TrainingProgramResponse> domainResponses = new ArrayList<>();
        List<InternshipInfoPayloadDto.BatchOverviewItem> openBatches = new ArrayList<>();

        for (InternshipDomain d : domains) {
            List<InternshipBatch> batches = batchRepository
                    .findByDomainIdAndStatusInAndArchivedFalseOrderByStartDateAsc(d.getId(), List.of("OPEN", "UPCOMING"));
            domainResponses.add(TrainingProgramResponse.from(d, batches));
            for (InternshipBatch b : batches) {
                openBatches.add(new InternshipInfoPayloadDto.BatchOverviewItem(
                        b.getId(),
                        d.getTitle(),
                        d.getSlug(),
                        b.getBatchCode(),
                        b.getName(),
                        b.getStartDate().toString(),
                        b.getEndDate().toString(),
                        Math.max(0, b.getMaxSeats() - b.getEnrolledSeats()),
                        b.getMaxSeats(),
                        b.getStatus()
                ));
            }
        }

        return new InternshipInfoPayloadDto(
                InternshipProgramConfigDto.from(config),
                domainResponses,
                openBatches
        );
    }

    @Transactional(readOnly = true)
    public InternshipProgramConfigDto getAdminConfig() {
        InternshipProgramConfig config = configRepository.findById("default")
                .orElseThrow(() -> new ResourceNotFoundException("Internship program configuration not found."));
        return InternshipProgramConfigDto.from(config);
    }

    @Transactional
    public InternshipProgramConfigDto updateConfig(
            InternshipProgramConfigDto dto, String actorEmail, String actorRoles, String ip) {
        InternshipProgramConfig config = configRepository.findById("default")
                .orElseGet(InternshipProgramConfig::new);
        config.setId("default");
        config.setHeroTitle(dto.getHeroTitle().trim());
        config.setHeroDescription(dto.getHeroDescription().trim());
        config.setDurationSummary(dto.getDurationSummary().trim());
        config.setWorkMode(dto.getWorkMode().trim());
        config.setEligibility(dto.getEligibility().trim());
        config.setRequirements(dto.getRequirements().trim());
        config.setFeesNote(dto.getFeesNote().trim());
        config.setExpectations(dto.getExpectations().trim());
        config.setCompletionCriteria(dto.getCompletionCriteria().trim());
        config.setWhatStudentsReceive(dto.getWhatStudentsReceive().trim());
        config.setFaqs(dto.getFaqs() != null ? dto.getFaqs().trim() : null);
        config.setApplicationsOpen(dto.isApplicationsOpen());

        InternshipProgramConfig saved = configRepository.save(config);
        auditService.log(actorEmail, actorRoles, "INTERNSHIP_CONFIG_UPDATED", "InternshipProgramConfig", saved.getId(),
                "applicationsOpen=" + saved.isApplicationsOpen(), ip);
        return InternshipProgramConfigDto.from(saved);
    }
}
