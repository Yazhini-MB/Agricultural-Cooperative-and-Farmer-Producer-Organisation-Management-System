package com.agco.backend.service;

import com.agco.backend.dto.request.LoginRequest;
import com.agco.backend.dto.request.RegisterRequest;
import com.agco.backend.dto.response.LoginResponse;
import com.agco.backend.dto.response.RegisterResponse;

public interface AuthenticationService {

    RegisterResponse register(RegisterRequest request);

    LoginResponse login(LoginRequest request);
}
