package com.brobeyler.controller.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.brobeyler.controller.IWordController;
import com.brobeyler.dto.DtoWord;
import com.brobeyler.dto.transfer.DtoWordAndMeans;
import com.brobeyler.dto.transfer.DtoWordWithMean;
import com.brobeyler.service.IWordService;

import java.util.List;

@RestController
@RequestMapping(path = "/word")
public class WordControllerImpl implements IWordController {

    @Autowired
    private IWordService wordService;

    @Override
    public DtoWord saveWord(DtoWord dtoWord) {
        return wordService.saveWord(dtoWord);
    }

    @Override
    public void deleteWord(Long id) {
        wordService.deleteWord(id);
    }

    @Override
    public DtoWord updateWord(Long id, DtoWord dtoWord) {
        return wordService.updateWord(id, dtoWord);
    }

    @Override
    public List<DtoWord> getAllWords() {
        return wordService.getAllWords();
    }

    @Override
    public List<DtoWordAndMeans> getWordsByDictionaryId(Long dictionaryId) {
        return wordService.getWordsByDictionaryId(dictionaryId);
    }

    @Override
    public void addWordToDictionary(DtoWordWithMean dtoWordWithMean) {
        wordService.addWordToDictionary(dtoWordWithMean);
    }
}
