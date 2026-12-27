package com.mavrista.repository;

import com.mavrista.model.AuthToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.Instant;
import java.util.Optional;

@Repository
public interface AuthTokenRepository extends JpaRepository<AuthToken, String> {

    Optional<AuthToken> findByTokenHashAndTokenType(String tokenHash, String tokenType);

    @Modifying
    @Query("UPDATE AuthToken t SET t.usedAt = :now WHERE t.user.id = :userId AND t.tokenType = :tokenType AND t.usedAt IS NULL")
    int invalidateUnusedTokens(@Param("userId") String userId, @Param("tokenType") String tokenType, @Param("now") Instant now);
}
