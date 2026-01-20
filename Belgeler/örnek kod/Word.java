package com.brobeyler.entity.models;

import java.time.LocalDate;
import java.util.List;

import com.brobeyler.basic.IBasicEntity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import lombok.AllArgsConstructor;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "word")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class Word implements IBasicEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long wordId;

    // @NotEmpty(message = "Kelime alanı boş bırakılamaz")
    // @Size(min = 3,max = 30,message = "Kelime 3 ve 30 karakter arasında
    // olmalıdır")
    private String wordName;

    // @DateTimeFormat(iso = ISO.DATE)
    private LocalDate createDate;

    @OneToMany(mappedBy = "word", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WordLike> like;

    @OneToMany(mappedBy = "word", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WordFavorite> favorite;

    @OneToMany(mappedBy = "word", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<WordReport> reports;
}
