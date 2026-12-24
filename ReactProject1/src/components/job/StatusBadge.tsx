import type { DtoJob } from '../../types';
import { JOB_STATES, type JobState } from '../../utils/jobStates';
import './job.css';

/** The state of a job. Approved jobs are green everywhere. */
export function StatusBadge({ state, large = false }: { state: DtoJob['stateName']; large?: boolean }) {
    const classes = ['status-badge', state === 'ONAYLANDI' && 'approved', large && 'large'];
    return <span className={classes.filter(Boolean).join(' ')}>{JOB_STATES[state as JobState] ?? 'Belirsiz'}</span>;
}
