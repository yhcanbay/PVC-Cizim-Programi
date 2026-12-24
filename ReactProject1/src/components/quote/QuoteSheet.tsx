import type { ReactNode, Ref } from 'react';
import type { DtoCompanyInformation, DtoJobQuote } from '../../types';
import { formatCurrency, formatLira } from '../../utils/money';
import { printedProductName, unitName } from '../../utils/products';
import { EditableAmount } from './EditableAmount';

interface QuoteSheetProps {
    ref: Ref<HTMLDivElement>;
    quote: DtoJobQuote;
    companyInfo: DtoCompanyInformation | null;
    onUnitPriceChange: (index: number, unitPrice: number) => void;
    onTotalChange: (total: number) => void;
    /** The drawings printed below the totals. */
    children?: ReactNode;
}

/** The A4 page the customer receives. Prices and the total can be edited on it. */
export function QuoteSheet({ ref, quote, companyInfo, onUnitPriceChange, onTotalChange, children }: QuoteSheetProps) {
    const { items, subtotal, kdvRate, kdvAmount, total } = quote.pricing;

    return (
        <div ref={ref} className="quote-page">
            <div className="quote-head">
                <div>
                    {companyInfo && (
                        <>
                            <h1>{companyInfo.companyName}</h1>
                            <div className="quote-contact">
                                <div>İletişim No: {companyInfo.companyPhoneNumber}</div>
                                <div>{companyInfo.companyAddress}</div>
                            </div>
                        </>
                    )}
                </div>
                <div className="quote-meta">
                    <div><strong>Rapor Tarihi:</strong> {new Date(quote.quoteDate).toLocaleDateString('tr-TR')}</div>
                    <div><strong>Müşteri Adı:</strong> {quote.customerName}</div>
                    <div><strong>İş:</strong> {quote.jobName}</div>
                </div>
            </div>
            <h2 className="quote-title">MÜŞTERİ TEKLİF FORMU</h2>

            <table className="quote-table">
                <thead>
                    <tr>
                        <th>SATIŞ BİRİMİ</th>
                        <th className="number">MİKTARI</th>
                        <th className="unit">BİRİMİ</th>
                        <th className="number">BİRİM FİYATI</th>
                        <th className="number">TUTAR</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map((item, index) => (
                        <tr key={item.productName}>
                            <td>{printedProductName(item.productName)}</td>
                            <td className="number">{formatCurrency(item.quantity)}</td>
                            <td className="unit">{unitName(item.unit)}</td>
                            <td className="number">
                                <EditableAmount
                                    value={item.unitPrice}
                                    label={`${printedProductName(item.productName)} birim fiyatı`}
                                    onChange={(price) => onUnitPriceChange(index, price)}
                                />
                                <span className="quote-currency">₺</span>
                            </td>
                            <td className="number quote-row-total">{formatLira(item.totalPrice)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="quote-summary">
                <div>
                    <span>TOPLAM :</span>
                    <strong>{formatLira(subtotal)}</strong>
                </div>
                <div>
                    <span>KDV % {kdvRate} :</span>
                    <strong>{formatLira(kdvAmount)}</strong>
                </div>
                <div className="quote-total">
                    <span>TUTARI :</span>
                    <div>
                        <EditableAmount value={total} label="Genel toplam" onChange={onTotalChange} />
                        <span className="quote-currency">₺</span>
                    </div>
                </div>
            </div>

            {children}
        </div>
    );
}
