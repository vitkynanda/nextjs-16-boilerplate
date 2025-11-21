import { apiClient, createApiClient } from "@/lib/http-client";

export interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export const postService = {
  getPosts: async (): Promise<Post[]> => {
    const response = await apiClient.get<Post[]>("/posts");
    return response.data;
  },

  getPostById: async (id: number): Promise<Post> => {
    const response = await apiClient.get<Post>(`/posts/${id}`);
    return response.data;
  },
};

const jsonPlaceholderClient = createApiClient({
  baseURL: "https://jsonplaceholder.typicode.com",
  headers: {
    "Content-Type": "application/json",
  },
});

export const externalPostService = {
  getPosts: async (): Promise<Post[]> => {
    const response = await jsonPlaceholderClient.get<Post[]>("/posts");
    return response.data;
  },
};
