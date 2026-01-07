import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from "axios";

// Base URL of backend API
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  code?: number;
}

export interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    totalDocuments: number;
    totalPage: number;
    currentPage: number;
    limit: number;
  };
}

export interface PaginatedResponse2<T> {
  list: T[];
    totalDocuments: number;
    totalPage: number;
    currentPage: number;
    limit: number;
}

// Types
export type UserRole = "ADMIN" | "MANAGER" | "EMPLOYEE";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isBlocked?: boolean;
  isDeleted?: boolean;
  managerId?: string;
  manager?: User;
  createdAt?: string;
  updatedAt?: string;
  addedDate?: string;
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  managerId?: string;
}

export type RequestType = "LEAVE" | "EXPENSE" | "ACCESS";
export type RequestStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "PENDING_APPROVAL"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export interface Request {
  _id: string;

  requestType: RequestType; // EXPENSE | LEAVE | ACCESS
  requestStatus: RequestStatus; // DRAFT | SUBMITTED | APPROVED | etc

  reason: string; // description
  amount?: number | null;

  createdBy: User | string;
  currentApprover?: User | string | null;

  isActive: boolean;

  addedDate: string; // created date
  modifiedDate: string; // updated date
}

export interface CreateRequestData {
  requestType: RequestType;
  reason: string;
  amount?: number;
}

export interface RequestWithHistory extends Request {
  history: ApprovalAction[];
}

export interface ApprovalFlow {
  _id: string;
  requestType: RequestType;
  minAmount?: number | null;
  maxAmount?: number | null;
  approvers: ApproverStep[];
  isActive: boolean;
  createdBy: string;
  addedDate: string;
  modifiedDate: string;
}

interface CreateFlowApiResponse {
  code: number;
  message: string;
  data: {
    flow: ApprovalFlow;
  };
}

export interface ApprovalCondition {
  field: string;
  operator: "gt" | "lt" | "eq" | "gte" | "lte";
  value: number | string;
}

export interface ApproverStep {
  role: "MANAGER" | "FINANCE" | "ADMIN";
  order: number;
}

export interface CreateApprovalFlowData {
  requestType: RequestType;
  minAmount?: number | null;
  maxAmount?: number | null;
  approvers: ApproverStep[];
}

export interface ApprovalAction {
  _id: string;
  requestId: string;
  action: "APPROVED" | "REJECTED";
  performedBy: User;
  comments?: string;
  previousStatus: RequestStatus;
  newStatus: RequestStatus;
  createdAt: string;
}

export interface AuditLog {
  addedDate: any;
  _id: string;
  action: string;
  performedBy: User | string;
  entityType: string;
  entityId: string;
  previousState?: Record<string, unknown>;
  newState?: Record<string, unknown>;
  timestamp: string;
}

export interface AuditLogsResponse {
  totalDocuments: number;
  totalPage: number;
  currentPage: number;
  limit: number;
  data: AuditLog[];
}

// Axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // send cookies automatically
});

// Token refresh handling
let isRefreshing = false;
let refreshSubscribers: ((token?: string) => void)[] = [];

const subscribeTokenRefresh = (callback: (token?: string) => void) => {
  refreshSubscribers.push(callback);
};

const onRefreshed = (token?: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const handleLogout = () => {
  // window.location.href = "/login";
  // navigate("/login");
};

// Response interceptor for token refresh
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh(() => resolve(axiosInstance(originalRequest)));
        });
      }

      isRefreshing = true;
      try {
        await axiosInstance.post("/auth/refresh-token"); // backend sends new cookie
        isRefreshing = false;
        onRefreshed();
        return axiosInstance(originalRequest);
      } catch (err) {
        isRefreshing = false;
        refreshSubscribers = [];
        handleLogout();
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);

class ApiService {
  private axios: AxiosInstance;

  constructor() {
    this.axios = axiosInstance;
  }

  private async request<T>(
    config: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    try {
      const res = await this.axios.request<T>(config);
      return res.data as ApiResponse<T>;
    } catch (error: any) {
      console.error("API Error:", error);
      return {
        success: false,
        error: error?.response?.data?.error || error.message || "Network error",
      };
    }
  }

  // Auth
  async login(email: string, password: string) {
    return this.request<User>({
      url: "/auth/login",
      method: "POST",
      data: { email, password },
    });
  }

