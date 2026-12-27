package com.mavrista.dto;

import java.util.List;

public record ServiceDetailResponse(
        ItServiceResponse service,
        List<ItServiceResponse> relatedServices
) {}
