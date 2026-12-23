import { createAuthClient } from "better-auth/react";
import { emailOTPClient, twoFactorClient } from "better-auth/client/plugins";
import { passkeyClient } from "@better-auth/passkey/client";
import { clearAccessToken } from "@/lib/api/token";

// A token of the previous account must not survive a sign-in or sign-out.
const ACCOUNT_CHANGE = /\/(sign-in|sign-up|sign-out|delete-user|two-factor\/verify|email-otp\/verify-email|passkey\/verify-authentication)/;

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_AUTH_SERVER_URL!,
  plugins: [
    twoFactorClient(),
    passkeyClient(),
    emailOTPClient(),
    {
      id: "clear-access-token",
      fetchPlugins: [
        {
          id: "clear-access-token",
          name: "clear-access-token",
          hooks: {
            onSuccess(context) {
              if (ACCOUNT_CHANGE.test(String(context.request.url))) clearAccessToken();
            },
          },
        },
      ],
    },
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;
