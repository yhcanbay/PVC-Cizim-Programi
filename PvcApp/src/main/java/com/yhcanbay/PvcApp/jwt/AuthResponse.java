package com.yhcanbay.PvcApp.jwt;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {

    private String accsessToken;

    private String refreshToken;

    private Long userId;
}
