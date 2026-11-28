package com.cityexplorer.backend.user.service;

import com.cityexplorer.backend.user.entity.User;

public record RefreshTokenRotationResult(boolean successful,
        String userEmail,
        String newRefreshToken) {

}
