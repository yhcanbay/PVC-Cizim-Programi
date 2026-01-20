package com.brobeyler.service;

import java.util.List;

import org.springframework.web.bind.annotation.RequestBody;

import com.brobeyler.dto.DtoWord;
import com.brobeyler.dto.transfer.DtoWordAndMeans;
import com.brobeyler.dto.transfer.DtoWordWithMean;

public interface IWordService {

    DtoWord saveWord(DtoWord dtoWord);

    void deleteWord(Long id);

    DtoWord updateWord(Long id, DtoWord dtoWord);

    List<DtoWord> getAllWords();

    List<DtoWordAndMeans> getWordsByDictionaryId(Long dictionaryId);

    void addWordToDictionary(@RequestBody DtoWordWithMean dtoWordWithMean);
}
