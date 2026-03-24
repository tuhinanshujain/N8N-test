import { adminApi } from "../api/adminApi";

export type AdminProfileResponse = {
  needsOnboarding: boolean;
  user: {
    sub: string;
    email?: string;
    name?: string;
    roles: string[];
    realmRoles: string[];
    clientRoles: string[];
  };
  profile?: {
    agencyId: string;
    role: string;
    displayName: string;
    agency: {
      id: string;
      name: string;
      email: string;
      phone: string;
    };
  };
};

export type OnboardPayload = {
  agencyName: string;
  agencyEmail: string;
  agencyPhone: string;
  displayName: string;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  agencyName: string;
  domain: string;
};

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  scope?: string;
  profile?: {
    agencyId: string;
    role: string;
    displayName: string;
    agency: {
      id: string;
      name: string;
      domain?: string;
    };
  } | null;
};

export const fetchAdminMe = async () => {
  const data = await adminApi.query<{
    meContext: {
      agency: { id: string; name?: string | null; onboardingStatus: string; onboardingCompletedAt?: string | null };
      user: {
        keycloakSub: string;
        email?: string | null;
        firstName?: string | null;
        lastName?: string | null;
        roles: Array<{ id: string; name: string }>;
      };
      routingHints: { shouldShowOnboarding: boolean };
    };
  }>("AdminBootstrap");

  const displayName =
    [data.meContext.user.firstName, data.meContext.user.lastName].filter(Boolean).join(" ") ||
    data.meContext.user.email ||
    data.meContext.user.keycloakSub;

  return {
    needsOnboarding: data.meContext.routingHints.shouldShowOnboarding,
    user: {
      sub: data.meContext.user.keycloakSub,
      email: data.meContext.user.email ?? undefined,
      name: displayName,
      roles: data.meContext.user.roles.map((role) => role.name),
      realmRoles: [],
      clientRoles: [],
    },
    profile: {
      agencyId: data.meContext.agency.id,
      role: "AGENCY_USER",
      displayName,
      agency: {
        id: data.meContext.agency.id,
        name: data.meContext.agency.name || "",
        email: "",
        phone: "",
      },
    },
  } satisfies AdminProfileResponse;
};

export const fetchAdminBootstrap = async () => {
  const data = await adminApi.query<{
    meContext: {
      agency: { id: string; name?: string | null; onboardingStatus: string; onboardingCompletedAt?: string | null };
      user: { keycloakSub: string; email?: string | null };
      routingHints: { shouldShowOnboarding: boolean };
    };
  }>("AdminBootstrap");
  return {
    needsOnboarding: data.meContext.routingHints.shouldShowOnboarding,
    agency: data.meContext.agency,
    user: data.meContext.user,
  };
};

export const register = async (payload: RegisterPayload) => {
  const data = await adminApi.mutate<{ adminRegister: any }>("AdminRegister", payload);
  return data.adminRegister ?? data;
};

export const resendVerification = async (payload: { email: string }) => {
  const data = await adminApi.mutate<{ adminResendVerification: any }>("AdminResendVerification", payload);
  return data.adminResendVerification ?? data;
};

export const login = async (payload: { email: string; password: string; totp?: string }) => {
  const data = await adminApi.mutate<{ adminLogin: LoginResponse }>("AdminLogin", payload);
  return data.adminLogin ?? (data as any);
};

export const forgotPassword = async (payload: { email: string }) => {
  const data = await adminApi.mutate<{ adminForgotPassword: any }>("AdminForgotPassword", payload);
  return data.adminForgotPassword ?? data;
};

export const submitOnboarding = async (payload: OnboardPayload) => {
  const data = await adminApi.mutate<{ adminOnboard: AdminProfileResponse }>("AdminOnboard", payload);
  return data.adminOnboard ?? (data as any);
};

export const fetchOnboarding = async () => {
  const data = await adminApi.query<{ onboardingSummary: any }>("OnboardingSummary");
  return data.onboardingSummary ?? data;
};

export const updateOnboardingStep1 = async (payload: any) => {
  const data = await adminApi.mutate<{ updateOnboardingStep1: any }>("UpdateOnboardingStep1", {
    input: payload,
  });
  return data.updateOnboardingStep1 ?? data;
};

export const updateOnboardingStep2 = async (payload: any) => {
  const data = await adminApi.mutate<{ updateOnboardingStep2: any }>("UpdateOnboardingStep2", {
    input: payload,
  });
  return data.updateOnboardingStep2 ?? data;
};

export const updateOnboardingStep3 = async (payload: any) => {
  const data = await adminApi.mutate<{ updateOnboardingStep3: any }>("UpdateOnboardingStep3", {
    input: payload,
  });
  return data.updateOnboardingStep3 ?? data;
};

export const updateOnboardingStep4 = async (payload: any) => {
  const data = await adminApi.mutate<{ updateOnboardingStep4: any }>("UpdateOnboardingStep4", {
    input: payload,
  });
  return data.updateOnboardingStep4 ?? data;
};

export const completeOnboarding = async () => {
  const data = await adminApi.mutate<{ completeOnboarding: any }>("CompleteOnboarding");
  return data.completeOnboarding ?? data;
};
