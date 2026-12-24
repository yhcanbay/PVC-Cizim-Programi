import { useState, type FormEvent, type ReactNode } from 'react';
import type { CizimIcerigi, Dolgu, DolguTipi, KapiTipi, Kayit, PencereAcilimTipi } from '../../types';
import { describePart, DOOR_TYPES, FILL_OPTIONS, WINDOW_OPENINGS } from '../../utils/drawingOptions';
import type { SashOptions } from '../../utils/drawingTree';

/** What the panel shows for the selected area: the list of actions, or the form of one of them. */
export type PanelMode = 'ACTIONS' | Kayit['yon'] | 'PENCERE' | 'KAPI' | 'DOLGU';

interface EditPanelProps {
    /** The selected area, sash or slat. */
    part: CizimIcerigi | undefined;
    /** The sash or slat around it. */
    parent: CizimIcerigi | undefined;
    mode: PanelMode;
    onModeChange: (mode: PanelMode) => void;
    onSplit: (yon: Kayit['yon'], offset: number) => void;
    onAddSash: (options: SashOptions) => void;
    onChangeFill: (dolguTipi: DolguTipi) => void;
    onDelete: () => void;
    onSelect: (id: string) => void;
    onCancel: () => void;
}

export function EditPanel({ part, parent, mode, onModeChange, onSplit, onAddSash, onChangeFill, onDelete, onSelect, onCancel }: EditPanelProps) {
    // Kept here so the next sash starts with the last choice.
    const [windowOpening, setWindowOpening] = useState<PencereAcilimTipi>('SAGA_TEK');
    const [doorType, setDoorType] = useState<KapiTipi>('BALKON_SAGA');

    if (!part) {
        return (
            <div className="edit-panel idle">
                <div className="edit-panel-hand">👈</div>
                <div>İşlem yapmak için çizimdeki bir alana, kanada veya kayda tıklayın.</div>
            </div>
        );
    }

    const { name, detail } = describePart(part);
    const parentButton = parent && (
        <div className="edit-panel-parent">
            <span className="edit-panel-label">Bağlı olduğu parça:</span>
            <button type="button" onClick={() => onSelect(parent.id)}>{describePart(parent).name}</button>
        </div>
    );

    if (part.tip !== 'DOLGU') {
        return (
            <div className="edit-panel">
                <h3>{name}</h3>
                <div className="edit-panel-area">
                    {detail}
                    {part.tip === 'KANAT' && <><br /><strong>{part.genislik} x {part.yukseklik}</strong></>}
                </div>
                <div className="edit-panel-actions">
                    <button type="button" className="delete" onClick={onDelete}>🗑️ {part.tip === 'KANAT' ? 'Kanadı' : 'Kaydı'} Sil</button>
                </div>
                <p className="edit-panel-note">
                    {part.tip === 'KANAT'
                        ? 'Kanadın içindeki cam ve bölmeler kalır.'
                        : 'Kaydın iki yanı birleşir. İki yanda aynı dolgu varsa kalır, yoksa alan boşalır.'}
                </p>
                {parentButton}
            </div>
        );
    }

    const fill = part;
    switch (mode) {
        case 'YATAY':
        case 'DIKEY':
            // The key empties the form when another area or direction is chosen.
            return <SplitForm key={`${fill.id}-${mode}`} fill={fill} yon={mode} onSplit={onSplit} onCancel={onCancel} />;
        case 'PENCERE':
            return (
                <PanelForm
                    title="Pencere Kanadı Ekle"
                    submitLabel="Ekle"
                    onSubmit={() => onAddSash({ kanatTipi: 'PENCERE', pencereAcilimTipi: windowOpening })}
                    onCancel={onCancel}
                >
                    <Choices label="Açılım Tipi:" options={WINDOW_OPENINGS} value={windowOpening} onChange={setWindowOpening} />
                </PanelForm>
            );
        case 'KAPI':
            return (
                <PanelForm
                    title="Kapı Kanadı Ekle"
                    submitLabel="Ekle"
                    onSubmit={() => onAddSash({ kanatTipi: 'KAPI', kapiTipi: doorType })}
                    onCancel={onCancel}
                >
                    <Choices label="Kapı Tipi:" options={DOOR_TYPES} value={doorType} onChange={setDoorType} />
                </PanelForm>
            );
        case 'DOLGU':
            return <FillForm key={fill.id} fill={fill} onChangeFill={onChangeFill} onCancel={onCancel} />;
        case 'ACTIONS':
            return (
                <div className="edit-panel">
                    <h3>{name}</h3>
                    <div className="edit-panel-area">{detail}<br /><strong>{fill.genislik} x {fill.yukseklik}</strong></div>
                    <div className="edit-panel-actions">
                        <button type="button" onClick={() => onModeChange('YATAY')}>↔️ Yatay Böl</button>
                        <button type="button" onClick={() => onModeChange('DIKEY')}>↕️ Dikey Böl</button>
                    </div>
                    <div className="edit-panel-actions">
                        <button type="button" onClick={() => onModeChange('PENCERE')}>🔲 Pencere Kanadı Ekle</button>
                        <button type="button" onClick={() => onModeChange('KAPI')}>🚪 Kapı Kanadı Ekle</button>
                    </div>
                    <div className="edit-panel-actions">
                        <button type="button" onClick={() => onModeChange('DOLGU')}>🎨 Dolgu Değiştir</button>
                    </div>
                    {parentButton}
                </div>
            );
    }
}

