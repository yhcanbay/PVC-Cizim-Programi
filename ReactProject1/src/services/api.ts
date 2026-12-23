import axios from 'axios';
import { accessToken, csrfHeaders, renewSession, rejectAccessToken, AuthStore } from './auth';
import type { DtoCustomer, DtoJob, DtoPvcMeasure, DtoCompanyInformation, DtoPriceList, DtoFinanceEntry, DtoJobQuote, QuotePricing } from '../types';
export const api = axios.create({ baseURL: '/api', withCredentials: true });
api.interceptors.request.use(async config => {
    const token = accessToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (!['get', 'head', 'options'].includes(config.method?.toLowerCase() || 'get')) {
        Object.assign(config.headers, await csrfHeaders());
    }
    return config;
});
api.interceptors.response.use(response => response, async error => {
    const original = error.config;
    if (error.response?.status === 403 && error.response.data?.code === 'PASSWORD_CHANGE_REQUIRED') AuthStore.requirePasswordChange();
    if (error.response?.status === 401 && original && !original._retry) {
        original._retry = true;
        rejectAccessToken(String(original.headers.Authorization || '').replace(/^Bearer /, ''));
        await renewSession();
        original.headers.Authorization = `Bearer ${accessToken()}`;
        return api(original);
    }
    return Promise.reject(error);
});
export const AuthService = {
    logout: () => AuthStore.logout(),
};
const customerInput = (d: Partial<DtoCustomer>) => ({ firstName: d.firstName, lastName: d.lastName, phoneNumber: d.phoneNumber });
const jobInput = (d: Partial<DtoJob>) => ({ jobName: d.jobName, jobAddress: d.jobAddress, stateName: d.stateName, customerId: d.customerId });
const measureInput = (d: Partial<DtoPvcMeasure>) => ({ jobId: d.jobId, quantity: d.quantity, en: d.en, boy: d.boy, drawingData: d.drawingData });
const companyInput = (d: Partial<DtoCompanyInformation>) => ({ companyName: d.companyName, companyPhoneNumber: d.companyPhoneNumber, companyAddress: d.companyAddress });
const priceInput = (d: Partial<DtoPriceList>) => ({ value: d.value, price: d.price, unit: d.unit });
const financeInput = (d: Partial<DtoFinanceEntry>) => ({ entryType: d.entryType, category: d.category, amount: d.amount, entryDate: d.entryDate, description: d.description, jobId: d.jobId });
export const CustomerService = {
    getAll: () => api.get('/customer/getAll'),
    save: (data: Partial<DtoCustomer>) => api.post('/customer/save', customerInput(data)),
    delete: (id: number) => api.delete(`/customer/delete/${id}`),
    update: (id: number, data: Partial<DtoCustomer>) => api.put(`/customer/update/${id}`, customerInput(data)),
    getById: (id: number) => api.get(`/customer/getById/${id}`),
    getByFirstName: (firstName: string) => api.get(`/customer/getByFirstName/${encodeURIComponent(firstName)}`),
};

export const JobService = {
    getAll: () => api.get('/job/getAll'),
    save: (data: Partial<DtoJob>) => api.post('/job/save', jobInput(data)),
    delete: (id: number) => api.delete(`/job/delete/${id}`),
    update: (id: number, data: Partial<DtoJob>) => api.put(`/job/update/${id}`, jobInput(data)),
    getById: (id: number) => api.get(`/job/getById/${id}`),
    getByJobName: (jobName: string) => api.get(`/job/getByJobName/${encodeURIComponent(jobName)}`),
    getByCustomerId: (customerId: number) => api.get(`/job/getByCustomerId/${customerId}`),
};

export const MeasureService = {
    save: (data: Partial<DtoPvcMeasure>) => api.post('/measure/save', measureInput(data)),
    delete: (id: number) => api.delete(`/measure/delete/${id}`),
    update: (id: number, data: Partial<DtoPvcMeasure>) => api.put(`/measure/update/${id}`, measureInput(data)),
    getByJobId: (jobId: number) => api.get(`/measure/getByJobId/${jobId}`),
    /** Marble and plaster are areas in m². */
    calculateJobQuote: (jobId: number, params: { kdvRate?: number; marble?: number; plaster?: number }) =>
        api.get<DtoJobQuote>(`/rest/pvc-measure/calculate-job/${jobId}`, { params }),
    /** Prices the rows on screen. A total typed by hand is kept and the subtotal and VAT are worked back from it. */
    priceQuote: ({ items, kdvRate }: Pick<QuotePricing, 'items' | 'kdvRate'>, total: number | null) =>
        api.post<QuotePricing>('/rest/pvc-measure/price-quote', {
            items: items.map(({ productName, quantity, unit, unitPrice }) => ({ productName, quantity, unit, unitPrice })),
            kdvRate,
            total,
        }),
};

export const CompanyInformationService = {
    getAll: () => api.get('/company-information/getAll'),
    save: (data: Partial<DtoCompanyInformation>) => api.post('/company-information/save', companyInput(data)),
    update: (id: number, data: Partial<DtoCompanyInformation>) => api.put(`/company-information/update/${id}`, companyInput(data)),
};

export const PriceListService = {
    getAll: () => api.get('/priceList/getAll'),
    update: (value: string, data: Partial<DtoPriceList>) => api.put(`/priceList/update/${encodeURIComponent(value)}`, priceInput(data)),
};

export const SavedQuoteService = {
    save: (formData: FormData) => api.post('/saved-quote/save', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    }),
    getByJobId: (jobId: number) => api.get(`/saved-quote/getByJobId/${jobId}`),
    download: (savedQuoteId: number) => api.get(`/saved-quote/download/${savedQuoteId}`, {
        responseType: 'blob',
        headers: { Accept: 'application/pdf' },
    }),
    delete: (savedQuoteId: number) => api.delete(`/saved-quote/delete/${savedQuoteId}`),
};

export const FinanceEntryService = {
    getAll: () => api.get('/finance-entry/getAll'),
    save: (data: Partial<DtoFinanceEntry>) => api.post('/finance-entry/save', financeInput(data)),
    update: (id: number, data: Partial<DtoFinanceEntry>) => api.put(`/finance-entry/update/${id}`, financeInput(data)),
    delete: (id: number) => api.delete(`/finance-entry/delete/${id}`),
    getYearlySummary: (year: number) => api.get(`/finance-entry/report/year/${year}`),
    getMonthlySummary: (year: number, month: number) => api.get(`/finance-entry/report/month/${year}/${month}`),
};
