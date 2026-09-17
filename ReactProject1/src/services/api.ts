import axios from 'axios';

const API_URL = 'http://localhost:8080';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => {
        return response;
    },
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;
            try {
                const refreshToken = localStorage.getItem('refreshToken');
                if (refreshToken) {
                    const response = await axios.post(`${API_URL}/refresh`, {
                        refreshToken: refreshToken,
                    });
                    if (response.data.accessToken) {
                        localStorage.setItem('accessToken', response.data.accessToken);
                        if (response.data.refreshToken) {
                            localStorage.setItem('refreshToken', response.data.refreshToken);
                        }
                        originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
                        return api(originalRequest);
                    }
                }
            } catch (error) {
                console.log("Refresh token expired or invalid");
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const AuthService = {
    login: (loginRequest: any) => axios.post(`${API_URL}/authenticate`, loginRequest),
    register: (registerRequest: any) => axios.post(`${API_URL}/register`, registerRequest),
    logout: async (username: string) => {
        try {
            await api.post(`/logout/${username}`);
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('username');
            window.location.href = '/login';
        }
    }
};

export const CustomerService = {
    getAll: () => api.get('/customer/getAll'),
    save: (data: any) => api.post('/customer/save', data),
    delete: (id: number) => api.delete(`/customer/delete/${id}`),
    update: (id: number, data: any) => api.put(`/customer/update/${id}`, data),
    getById: (id: number) => api.get(`/customer/getById/${id}`),
    getByFirstName: (firstName: string) => api.get(`/customer/getByFirstName/${firstName}`),
};

export const JobService = {
    getAll: () => api.get('/job/getAll'),
    save: (data: any) => api.post('/job/save', data),
    delete: (id: number) => api.delete(`/job/delete/${id}`),
    update: (id: number, data: any) => api.put(`/job/update/${id}`, data),
    getById: (id: number) => api.get(`/job/getById/${id}`),
    getByJobName: (jobName: string) => api.get(`/job/getByJobName/${jobName}`),
    getByCustomerId: (customerId: number) => api.get(`/job/getByCustomerId/${customerId}`),
};

export const MeasureService = {
    getAll: () => api.get('/measure/getAll'),
    save: (data: any) => api.post('/measure/save', data),
    delete: (id: number) => api.delete(`/measure/delete/${id}`),
    update: (id: number, data: any) => api.put(`/measure/update/${id}`, data),
    getByJobId: (jobId: number) => api.get(`/measure/getByJobId/${jobId}`),
    calculateJobQuote: (jobId: number) => api.get(`/rest/pvc-measure/calculate-job/${jobId}`),
};

export const CompanyInformationService = {
    getAll: () => api.get('/company-information/getAll'),
    save: (data: any) => api.post('/company-information/save', data),
    update: (id: number, data: any) => api.put(`/company-information/update/${id}`, data),
};

export const PriceListService = {
    getAll: () => api.get('/priceList/getAll'),
    update: (value: string, data: any) => api.put(`/priceList/update/${value}`, data),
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
    save: (data: any) => api.post('/finance-entry/save', data),
    update: (id: number, data: any) => api.put(`/finance-entry/update/${id}`, data),
    delete: (id: number) => api.delete(`/finance-entry/delete/${id}`),
    getYearlySummary: (year: number) => api.get(`/finance-entry/report/year/${year}`),
    getMonthlySummary: (year: number, month: number) => api.get(`/finance-entry/report/month/${year}/${month}`),
};

