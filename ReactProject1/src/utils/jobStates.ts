/** What the states of a job are called on the screen. */
export const JOB_STATES = { TEKLIF_VERILDI: 'Teklif Verildi', ONAYLANDI: 'Onaylandı' };

export type JobState = keyof typeof JOB_STATES;
