package com.mavrista.repository;

import com.mavrista.model.IssuedDocument;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface IssuedDocumentRepository extends JpaRepository<IssuedDocument, String> {
    Optional<IssuedDocument> findByVerificationCode(String verificationCode);
    Optional<IssuedDocument> findByDocumentNumber(String documentNumber);
    List<IssuedDocument> findByStudentIdOrderByIssuedAtDesc(String studentId);
    Page<IssuedDocument> findByDocumentType(String documentType, Pageable pageable);
}
