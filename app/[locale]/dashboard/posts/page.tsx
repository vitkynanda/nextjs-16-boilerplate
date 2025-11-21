"use client";

import { useQuery } from "@tanstack/react-query";
import {
  postService,
  externalPostService,
  Post,
} from "@/services/post-service";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function PostsPage() {
  // Query for Local API
  const {
    data: localPosts,
    isLoading: isLoadingLocal,
    isError: isErrorLocal,
    error: errorLocal,
  } = useQuery({
    queryKey: ["local-posts"],
    queryFn: postService.getPosts,
  });

  // Query for External API
  const {
    data: externalPosts,
    isLoading: isLoadingExternal,
    isError: isErrorExternal,
    error: errorExternal,
  } = useQuery({
    queryKey: ["external-posts"],
    queryFn: externalPostService.getPosts,
  });

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Service Layer Example
        </h1>
        <p className="text-muted-foreground">
          Demonstrating Axios service layer with TanStack Query.
        </p>
      </div>

      {/* Local API Section */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          1. Data from Local API (/api/posts)
        </h2>
        <p className="text-sm text-muted-foreground">
          Fetched via <code>postService.getPosts()</code> using default{" "}
          <code>apiClient</code>. The local API adds &quot;[LOCAL API]&quot;
          prefix to titles.
        </p>

        {isErrorLocal && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{(errorLocal as Error).message}</AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoadingLocal
            ? Array.from({ length: 3 }).map((_, i) => <PostSkeleton key={i} />)
            : localPosts?.map((post) => (
                <PostCard key={post.id} post={post} badge="Local" />
              ))}
        </div>
      </section>

      {/* External API Section */}
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">
          2. Data from External API (JSON Placeholder)
        </h2>
        <p className="text-sm text-muted-foreground">
          Fetched via <code>externalPostService.getPosts()</code> using custom{" "}
          <code>createApiClient</code>.
        </p>

        {isErrorExternal && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              {(errorExternal as Error).message}
            </AlertDescription>
          </Alert>
        )}

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {isLoadingExternal
            ? Array.from({ length: 3 }).map((_, i) => <PostSkeleton key={i} />)
            : externalPosts
                ?.slice(0, 6)
                .map((post) => (
                  <PostCard key={post.id} post={post} badge="External" />
                ))}
        </div>
      </section>
    </div>
  );
}

function PostCard({ post, badge }: { post: Post; badge: string }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <CardTitle className="text-lg line-clamp-2">{post.title}</CardTitle>
          <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
            {badge}
          </span>
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="line-clamp-3">{post.body}</CardDescription>
      </CardContent>
    </Card>
  );
}

function PostSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-3/4" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-5/6" />
      </CardContent>
    </Card>
  );
}
