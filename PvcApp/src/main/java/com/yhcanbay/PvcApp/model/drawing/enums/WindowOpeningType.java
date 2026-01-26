package com.yhcanbay.PvcApp.model.drawing.enums;

import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;

public enum WindowOpeningType {

    SAGA_TEK {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setTEK_ACILIM_ISPANYOLET(result.getTEK_ACILIM_ISPANYOLET() + 1);
        }
    },

    SOLA_TEK {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setTEK_ACILIM_ISPANYOLET(result.getTEK_ACILIM_ISPANYOLET() + 1);
        }
    },

    SAGA_CIFT_ACILIM {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setCIFT_ACILIM_AKSESUARI(result.getCIFT_ACILIM_AKSESUARI() + 1);
        }
    },

    SOLA_CIFT_ACILIM {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setCIFT_ACILIM_AKSESUARI(result.getCIFT_ACILIM_AKSESUARI() + 1);
        }
    },

    VASISTAS {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setVASISTAS_AKSESUARI(result.getVASISTAS_AKSESUARI() + 1);
        }
    };

    public abstract void calculateAccessories(DtoCalculatingResult result);
}
