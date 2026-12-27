package com.mavrista.repository;

import com.mavrista.model.PaymentTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, String> {
    Optional<PaymentTransaction> findByRazorpayOrderId(String razorpayOrderId);
    List<PaymentTransaction> findByStudentIdOrderByCreatedAtDesc(String studentId);
    Page<PaymentTransaction> findByStatus(String status, Pageable pageable);
}
