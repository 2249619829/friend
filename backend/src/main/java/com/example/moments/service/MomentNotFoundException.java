package com.example.moments.service;

public class MomentNotFoundException extends RuntimeException {

    public MomentNotFoundException(String momentId) {
        super("Moment not found: " + momentId);
    }
}
