package com.brobeyler.controller;

import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;

import com.brobeyler.dto.DtoWord;
import com.brobeyler.dto.transfer.DtoWordAndMeans;
import com.brobeyler.dto.transfer.DtoWordWithMean;

public interface IWordController {

    @PostMapping("/save")
    DtoWord saveWord(@RequestBody DtoWord dtoWord);

    @DeleteMapping("/delete/{id}")
    void deleteWord(@PathVariable(name = "id") Long id);

    @PutMapping("/update/{id}")
    DtoWord updateWord(@PathVariable(name = "id") Long id, @RequestBody DtoWord dtoWord);

    @GetMapping("/getAll")
    List<DtoWord> getAllWords();

    @PostMapping("/addToDictionary")
    void addWordToDictionary(@RequestBody DtoWordWithMean dtoWordWithMean);

    @GetMapping("/getByDictionary/{dictionaryId}")
    List<DtoWordAndMeans> getWordsByDictionaryId(@PathVariable(name = "dictionaryId") Long dictionaryId);
}
