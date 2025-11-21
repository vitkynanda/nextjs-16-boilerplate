import axios, {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
} from "axios";

// Default config for the main API client
const defaultAxiosConfig: AxiosRequestConfig = {
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
};

export class HttpClient {
  private instance: AxiosInstance;

  constructor(config: AxiosRequestConfig = defaultAxiosConfig) {
    this.instance = axios.create(config);

    this.initializeRequestInterceptor();
    this.initializeResponseInterceptor();
  }

  private initializeRequestInterceptor() {
    this.instance.interceptors.request.use(
      (config) => {
        // You can add auth tokens here
        // const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
        // if (token) {
        //   config.headers.Authorization = `Bearer ${token}`;
        // }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
  }

  private initializeResponseInterceptor() {
    this.instance.interceptors.response.use(
      (response) => {
        return response;
      },
      (error: AxiosError) => {
        // Handle global errors here (e.g., 401 Unauthorized, 403 Forbidden)
        if (error.response?.status === 401) {
          // Handle unauthorized access, e.g., redirect to login
          console.error("Unauthorized access");
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic GET method
  public async get<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return this.instance.get<T>(url, config);
  }

  // Generic POST method
  public async post<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return this.instance.post<T>(url, data, config);
  }

  // Generic PUT method
  public async put<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return this.instance.put<T>(url, data, config);
  }

  // Generic PATCH method
  public async patch<T>(
    url: string,
    data?: any,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return this.instance.patch<T>(url, data, config);
  }

  // Generic DELETE method
  public async delete<T>(
    url: string,
    config?: AxiosRequestConfig
  ): Promise<AxiosResponse<T>> {
    return this.instance.delete<T>(url, config);
  }
}

// Export a default instance for the internal API
export const apiClient = new HttpClient();

// Export a factory function to create instances for external APIs
export const createApiClient = (config: AxiosRequestConfig) =>
  new HttpClient(config);
