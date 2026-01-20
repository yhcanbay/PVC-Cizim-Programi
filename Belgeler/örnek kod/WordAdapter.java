package com.brobeyler.adapter;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import com.brobeyler.basic.IBasicAdapter;
import com.brobeyler.dto.DtoMean;
import com.brobeyler.dto.DtoWord;
import com.brobeyler.entity.models.Word;

public class WordAdapter implements IBasicAdapter<Word, DtoWord> {

    private static volatile WordAdapter instance;

    public static WordAdapter getInstance() {
        if (instance == null) {
            synchronized (WordAdapter.class) {
                if (instance == null) {
                    instance = new WordAdapter();
                }
            }
        }
        return instance;
    }

    private WordAdapter() {
    }

    @Override
    public DtoWord toDto(Word entity) {
        if (entity == null) {
            return null;
        }

        // // Means'i DTO'ya çevir
        // List<DtoMean> means = new ArrayList<>();
        // if (entity.getMeans() != null) {
        // means = entity.getMeans().stream()
        // .map(mean -> DtoMean.builder()
        // .meanId(mean.getMeanId())
        // .mean(mean.getMean())
        // .build())
        // .collect(Collectors.toList());
        // }

        return DtoWord.builder()
                .wordId(entity.getWordId())
                .wordName(entity.getWordName())
                .createDate(entity.getCreateDate())
                // .means(means)
                .build();
    }

    @Override
    public Word createEntity(DtoWord dto) {
        if (dto == null) {
            return null;
        }

        Word word = new Word();
        word.setWordName(dto.getWordName());
        word.setCreateDate(LocalDate.now());

        return word;
    }

    @Override
    public void updateEntity(DtoWord dto, Word entity) {
        if (dto == null || entity == null) {
            return;
        }
        Optional.ofNullable(dto.getWordName()).ifPresent(entity::setWordName);
    }
}
