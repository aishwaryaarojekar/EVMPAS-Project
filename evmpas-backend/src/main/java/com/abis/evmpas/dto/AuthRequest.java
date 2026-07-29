package com.abis.evmpas.dto;

import lombok.Data;

@Data
public class AuthRequest {
    private String email;
    private String password;
}
