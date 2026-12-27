package com.mavrista.dto;

import com.mavrista.model.Testimonial;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TestimonialDto {
    private String id;

    @NotBlank(message = "Author name is required")
    @Size(max = 120)
    private String authorName;

    @NotBlank(message = "Author role is required")
    @Size(max = 120)
    private String authorRole;

    @Size(max = 140)
    private String organization;

    @NotBlank(message = "Quote is required")
    @Size(min = 10, max = 1500)
    private String quote;

    @Min(1)
    @Max(5)
    private Integer rating = 5;

    private boolean consentGiven = false;
    private boolean published = false;

    public static TestimonialDto from(Testimonial entity) {
        TestimonialDto dto = new TestimonialDto();
        dto.id = entity.getId();
        dto.authorName = entity.getAuthorName();
        dto.authorRole = entity.getAuthorRole();
        dto.organization = entity.getOrganization();
        dto.quote = entity.getQuote();
        dto.rating = entity.getRating();
        dto.consentGiven = entity.isConsentGiven();
        dto.published = entity.isPublished();
        return dto;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public String getAuthorRole() { return authorRole; }
    public void setAuthorRole(String authorRole) { this.authorRole = authorRole; }
    public String getOrganization() { return organization; }
    public void setOrganization(String organization) { this.organization = organization; }
    public String getQuote() { return quote; }
    public void setQuote(String quote) { this.quote = quote; }
    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }
    public boolean isConsentGiven() { return consentGiven; }
    public void setConsentGiven(boolean consentGiven) { this.consentGiven = consentGiven; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
}