interface PanelFormProps {
    title: string;
    submitLabel: string;
    onSubmit: () => void;
    onCancel: () => void;
    children: ReactNode;
}

function PanelForm({ title, submitLabel, onSubmit, onCancel, children }: PanelFormProps) {
    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        onSubmit();
    };

    return (
        <div className="edit-panel">
            <h3>{title}</h3>
            <form onSubmit={handleSubmit}>
                {children}
                <div className="drawing-form-actions">
                    <button type="button" onClick={onCancel}>İptal</button>
                    <button type="submit">{submitLabel}</button>
                </div>
            </form>
        </div>
    );
}

interface ChoicesProps<T extends string> {
    label?: string;
    options: { id: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
}

function Choices<T extends string>({ label, options, value, onChange }: ChoicesProps<T>) {
    return (
        <div role="group" aria-label={label}>
            {label && <div className="edit-panel-label">{label}</div>}
            <div className="edit-panel-choices">
                {options.map(option => (
                    <button key={option.id} type="button" aria-pressed={value === option.id} onClick={() => onChange(option.id)}>
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

function SplitForm({ fill, yon, onSplit, onCancel }: { fill: Dolgu; yon: Kayit['yon'] } & Pick<EditPanelProps, 'onSplit' | 'onCancel'>) {
    const [distance, setDistance] = useState('');
    const length = yon === 'YATAY' ? fill.yukseklik : fill.genislik;

    return (
        <PanelForm
            title={yon === 'YATAY' ? 'Yatay Bölme' : 'Dikey Bölme'}
            submitLabel="Uygula"
            onSubmit={() => onSplit(yon, Number(distance))}
            onCancel={onCancel}
        >
            <label className="edit-panel-distance">
                <span className="edit-panel-label">{yon === 'YATAY' ? 'Üstten mesafe (mm):' : 'Soldan mesafe (mm):'}</span>
                <input type="number" min="1" max={length - 1} required autoFocus value={distance} onChange={(e) => setDistance(e.target.value)} />
                <small>En fazla {length - 1} mm</small>
            </label>
        </PanelForm>
    );
}

function FillForm({ fill, onChangeFill, onCancel }: { fill: Dolgu } & Pick<EditPanelProps, 'onChangeFill' | 'onCancel'>) {
    const [dolguTipi, setDolguTipi] = useState(fill.dolguTipi);
    return (
        <PanelForm title="Dolgu Özellikleri" submitLabel="Güncelle" onSubmit={() => onChangeFill(dolguTipi)} onCancel={onCancel}>
            <Choices options={FILL_OPTIONS} value={dolguTipi} onChange={setDolguTipi} />
        </PanelForm>
    );
}
