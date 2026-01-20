package com.brobeyler.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

import com.brobeyler.entity.models.Word;

@Repository
public interface WordRepository extends JpaRepository<Word, Long> {
}
