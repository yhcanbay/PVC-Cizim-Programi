import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { QuoteOptionsModal } from '../components/job/QuoteOptionsModal';
import { QuoteDocument } from '../components/quote/QuoteDocument';
import { Button } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { UnsavedWarning } from '../components/ui/UnsavedWarning';
import { useQuote } from '../hooks/useQuote';
import { CompanyInformationService, MeasureService } from '../services/api';
import type { DtoCompanyInformation, DtoPvcMeasure } from '../types';
import { loadQuoteOptions } from '../utils/quoteOptions';

/** The quote of a job, calculated from its saved measures each time the page is opened. */
export default function QuotePage() {
    const jobId = Number(useParams().id);
    const navigate = useNavigate();
    const { quote, prepare, edited, ...editing } = useQuote(jobId);
    const [companyInfo, setCompanyInfo] = useState<DtoCompanyInformation | null>(null);
    /** The measures drawn on the quote; null when it has no drawings. */
    const [measures, setMeasures] = useState<DtoPvcMeasure[] | null>(null);
    const [state, setState] = useState<'LOADING' | 'READY' | 'FAILED'>('LOADING');
    const [choosingOptions, setChoosingOptions] = useState(false);

    const load = useCallback(async () => {
        try {
            const [drawn, companies] = await Promise.all([
                loadQuoteOptions(jobId).drawings ? MeasureService.getByJobId(jobId) : null,
                CompanyInformationService.getAll(),
                prepare(),
            ]);
            setMeasures(drawn && drawn.data);
            setCompanyInfo(companies.data[0] ?? null);
            setState('READY');
        } catch {
            console.error('Error preparing quote');
            setState('FAILED');
        }
    }, [jobId, prepare]);

    useEffect(() => { void load(); }, [load]);

    const isUnsaved = useCallback(() => edited, [edited]);

    return (
        <div className="page">
            <PageHeader
                title="Fiyat Teklifi"
                subtitle={quote ? `${quote.customerName} - ${quote.jobName}` : ''}
                onBack={() => navigate(`/job/${jobId}`)}
            >
                <Button variant="outline" onClick={() => setChoosingOptions(true)}>Seçenekleri Değiştir</Button>
                <Button variant="outline" onClick={() => navigate(`/job/${jobId}/saved-quotes`)}>Kaydedilmiş Teklifler</Button>
            </PageHeader>

            {state === 'LOADING' && <div className="page-message">Teklif hazırlanıyor...</div>}
            {state === 'FAILED' && (
                <div role="alert" className="notice notice-error">
                    <p>Teklif hazırlanamadı.</p>
                    <Button variant="card" onClick={() => { setState('LOADING'); void load(); }}>Tekrar Dene</Button>
                </div>
            )}
            {state === 'READY' && quote && <QuoteDocument quote={quote} measures={measures} companyInfo={companyInfo} {...editing} />}

            {choosingOptions && (
                <QuoteOptionsModal
                    jobId={jobId}
                    note={edited ? 'Teklif yeniden hesaplanır; elle değiştirdiğiniz tutarlar listedeki fiyatlara döner.' : undefined}
                    onSubmit={async () => { await load(); setChoosingOptions(false); }}
                    onClose={() => setChoosingOptions(false)}
                />
            )}
            <UnsavedWarning isUnsaved={isUnsaved}>
                Teklifteki tutarları değiştirdiniz ama teklifi kaydetmediniz veya yazdırmadınız. Şimdi çıkarsanız değişiklikler kaybolur.
            </UnsavedWarning>
        </div>
    );
}