  async logout() {
    await this.request({ url: "/auth/logout", method: "GET" });
    handleLogout();
  }

  async getProfile() {
    return this.request<User>({ url: "/auth/profile", method: "GET" });
  }

  // Admin
  // async getUsers() {
  //   return this.request<PaginatedResponse<User>>({
  //     url: "/admin/user-list",
  //     method: "GET",
  //   });
  // }
  async getUsers(params?: {
    search?: string;
    currentPage?: number;
    limit?: number;
  }) {
    return this.request<PaginatedResponse<User>>({
      url: "/admin/user-list",
      method: "GET",
      params,
    });
  }

  async createUser(userData: CreateUserData) {
    return this.request<User>({
      url: "/admin/add-user",
      method: "POST",
      data: userData,
    });
  }

  async updateUser(userId: string, userData: Partial<CreateUserData>) {
    return this.request<User>({
      url: `/admin/update-user/${userId}`,
      method: "PUT",
      data: userData,
    });
  }

  async blockUnblockUser(userId: string) {
    return this.request({
      url: `/admin/block-user/${userId}`,
      method: "PATCH",
    });
  }

  async deleteUser(userId: string) {
    return this.request({
      url: `/admin/delete-user/${userId}`,
      method: "DELETE",
    });
  }

  async getApprovalFlows() {
    return this.request<{
      code: number;
      message: string;
      data: ApprovalFlow[];
    }>({
      url: "/admin/approval-flow-list",
      method: "GET",
    });
  }

  async createApprovalFlow(flowData: CreateApprovalFlowData) {
    const res = await this.request<CreateFlowApiResponse>({
      url: "/admin/create-approval-flow",
      method: "POST",
      data: flowData,
    });
    // console.log("res222", res);
    return res; // <-- returns { flow }
  }

  async updateApprovalFlow(
    flowId: string,
    flowData: Partial<CreateApprovalFlowData>
  ) {
    return this.request<ApprovalFlow>({
      url: `/admin/update-approval-flow/${flowId}`,
      method: "PATCH",
      data: flowData,
    });
  }

  async getAuditLogs(page = 1, limit = 20) {
    return this.request<AuditLogsResponse>({
      url: `/admin/audit-logs-list?currentPage=${page}&limit=${limit}`,
      method: "GET",
    });
  }

  // Manager API: get employee list
  async getEmployeeList(params?: {
    search?: string;
    currentPage?: number;
    limit?: number;
  }) {
    return this.request<PaginatedResponse2<User>>({
      url: "/manager/employee-list",
      method: "GET",
      params,
    });
  }

  async getTeamRequests(params?: {
    search?: string;
    currentPage?: number;
    limit?: number;
  }) {
    return this.request<PaginatedResponse2<Request>>({
      url: "/manager/request-list",
      method: "GET",
      params,
    });
  }

  async approveRequest(requestId: string, comments?: string) {
    return this.request({
      url: `/manager/approve-request/${requestId}`,
      method: "POST",
      data: { comments },
    });
  }

  async rejectRequest(requestId: string, reason: string) {
    return this.request({
      url: `/manager/reject-request/${requestId}`,
      method: "POST",
      data: { reason },
    });
  }

  // Employee
  async createRequest(data: CreateRequestData) {
    return this.request<Request>({
      url: "/employee/create-request",
      method: "POST",
      data,
    });
  }

  async updateRequest(
    requestId: string,
    requestData: Partial<CreateRequestData>
  ) {
    return this.request<Request>({
      url: `/employee/update-request/${requestId}`,
      method: "PUT",
      data: requestData,
    });
  }

  async submitRequest(requestId: string) {
    return this.request({
      url: `/employee/submit-request/${requestId}`,
      method: "POST",
    });
  }

  async deleteRequest(requestId: string) {
    return this.request({
      url: `/employee/delete-request/${requestId}`,
      method: "DELETE",
    });
  }

  async getMyRequests(params?: {
    currentPage?: number;
    limit?: number;
    search?: string;
    requestType?: string;
    requestStatus?: string;
  }) {
    return this.request<PaginatedResponse<Request>>({
      url: "/employee/request-list",
      method: "GET",
      params,
    });
  }

  async getRequestDetails(requestId: string) {
    return this.request<RequestWithHistory>({
      url: `/employee/request-details/${requestId}`,
      method: "GET",
    });
  }
}

export const api = new ApiService();
