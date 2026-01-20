package com.yhcanbay.PvcApp.basic;

public interface IBasicAdapter<E, D> {
    D toDto(E entity);

    E createEntity(D dto);

    void updateEntity(D dto, E entity);
}
