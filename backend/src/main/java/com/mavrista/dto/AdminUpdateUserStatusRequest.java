package com.mavrista.dto;

public class AdminUpdateUserStatusRequest {
    private boolean active = true;
    private boolean unlockAccount = false;
    private boolean verifyEmail = false;

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
    public boolean isUnlockAccount() { return unlockAccount; }
    public void setUnlockAccount(boolean unlockAccount) { this.unlockAccount = unlockAccount; }
    public boolean isVerifyEmail() { return verifyEmail; }
    public void setVerifyEmail(boolean verifyEmail) { this.verifyEmail = verifyEmail; }
}
