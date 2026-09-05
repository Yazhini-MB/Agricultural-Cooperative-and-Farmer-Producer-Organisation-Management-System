import axios from "axios";
import { getToken, removeToken } from "../utils/token";

const BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getToken();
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
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      removeToken();
    }
    return Promise.reject(error);
  }
);

export const loginApi = (email, password) => {
  return api.post("/api/v1/auth/login", { email, password });
};

export const registerApi = (userData) => {
  return api.post("/api/v1/auth/register", userData);
};

export const sendOtpApi = (mobileNumber) => {
  return api.post("/api/v1/auth/send-otp", { mobileNumber });
};

export const verifyOtpApi = (mobileNumber, otp) => {
  return api.post("/api/v1/auth/verify-otp", { mobileNumber, otp });
};

export const getMembersApi = () => api.get("/api/members");
export const getMemberByIdApi = (id) => api.get(`/api/members/${id}`);
export const createMemberApi = (memberData) => api.post("/api/members", memberData);
export const updateMemberApi = (id, memberData) => api.put(`/api/members/${id}`, memberData);
export const deleteMemberApi = (id) => api.delete(`/api/members/${id}`);

export const getProcurementsApi = () => api.get("/api/procurements");
export const getProcurementByIdApi = (id) => api.get(`/api/procurements/${id}`);
export const createProcurementApi = (procurementData) => api.post("/api/procurements", procurementData);
export const updateProcurementApi = (id, procurementData) => api.put(`/api/procurements/${id}`, procurementData);
export const deleteProcurementApi = (id) => api.delete(`/api/procurements/${id}`);
export const getWarehousesApi = () => api.get("/api/warehouses");
export const getWarehouseByIdApi = (id) => api.get(`/api/warehouses/${id}`);
export const createWarehouseApi = (warehouseData) => api.post("/api/warehouses", warehouseData);
export const updateWarehouseApi = (id, warehouseData) => api.put(`/api/warehouses/${id}`, warehouseData);
export const deleteWarehouseApi = (id) => api.delete(`/api/warehouses/${id}`);
export const getInventoriesApi = () => api.get("/api/inventories");
export const getSalesApi = () => api.get("/api/sales");
export const getSalesByIdApi = (id) => api.get(`/api/sales/${id}`);
export const createSalesApi = (salesData) => api.post("/api/sales", salesData);
export const updateSalesApi = (id, salesData) => api.put(`/api/sales/${id}`, salesData);
export const deleteSalesApi = (id) => api.delete(`/api/sales/${id}`);
export const getCommoditiesApi = () => api.get("/api/commodities");
export const getCommodityByIdApi = (id) => api.get(`/api/commodities/${id}`);
export const getLoansApi = () => api.get("/api/loans");
export const getLoanByIdApi = (id) => api.get(`/api/loans/${id}`);
export const createLoanApi = (loanData) => api.post("/api/loans", loanData);
export const updateLoanApi = (id, loanData) => api.put(`/api/loans/${id}`, loanData);
export const deleteLoanApi = (id) => api.delete(`/api/loans/${id}`);
export const getCollectionCentersApi = () => api.get("/api/collection-centers");
export const getCollectionCenterByIdApi = (id) => api.get(`/api/collection-centers/${id}`);
export const createCollectionCenterApi = (centerData) => api.post("/api/collection-centers", centerData);
export const updateCollectionCenterApi = (id, centerData) => api.put(`/api/collection-centers/${id}`, centerData);
export const deleteCollectionCenterApi = (id) => api.delete(`/api/collection-centers/${id}`);
export const getFarmersApi = () => api.get("/api/farmers");

export const getShareCapitalApi = () => api.get("/api/share-capital");
export const getShareCapitalByIdApi = (id) => api.get(`/api/share-capital/${id}`);
export const createShareCapitalApi = (shareData) => api.post("/api/share-capital", shareData);
export const updateShareCapitalApi = (id, shareData) => api.put(`/api/share-capital/${id}`, shareData);
export const deleteShareCapitalApi = (id) => api.delete(`/api/share-capital/${id}`);

export const getPaymentsApi = () => api.get("/api/payments");
export const getUsersApi = () => api.get("/api/users");
export const getUserByIdApi = (id) => api.get(`/api/users/${id}`);
export const updateUserApi = (id, userData) => api.put(`/api/users/${id}`, userData);

export const getBoardMeetingsApi = () => api.get("/api/board-meetings");
export const getBoardMeetingByIdApi = (id) => api.get(`/api/board-meetings/${id}`);
export const createBoardMeetingApi = (meetingData) => api.post("/api/board-meetings", meetingData);
export const updateBoardMeetingApi = (id, meetingData) => api.put(`/api/board-meetings/${id}`, meetingData);
export const deleteBoardMeetingApi = (id) => api.delete(`/api/board-meetings/${id}`);

export default api;
