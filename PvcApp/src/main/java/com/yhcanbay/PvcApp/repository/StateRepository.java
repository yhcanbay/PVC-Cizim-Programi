package com.yhcanbay.PvcApp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.yhcanbay.PvcApp.entity.State;

@Repository
public interface StateRepository extends JpaRepository<State, String> {
}
