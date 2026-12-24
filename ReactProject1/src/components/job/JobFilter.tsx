import type { DtoJob } from '../../types';
import { JOB_STATES } from '../../utils/jobStates';
import './job.css';

const OPTIONS = { ALL: 'Tümü', ...JOB_STATES };
export type JobFilterValue = keyof typeof OPTIONS;

export const matchesFilter = (job: DtoJob, filter: JobFilterValue) => filter === 'ALL' || job.stateName === filter;

export function JobFilter({ value, onChange }: { value: JobFilterValue; onChange: (value: JobFilterValue) => void }) {
    return (
        <div className="job-filter">
            {(Object.keys(OPTIONS) as JobFilterValue[]).map(option => (
                <button key={option} type="button" data-state={option} aria-pressed={value === option} onClick={() => onChange(option)}>
                    {OPTIONS[option]}
                </button>
            ))}
        </div>
    );
}
