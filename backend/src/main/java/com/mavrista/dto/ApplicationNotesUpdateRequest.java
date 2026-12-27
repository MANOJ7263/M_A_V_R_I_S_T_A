package com.mavrista.dto;

import jakarta.validation.constraints.Size;

public class ApplicationNotesUpdateRequest {

    @Size(max = 4000)
    private String internalNotes;

    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
}
