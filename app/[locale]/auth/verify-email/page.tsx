"use client";

import { Suspense, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { CheckCircle2, XCircle, Mail } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = useMemo(() => searchParams.get("token"), [searchParams]);

  const {
    mutate: verifyEmail,
    status,
    error,
  } = useMutation({
    mutationFn: async (token: string) => {
      const { data, error } = await authClient.verifyEmail({
        query: {
          token,
        },
      });

      if (error) {
        throw new Error(error.message || "Failed to verify email");
      }

      return data;
    },
    onSuccess: () => {
      toast.success("Email verified successfully!");
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 2000);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  useEffect(() => {
    if (token) {
      verifyEmail(token);
    }
  }, [token, verifyEmail]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Email Verification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!token && (
            <div className="flex flex-col items-center space-y-4 py-8">
              <div className="rounded-full bg-primary/10 p-4">
                <Mail className="h-12 w-12 text-primary" />
              </div>
              <div className="space-y-2 text-center">
                <h3 className="font-semibold">Check your email</h3>
                <p className="text-sm text-muted-foreground">
                  We&apos;ve sent you a verification link. Please check your
                  email and click the link to verify your account.
                </p>
              </div>
            </div>
          )}

          {status === "pending" && token && (
            <div className="flex flex-col items-center space-y-4 py-8">
              <Spinner className="h-12 w-12" />
              <p className="text-sm text-muted-foreground">
                Verifying your email...
              </p>
            </div>
          )}

          {status === "success" && (
            <div className="flex flex-col items-center space-y-4 py-8">
              <div className="rounded-full bg-green-100 dark:bg-green-900/20 p-4">
                <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400" />
              </div>
              <div className="space-y-2 text-center">
                <h3 className="font-semibold text-green-600 dark:text-green-400">
                  Success!
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your email has been verified successfully!
                </p>
                <p className="text-xs text-muted-foreground">
                  Redirecting you to home page...
                </p>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="flex flex-col items-center space-y-4 py-8">
              <div className="rounded-full bg-red-100 dark:bg-red-900/20 p-4">
                <XCircle className="h-12 w-12 text-red-600 dark:text-red-400" />
              </div>
              <div className="space-y-2 text-center">
                <h3 className="font-semibold text-red-600 dark:text-red-400">
                  Verification Failed
                </h3>
                <p className="text-sm text-muted-foreground">
                  {error?.message || "An error occurred"}
                </p>
              </div>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-center">
          {status === "error" && (
            <Button asChild variant="outline">
              <Link href="/auth/sign-in">Back to Sign In</Link>
            </Button>
          )}
          {!token && (
            <div className="text-sm text-center text-muted-foreground">
              Didn&apos;t receive the email?{" "}
              <Link
                href="/auth/sign-up"
                className="text-primary hover:underline"
              >
                Try again
              </Link>
            </div>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
