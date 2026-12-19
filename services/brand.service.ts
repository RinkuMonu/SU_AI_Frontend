import api from "@/lib/api";

import {
  BrandKit,
  BrandCreate,
  BrandUpdate,
  AILogoGenerateRequest,
  AILogoGenerateResponse,
} from "@/types/brand";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export const getBrandKit = async (): Promise<BrandKit | null> => {
  try {
    try {
      const meRes = await api.get<any>("/api/v1/brands/me");
      if (meRes.data?.brand !== undefined) {
        return (meRes.data.brand || null) as BrandKit | null;
      }
      if ("data" in (meRes.data || {})) {
        return (meRes.data.data || null) as BrandKit | null;
      }
      if (meRes.data) {
        return meRes.data as BrandKit;
      }
    } catch (_) {}

    const response = await api.get<any>("/api/v1/brands");
    if (response.data?.brand) return response.data.brand as BrandKit;
    return (response.data?.data || response.data) as BrandKit;
  } catch {
    return null;
  }
};

export const listBrandKits = async (): Promise<BrandKit[]> => {
  try {
    const res = await api.get<{ data?: BrandKit[]; brands?: BrandKit[] }>("/api/v1/brands/list");
    const items = res.data?.data ?? res.data?.brands ?? res.data;
    if (Array.isArray(items)) {
      return items;
    }
  } catch {
    // Fallback to single getBrandKit if /list endpoint is unavailable
  }
  const single = await getBrandKit();
  return single ? [single] : [];
};

export const createBrandKit = async (data: BrandCreate | any): Promise<BrandKit> => {
  try {
    const response = await api.post<ApiResponse<BrandKit>>("/api/v1/brands", data);
    return (response.data?.data || response.data) as BrandKit;
  } catch (err: any) {
    // Try fallback endpoint /api/v1/brands/submit-kit if needed
    const response = await api.post<ApiResponse<BrandKit>>("/api/v1/brands/submit-kit", data);
    return (response.data?.data || response.data) as BrandKit;
  }
};

export const updateBrandKit = async (data: BrandUpdate | any): Promise<BrandKit> => {
  try {
    const response = await api.put<ApiResponse<BrandKit>>("/api/v1/brands", data);
    return (response.data?.data || response.data) as BrandKit;
  } catch (err: any) {
    // If update fails because record doesn't exist yet, fallback to create
    return await createBrandKit(data);
  }
};

export const submitBrandKit = async (data: any): Promise<BrandKit> => {
  const response = await api.post<ApiResponse<BrandKit>>("/api/v1/brands/submit-kit", data);
  return (response.data?.data || response.data) as BrandKit;
};

export const uploadBrandLogo = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<any>("/api/v1/brands/upload-logo", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return (
    response.data?.data?.logo_url ||
    response.data?.logo_url ||
    response.data?.data?.url ||
    response.data?.url ||
    ""
  );
};

export const uploadBrandProductImage = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await api.post<any>("/api/v1/brands/upload-product-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return (
    response.data?.data?.image_url ||
    response.data?.image_url ||
    response.data?.data?.url ||
    response.data?.url ||
    ""
  );
};

export const generateBrandLogo = async (
  data: AILogoGenerateRequest
): Promise<AILogoGenerateResponse> => {
  const response = await api.post<ApiResponse<AILogoGenerateResponse>>(
    "/api/v1/brands/generate-logo",
    data
  );
  return response.data?.data || (response.data as any);
};

export interface AIDescriptionRequest {
  business_name: string;
  business_category?: string;
  sub_category?: string;
  business_type?: string;
  tagline?: string;
  website?: string;
}

export const generateBrandDescription = async (
  data: AIDescriptionRequest
): Promise<string> => {
  const response = await api.post<ApiResponse<{ description?: string }>>(
    "/api/v1/brands/generate-description",
    data
  );
  return response.data?.data?.description || "";
};

export interface AILogoPromptRequest {
  business_name: string;
  business_category?: string;
  sub_category?: string;
  business_type?: string;
  tagline?: string;
  business_description?: string;
  style?: string;
  tone?: string;
  preferred_colors?: string[];
}

export const generateBrandLogoPrompt = async (
  data: AILogoPromptRequest
): Promise<string> => {
  const response = await api.post<ApiResponse<{ prompt?: string }>>(
    "/api/v1/brands/generate-logo-prompt",
    data
  );
  return response.data?.data?.prompt || "";
};

