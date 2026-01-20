package com.brobeyler.service.impl;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.brobeyler.adapter.WordAdapter;
import com.brobeyler.dto.DtoMean;
import com.brobeyler.dto.DtoWord;
import com.brobeyler.dto.transfer.DtoWordAndMeans;
import com.brobeyler.dto.transfer.DtoWordWithMean;
import com.brobeyler.entity.models.DictionaryEntry;
import com.brobeyler.entity.models.Mean;
import com.brobeyler.entity.models.Word;
import com.brobeyler.repository.DictionaryEntryRepository;
import com.brobeyler.repository.WordRepository;
import com.brobeyler.service.IWordService;

@Service
public class WordServiceImpl implements IWordService {

    @Autowired
    private WordRepository wordRepository;

    @Autowired
    private DictionaryEntryRepository dictionaryEntryRepository;

    private final WordAdapter wordAdapter = WordAdapter.getInstance();

    @Override
    public DtoWord saveWord(DtoWord dtoWord) {
        if (dtoWord == null) {
            throw new IllegalArgumentException("DtoWord cannot be null");
        }

        Word word = wordAdapter.createEntity(dtoWord);
        Word savedWord = wordRepository.save(word);
        return wordAdapter.toDto(savedWord);
    }

    @Override
    public void deleteWord(Long id) {
        Optional<Word> word = wordRepository.findById(id);
        if (word.isPresent()) {
            wordRepository.delete(word.get());
        }
    }

    @Override
    public DtoWord updateWord(Long id, DtoWord dtoWord) {
        if (dtoWord == null) {
            throw new IllegalArgumentException("DtoWord cannot be null");
        }
        Optional<Word> optional = wordRepository.findById(id);
        if (optional.isPresent()) {
            Word word = optional.get();
            wordAdapter.updateEntity(dtoWord, word);
            Word updatedWord = wordRepository.save(word);
            return wordAdapter.toDto(updatedWord);
        }
        return null;
    }

    @Override
    public List<DtoWord> getAllWords() {
        List<DtoWord> dtoList = new ArrayList<>();
        List<Word> wordList = wordRepository.findAll();
        for (Word word : wordList) {
            DtoWord dto = wordAdapter.toDto(word);
            if (dto != null) {
                dtoList.add(dto);
            }
        }
        return dtoList;
    }

    @Override
    public List<DtoWordAndMeans> getWordsByDictionaryId(Long dictionaryId) {

        List<DictionaryEntry> entries = dictionaryEntryRepository.findByDictionary_DictionaryId(dictionaryId);

        if (entries.isEmpty()) {
            return new ArrayList<>(); // frontendde null kontrolü var mı bilmiyorum, o yüzden boş liste dönüyorum
        }

        List<DtoWordAndMeans> wAndMeans = new ArrayList<>();

        for (DictionaryEntry entry : entries) {
            DtoWordAndMeans wAndMean = DtoWordAndMeans.builder()
                    .wordId(entry.getWord().getWordId())
                    .wordName(entry.getWord().getWordName())
                    .createDate(entry.getWord().getCreateDate())
                    .means(new ArrayList<>())
                    .build();

            for (Mean mean : entry.getMeans()) {
                DtoMean dtoMean = DtoMean.builder()
                        .meanId(mean.getMeanId())
                        .mean(mean.getMean())
                        .build();

                wAndMean.getMeans().add(dtoMean);
            }

            wAndMeans.add(wAndMean);
        }

        return wAndMeans;
    }

    @Override
    @Transactional // Repositorydeki metod @Modifying olduğu için burada @Transactional
                   // kullanmalısınız
    public void addWordToDictionary(DtoWordWithMean dtoWordWithMean) {
        wordRepository.addWordToDictionary(dtoWordWithMean.getDictionaryId(), dtoWordWithMean.getWordName(),
                dtoWordWithMean.getMeaning());
    }
}
