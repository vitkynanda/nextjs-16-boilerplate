"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function VerifyEmailPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<
    "loading" | "success" | "error" | "pending"
  >("pending");
  const [message, setMessage] = useState("");

  const verifyEmail = async (token: string) => {
    setStatus("loading");

    try {
      const { data, error } = await authClient.verifyEmail({
        query: {
          token,
        },
      });

      console.log(data);

      if (error) {
        setStatus("error");
        setMessage(error.message || "Failed to verify email");
        toast.error(error.message || "Failed to verify email");
        return;
      }

      setStatus("success");
      setMessage("Your email has been verified successfully!");
      toast.success("Email verified successfully!");

      // Redirect to home after 2 seconds
      setTimeout(() => {
        router.push("/");
        router.refresh();
      }, 2000);
    } catch (error: any) {
      setStatus("error");
      setMessage(error.message || "An error occurred");
      toast.error(error.message || "An error occurred");
    }
  };

  const token = useMemo(() => searchParams.get("token"), [searchParams]);

  useEffect(() => {
    if (token) {
      verifyEmail(token);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Email Verification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === "pending" && (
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

          {status === "loading" && (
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
                <p className="text-sm text-muted-foreground">{message}</p>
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
                <p className="text-sm text-muted-foreground">{message}</p>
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
          {status === "pending" && (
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
