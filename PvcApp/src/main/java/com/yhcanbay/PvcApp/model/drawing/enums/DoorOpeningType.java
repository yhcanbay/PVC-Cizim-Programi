package com.yhcanbay.PvcApp.model.drawing.enums;

import com.yhcanbay.PvcApp.dto.DtoCalculatingResult;

public enum DoorOpeningType {
    BALKON_SAGA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setBALKON_KILIDI(result.getBALKON_KILIDI() + 1);
        }
    },
    BALKON_SOLA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setBALKON_KILIDI(result.getBALKON_KILIDI() + 1);
        }
    },
    KILITLI_SAGA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setKILITLI_KAPI_KILIDI(result.getKILITLI_KAPI_KILIDI() + 1);
        }
    },
    KILITLI_SOLA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setKILITLI_KAPI_KILIDI(result.getKILITLI_KAPI_KILIDI() + 1);
        }
    },
    IC_SAGA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setIC_KAPI_KILIDI(result.getIC_KAPI_KILIDI() + 1);
        }
    },
    IC_SOLA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setIC_KAPI_KILIDI(result.getIC_KAPI_KILIDI() + 1);
        }
    },
    WC_SAGA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setWC_KILIDI(result.getWC_KILIDI() + 1);
        }
    },
    WC_SOLA {
        @Override
        public void calculateAccessories(DtoCalculatingResult result) {
            result.setWC_KILIDI(result.getWC_KILIDI() + 1);
        }
    };

    public abstract void calculateAccessories(DtoCalculatingResult result);
}
