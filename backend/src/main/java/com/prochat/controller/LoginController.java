package com.prochat.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin
public class LoginController {

    @PostMapping("/login")
    public ResponseEntity<String> login(@RequestBody Map<String, String> data) {

        String username = data.get("username");

        if (username != null && username.length() >= 3) {
            return ResponseEntity.ok("success");
        }
        return ResponseEntity.status(401).body("Invalid username");
    }
}