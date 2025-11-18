"use client";

import { SessionProvider as NextSessionProvider } from "next-auth/react";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  session?: any;
}

function SessionProvider({ children, session }: Props) {
  return (
    <NextSessionProvider session={session}>{children}</NextSessionProvider>
  );
}

export default SessionProvider;
