package com.prochat.controller;

import com.prochat.model.User;
import com.prochat.service.UserService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@CrossOrigin
public class AuthController {

    @Autowired
    private UserService userService;

    @PostMapping("/register")
public String register(@RequestBody User user) {

    System.out.println("REGISTER API HIT");
    System.out.println(user.getUsername());

    boolean success = userService.register(user.getUsername(), user.getPassword());

    if (success)
        return "Registration successful";
    else
        return "User already exists";
}

    @PostMapping("/login")
    public String login(@RequestBody User user) {

        boolean valid = userService.login(user.getUsername(), user.getPassword());

        if (valid)
            return "Login success";
        else
            return "Invalid credentials";
    }
}

