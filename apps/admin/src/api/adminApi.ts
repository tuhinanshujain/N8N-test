import apiClient from "../lib/api-client";
import { clearTokens, refreshAccessToken } from "../lib/auth";

type ApiMode = "graphql_first" | "rest_only" | "graphql_only";

type GraphqlErrorItem = {
  message: string;
  extensions?: {
    code?: string;
    exception?: {
      response?: {
        error?: {
          code?: string;
          message?: string;
        };
      };
    };
  };
};

type GraphqlResponse<T> = {
  data?: T;
  errors?: GraphqlErrorItem[];
};

type ApiMeta = { via: "graphql" | "rest" };

const getEnv = (key: string) => (import.meta as any).env?.[key];

const apiMode = (getEnv("VITE_ADMIN_API_MODE") || getEnv("ADMIN_API_MODE") || "graphql_first") as ApiMode;

const apiBaseUrl = "http://localhost:9009";

const joinUrl = (base: string, path: string) => {
  const cleanedBase = base.replace(/\/+$/, "");
  const cleanedPath = path.startsWith("/") ? path : `/${path}`;
  return `${cleanedBase}${cleanedPath}`;
};

const defaultGraphqlUrl = "http://localhost:9009/graphql";
const graphqlUrl = getEnv("VITE_ADMIN_GRAPHQL_URL") || getEnv("ADMIN_GRAPHQL_URL") || defaultGraphqlUrl;
const restBase = "/v1/api";

const resolveRestUrl = (url: string) => {
  if (url.startsWith("http")) return url;
  if (url.startsWith(restBase)) return url;
  const slash = url.startsWith("/") ? "" : "/";
  const baseUrl = apiBaseUrl || "http://localhost:3000";
  return `${baseUrl}${restBase}${slash}${url}`;
};

const resolveGraphqlUrl = () => {
  if (graphqlUrl.startsWith("http")) return graphqlUrl;

  // When apiClient is configured with a path baseURL (e.g. VITE_API_BASE_URL="/api"),
  // axios will prefix it to any request URL that is not an absolute URL (http/https).
  // If graphqlUrl also includes the same "/api" prefix (e.g. "/api/graphql"), the final
  // request becomes "/api/api/graphql" (404). Strip the duplicated base prefix.
  if (apiBaseUrl && apiBaseUrl.startsWith("/") && graphqlUrl.startsWith(`${apiBaseUrl}/`)) {
    const stripped = graphqlUrl.slice(apiBaseUrl.length);
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
  }

  return graphqlUrl.startsWith("/") ? graphqlUrl : `/${graphqlUrl}`;
};

const isFallbackGraphqlError = (error: any) => {
  const message = error?.message || "";
  return (
    message.includes("Cannot query field") ||
    message.includes("Unknown argument") ||
    message.includes("Unknown type") ||
    message.includes("Unknown operation") ||
    message.includes("Not implemented")
  );
};

const isFallbackResponse = (errors?: Array<{ message: string }>) => {
  if (!errors?.length) return false;
  return errors.some((err) => isFallbackGraphqlError(err));
};

const toErrorCode = (err: GraphqlErrorItem) =>
  String(err?.extensions?.exception?.response?.error?.code || err?.extensions?.code || "").toUpperCase();

const normalizeAuthToken = (token: string | undefined | null) => {
  if (!token) return null;
  const cleaned = String(token).trim().replace(/^"+|"+$/g, "");
  if (!cleaned || cleaned.toLowerCase() === "null" || cleaned.toLowerCase() === "undefined") {
    return null;
  }
  const withoutBearer = cleaned.replace(/^Bearer\s+/i, "");
  return withoutBearer.trim();
};

const isAuthGraphqlError = (errors?: GraphqlErrorItem[]) => {
  if (!errors?.length) return false;
  return errors.some((err) => {
    const message = String(err?.message || "").toLowerCase();
    const code = toErrorCode(err);
    return (
      message.includes("missing authorization header") ||
      message.includes("user context not found") ||
      message.includes("session expired") ||
      message.includes("unauthorized") ||
      code === "UNAUTHENTICATED" ||
      code === "UNAUTHORIZED"
    );
  });
};

const isTokenExpiredGraphqlError = (errors?: GraphqlErrorItem[]) => {
  if (!errors?.length) return false;
  return errors.some((err) => {
    const message = String(err?.message || "").toLowerCase();
    const code = toErrorCode(err);
    return message.includes("token expired") || message.includes("jwt expired") || code === "TOKEN_EXPIRED";
  });
};

const isExpectedAuthFlowError = (errors?: GraphqlErrorItem[]) => {
  if (!errors?.length) return false;
  return errors.some((err) => {
    const code = String(err?.extensions?.exception?.response?.error?.code || err?.extensions?.code || "").toUpperCase();
    const message = String(err?.message || "").toLowerCase();
    return (
      code === "INVALID_CREDENTIALS" ||
      code === "OTP_REQUIRED" ||
      code === "INVALID_OTP" ||
      code === "EMAIL_NOT_VERIFIED" ||
      message.includes("invalid credentials") ||
      message.includes("otp required") ||
      message.includes("invalid otp") ||
      message.includes("email not verified")
    );
  });
};

const toGraphqlClientError = (errors?: GraphqlErrorItem[]) => {
  const first = errors?.[0];
  const message =
    first?.extensions?.exception?.response?.error?.message ||
    first?.message ||
    "GraphQL request failed";
  const code =
    first?.extensions?.exception?.response?.error?.code ||
    first?.extensions?.code ||
    "GRAPHQL_ERROR";
  const error: any = new Error(message);
  error.response = {
    data: {
      error: {
        code,
        message,
      },
    },
  };
  error.graphQLErrors = errors || [];
  return error;
};

const redirectToLogin = () => {
  if (typeof window === "undefined") {
    return;
  }
  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
};

export const OPERATIONS: Record<string, string> = {
  AdminLogin: `
    mutation AdminLogin($email: String!, $password: String!, $totp: String) {
      adminLogin(email: $email, password: $password, totp: $totp)
    }
  `,
  AdminRegister: `
    mutation AdminRegister($fullName: String!, $email: String!, $password: String!, $agencyName: String!, $domain: String!) {
      adminRegister(fullName: $fullName, email: $email, password: $password, agencyName: $agencyName, domain: $domain)
    }
  `,
  AdminResendVerification: `
    mutation AdminResendVerification($email: String!) {
      adminResendVerification(email: $email)
    }
  `,
  AdminForgotPassword: `
    mutation AdminForgotPassword($email: String!) {
      adminForgotPassword(email: $email)
    }
  `,
  AdminOnboard: `
    mutation AdminOnboard($agencyName: String!, $agencyEmail: String!, $agencyPhone: String!, $displayName: String!) {
      adminOnboard(agencyName: $agencyName, agencyEmail: $agencyEmail, agencyPhone: $agencyPhone, displayName: $displayName)
    }
  `,
  AdminResetPasswordRedirect: `
    mutation AdminResetPasswordRedirect {
      adminResetPasswordRedirect
    }
  `,
  AdminBootstrap: `
    query AdminBootstrap {
      meContext {
        agency {
          id
          name
          onboardingStatus
          onboardingCompletedAt
        }
        user {
          keycloakSub
          email
          firstName
          lastName
          roles { id name }
        }
        routingHints {
          shouldShowOnboarding
        }
      }
    }
  `,
  SecurityAuth: `
    query SecurityAuth {
      securityAuth
    }
  `,
  UpdateSecurityAuth: `
    mutation UpdateSecurityAuth($input: JSON!) {
      updateSecurityAuth(input: $input)
    }
  `,
  SecurityRequireTwoFactor: `
    mutation SecurityRequireTwoFactor {
      securityRequireTwoFactor
    }
  `,
  SecurityDisableTwoFactor: `
    mutation SecurityDisableTwoFactor {
      securityDisableTwoFactor
    }
  `,
  SecuritySessions: `
    query SecuritySessions($userId: String) {
      securitySessions(userId: $userId)
    }
  `,
  SecurityLogoutSessions: `
    mutation SecurityLogoutSessions($input: JSON!) {
      securityLogoutSessions(input: $input)
    }
  `,
  SecurityAccessControl: `
    query SecurityAccessControl {
      securityAccessControl
    }
  `,
  UpdateSecurityAccessControl: `
    mutation UpdateSecurityAccessControl($input: JSON!) {
      updateSecurityAccessControl(input: $input)
    }
  `,
  SecurityAudit: `
    query SecurityAudit($type: String, $startDate: String, $endDate: String) {
      securityAudit(type: $type, startDate: $startDate, endDate: $endDate)
    }
  `,
  PasswordPolicy: `
    query PasswordPolicy {
      passwordPolicy
    }
  `,
  UpdatePasswordPolicy: `
    mutation UpdatePasswordPolicy($input: JSON!) {
      updatePasswordPolicy(input: $input)
    }
  `,
  LoginSecurity: `
    query LoginSecurity {
      loginSecurity
    }
  `,
  SessionPolicy: `
    query SessionPolicy {
      sessionPolicy
    }
  `,
  UpdateSessionPolicy: `
    mutation UpdateSessionPolicy($input: JSON!) {
      updateSessionPolicy(input: $input)
    }
  `,
  UpdateLoginNotifications: `
    mutation UpdateLoginNotifications($input: JSON!) {
      updateLoginNotifications(input: $input)
    }
  `,
  ChangePasswordLink: `
    mutation ChangePasswordLink {
      changePasswordLink
    }
  `,
  ForceChangePassword: `
    mutation ForceChangePassword {
      forceChangePassword
    }
  `,
  SettingsPermissionMatrix: `
    query SettingsPermissionMatrix($module: String) {
      settingsPermissionMatrix(module: $module) {
        module
        actions
        sections {
          sectionKey
          label
          allowedActions
          permissionKeys
        }
      }
    }
  `,
  GeneralSettings: `
    query GeneralSettings {
      generalSettings {
        defaultDashboardView
        itemsPerPage
        autoSaveForms
        showTooltips
        analyticsTracking
        errorReporting
        rememberLogin
        enableAnimations
        preloadData
      }
    }
  `,
  OrganizationProfile: `
    query OrganizationProfile {
      organizationProfile {
        agencyId
        agencyName
        legalBusinessName
        tradeName
        organizationType
        yearOfEstablishment
        description
        primaryContactName
        primaryContactRole
        primaryContactEmail
        primaryContactPhone
      }
    }
  `,
  BusinessInformation: `
    query BusinessInformation {
      businessInformation {
        agencyId
        officialEmail
        supportEmail
        phoneNumber
        whatsappNumber
        websiteUrl
        businessModels
        servicesOffered
        revenueRange
        teamSize
        operatingCountries
      }
    }
  `,
  LocaleSettings: `
    query LocaleSettings {
      localeSettings {
        agencyId
        registeredAddress
        operatingAddress
        city
        state
        country
        postalCode
        timezone
        currency
        language
        dateFormat
        timeFormat
        weekStartsOn
        numberFormat
        decimalSeparator
        thousandSeparator
      }
    }
  `,
  BrandingSettings: `
    query BrandingSettings {
      brandingSettings {
        agencyId
        brandDisplayName
        primaryDomain
        primaryLogoObjectKey
        invoiceLogoObjectKey
        emailFooterLogoObjectKey
        organizationSummary
      }
    }
  `,
  BankingSettings: `
    query BankingSettings {
      bankingSettings {
        agencyId
        accountHolderName
        bankName
        accountNumberMasked
        swiftCode
        ifsc
        bankCountry
        cancelledChequeObjectKey
        settlementCurrency
        payoutSchedule
        settlementContactEmail
      }
    }
  `,
  ComplianceDocuments: `
    query ComplianceDocuments {
      complianceDocuments {
        id
        category
        type
        documentNumber
        issuingAuthority
        issueDate
        expiryDate
        objectKey
        status
        rejectionReason
      }
    }
  `,
  Branches: `
    query Branches {
      branches {
        id
        name
        code
        responsiblePerson
        email
        phone
        location
        isActive
      }
    }
  `,
  MyBranches: `
    query MyBranches {
      myBranches {
        id
        name
        code
        responsiblePerson
        email
        phone
        location
        isActive
      }
    }
  `,
  ActiveBranch: `
    query ActiveBranch {
      activeBranch {
        id
        name
        code
        responsiblePerson
        email
        phone
        location
        isActive
      }
    }
  `,
  UpdateGeneralSettings: `
    mutation UpdateGeneralSettings($input: GeneralSettingsInput!) {
      updateGeneralSettings(input: $input) {
        defaultDashboardView
        itemsPerPage
        autoSaveForms
        showTooltips
        analyticsTracking
        errorReporting
        rememberLogin
        enableAnimations
        preloadData
      }
    }
  `,
  UpdateOrganizationProfile: `
    mutation UpdateOrganizationProfile($input: JSON!) {
      updateOrganizationProfile(input: $input) {
        agencyId
        agencyName
        legalBusinessName
        tradeName
        organizationType
        yearOfEstablishment
        description
        primaryContactName
        primaryContactRole
        primaryContactEmail
        primaryContactPhone
      }
    }
  `,
  UpdateBusinessInformation: `
    mutation UpdateBusinessInformation($input: JSON!) {
      updateBusinessInformation(input: $input) {
        agencyId
        officialEmail
        supportEmail
        phoneNumber
        whatsappNumber
        websiteUrl
        businessModels
        servicesOffered
        revenueRange
        teamSize
        operatingCountries
      }
    }
  `,
  UpdateLocaleSettings: `
    mutation UpdateLocaleSettings($input: JSON!) {
      updateLocaleSettings(input: $input) {
        agencyId
        registeredAddress
        operatingAddress
        city
        state
        country
        postalCode
        timezone
        currency
        language
        dateFormat
        timeFormat
        weekStartsOn
        numberFormat
        decimalSeparator
        thousandSeparator
      }
    }
  `,
  UpdateBrandingSettings: `
    mutation UpdateBrandingSettings($input: JSON!) {
      updateBrandingSettings(input: $input) {
        agencyId
        brandDisplayName
        primaryDomain
        primaryLogoObjectKey
        invoiceLogoObjectKey
        emailFooterLogoObjectKey
        organizationSummary
      }
    }
  `,
  UpdateBankingSettings: `
    mutation UpdateBankingSettings($input: JSON!) {
      updateBankingSettings(input: $input) {
        agencyId
        accountHolderName
        bankName
        accountNumberMasked
        swiftCode
        ifsc
        bankCountry
        cancelledChequeObjectKey
        settlementCurrency
        payoutSchedule
        settlementContactEmail
      }
    }
  `,
  UpsertComplianceDocument: `
    mutation UpsertComplianceDocument($input: JSON!) {
      upsertComplianceDocument(input: $input) {
        id
        category
        type
        documentNumber
        issuingAuthority
        issueDate
        expiryDate
        objectKey
        status
        rejectionReason
      }
    }
  `,
  AddOptionalComplianceDocument: `
    mutation AddOptionalComplianceDocument($input: JSON!) {
      addOptionalComplianceDocument(input: $input) {
        id
        category
        type
        documentNumber
        issuingAuthority
        issueDate
        expiryDate
        objectKey
        status
        rejectionReason
      }
    }
  `,
  DeleteOptionalComplianceDocument: `
    mutation DeleteOptionalComplianceDocument($id: String!) {
      deleteOptionalComplianceDocument(id: $id)
    }
  `,
  CreateBranch: `
    mutation CreateBranch($input: JSON!) {
      createBranch(input: $input) {
        id
        name
        code
        responsiblePerson
        email
        phone
        location
        isActive
      }
    }
  `,
  UpdateBranch: `
    mutation UpdateBranch($id: String!, $input: JSON!) {
      updateBranch(id: $id, input: $input) {
        id
        name
        code
        responsiblePerson
        email
        phone
        location
        isActive
      }
    }
  `,
  DisableBranch: `
    mutation DisableBranch($id: String!) {
      disableBranch(id: $id) {
        id
        isActive
      }
    }
  `,
  SetActiveBranch: `
    mutation SetActiveBranch($branchId: String!) {
      setActiveBranch(branchId: $branchId) {
        id
        name
        code
        responsiblePerson
        email
        phone
        location
        isActive
      }
    }
  `,
  UpdateBranchLastActivity: `
    mutation UpdateBranchLastActivity($input: UpdateBranchLastActivityInput!) {
      updateBranchLastActivity(input: $input)
    }
  `,
  OrganisationPresignUpload: `
    mutation OrganisationPresignUpload($input: JSON!) {
      organisationPresignUpload(input: $input) {
        objectKey
        url
        expiresIn
        headers
      }
    }
  `,
  OrganisationPresignView: `
    mutation OrganisationPresignView($objectKey: String!) {
      organisationPresignView(objectKey: $objectKey) {
        url
        expiresIn
      }
    }
  `,
  ResetGeneralSettings: `
    mutation ResetGeneralSettings {
      resetGeneralSettings {
        defaultDashboardView
        itemsPerPage
        autoSaveForms
        showTooltips
        analyticsTracking
        errorReporting
        rememberLogin
        enableAnimations
        preloadData
      }
    }
  `,
  Permissions: `
    query Permissions($module: String!) {
      permissions(module: $module) {
        module
        permissions {
          key
          name
          module
          section
          action
          description
        }
      }
    }
  `,
  Roles: `
    query Roles {
      roles {
        id
        agencyId
        name
        description
        isSystem
        permissionKeys
        createdAt
        updatedAt
      }
    }
  `,
  GetRoleForEdit: `
    query GetRoleForEdit($id: ID!) {
      role(id: $id) {
        id
        name
        description
        isSystem
        permissionKeys
      }
    }
  `,
  CreateRole: `
    mutation CreateRole($input: CreateRoleInput!) {
      createRole(input: $input) {
        id
        agencyId
        name
        description
        isSystem
        permissionKeys
        createdAt
        updatedAt
      }
    }
  `,
  SetRolePermissions: `
    mutation SetRolePermissions($roleId: ID!, $permissionKeys: [String!]!) {
      setRolePermissions(roleId: $roleId, permissionKeys: $permissionKeys) {
        id
        name
        permissionKeys
        updatedAt
      }
    }
  `,
  UpdateRole: `
    mutation UpdateRole($roleId: ID!, $input: UpdateRoleInput!) {
      updateRole(roleId: $roleId, input: $input) {
        id
        name
        description
        updatedAt
      }
    }
  `,
  DeleteRole: `
    mutation DeleteRole($roleId: ID!) {
      deleteRole(roleId: $roleId)
    }
  `,
  RbacUsers: `
    query RbacUsers($search: String, $status: String) {
      rbacUsers(search: $search, status: $status) {
        userId
        email
        firstName
        lastName
        phone
        addressLine1
        addressLine2
        gender
        status
        roles { id name }
        branchId
        branchName
        branchIds
        branchNames
        updatedAt
      }
    }
  `,
  CreateRbacUser: `
    mutation CreateRbacUser($input: CreateRbacUserInput!) {
      createRbacUser(input: $input) {
        userId
        email
        firstName
        lastName
        phone
        addressLine1
        addressLine2
        gender
        status
        roles { id name }
        branchId
        branchName
        branchIds
        branchNames
        updatedAt
      }
    }
  `,
  UpdateRbacUser: `
    mutation UpdateRbacUser($userId: String!, $input: UpdateRbacUserInput!) {
      updateRbacUser(userId: $userId, input: $input) {
        userId
        email
        firstName
        lastName
        phone
        addressLine1
        addressLine2
        gender
        status
        roles { id name }
        branchId
        branchName
        branchIds
        branchNames
        updatedAt
      }
    }
  `,
  AssignUserRoles: `
    mutation AssignUserRoles($userId: String!, $roleIds: [String!]!) {
      assignUserRoles(userId: $userId, roleIds: $roleIds)
    }
  `,
  OnboardingSummary: `
    query OnboardingSummary {
      onboardingSummary
    }
  `,
  UpdateOnboardingStep1: `
    mutation UpdateOnboardingStep1($input: JSON!) {
      updateOnboardingStep1(input: $input)
    }
  `,
  UpdateOnboardingStep2: `
    mutation UpdateOnboardingStep2($input: JSON!) {
      updateOnboardingStep2(input: $input)
    }
  `,
  UpdateOnboardingStep3: `
    mutation UpdateOnboardingStep3($input: JSON!) {
      updateOnboardingStep3(input: $input)
    }
  `,
  UpdateOnboardingStep4: `
    mutation UpdateOnboardingStep4($input: JSON!) {
      updateOnboardingStep4(input: $input)
    }
  `,
  CompleteOnboarding: `
    mutation CompleteOnboarding {
      completeOnboarding
    }
  `,
  Clients: `
    query Clients($params: JSON) {
      clients(params: $params)
    }
  `,
  Client: `
    query Client($id: String!) {
      client(id: $id)
    }
  `,
  Enquiries: `
    query Enquiries($params: JSON) {
      enquiries(params: $params)
    }
  `,
  Enquiry: `
    query Enquiry($id: String!) {
      enquiry(id: $id)
    }
  `,
  EnquiryStats: `
    query EnquiryStats {
      enquiryStats
    }
  `,
  EnquiryUsers: `
    query EnquiryUsers {
      enquiryUsers
    }
  `,
  CreateEnquiry: `
    mutation CreateEnquiry($input: JSON!) {
      createEnquiry(input: $input)
    }
  `,
  UpdateEnquiryStatus: `
    mutation UpdateEnquiryStatus($id: String!, $status: String!, $note: String) {
      updateEnquiryStatus(id: $id, status: $status, note: $note)
    }
  `,
};

export const adminApi = {
  async query<T>(
    operationName: string,
    variables?: Record<string, unknown>,
    fallbackRest?: () => Promise<T>,
    retryCount = 0,
    retryAccessToken?: string
  ) {
    const shouldHandleSessionExpiry = operationName !== "AdminLogin";
    const nonForceLogoutOperations = new Set([
      "Enquiries",
      "Enquiry",
      "EnquiryStats",
      "EnquiryUsers",
      "CreateEnquiry",
      "UpdateEnquiryStatus",
      "UpdateBranchLastActivity",
    ]);
    const shouldForceLogoutOnAuthError =
      shouldHandleSessionExpiry &&
      !nonForceLogoutOperations.has(operationName);
    if (apiMode === "rest_only") {
      if (!fallbackRest) {
        throw new Error(`REST fallback missing for ${operationName}`);
      }
      console.info(`[API] REST: ${operationName}`);
      return fallbackRest();
    }

    const query = OPERATIONS[operationName];
    if (!query) {
      if (apiMode === "graphql_only") {
        throw new Error(`Missing GraphQL operation: ${operationName}`);
      }
      if (!fallbackRest) {
        throw new Error(`REST fallback missing for ${operationName}`);
      }
      console.info(`[API] REST: ${operationName}`);
      return fallbackRest();
    }

    const url = resolveGraphqlUrl();
    try {
      const retryToken = normalizeAuthToken(retryAccessToken);
      const res = await apiClient.post<GraphqlResponse<T>>(
        url,
        { operationName, query, variables },
        retryToken
          ? {
              headers: {
                Authorization: `Bearer ${retryToken}`,
              },
            }
          : undefined
      );
      if (isFallbackResponse(res.data.errors)) {
        if (apiMode === "graphql_only" || !fallbackRest) {
          throw toGraphqlClientError(res.data.errors);
        }
        console.info(`[API] REST: ${operationName}`);
        return fallbackRest();
      }
      if (res.data.errors?.length) {
        const logFn =
          operationName === "AdminLogin" && isExpectedAuthFlowError(res.data.errors) ? console.info : console.error;
        logFn(
          `[API] GraphQL errors (${operationName}):`,
          res.data.errors.map((err) => err.message)
        );
        if (shouldHandleSessionExpiry && isAuthGraphqlError(res.data.errors) && retryCount === 0) {
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            return this.query<T>(operationName, variables, fallbackRest, 1, refreshed);
          }
          if (!shouldForceLogoutOnAuthError) {
            if (fallbackRest) {
              console.info(`[API] REST (auth fallback): ${operationName}`);
              return fallbackRest();
            }
            throw toGraphqlClientError(res.data.errors);
          }
          clearTokens();
          redirectToLogin();
          throw new Error("Session expired");
        }
        if (shouldHandleSessionExpiry && isTokenExpiredGraphqlError(res.data.errors) && retryCount === 0) {
          const refreshed = await refreshAccessToken();
          if (refreshed) {
            return this.query<T>(operationName, variables, fallbackRest, 1, refreshed);
          }
          if (!shouldForceLogoutOnAuthError) {
            if (fallbackRest) {
              console.info(`[API] REST (auth fallback): ${operationName}`);
              return fallbackRest();
            }
            throw toGraphqlClientError(res.data.errors);
          }
          clearTokens();
          redirectToLogin();
          throw new Error("Session expired");
        }
        if (shouldHandleSessionExpiry && isAuthGraphqlError(res.data.errors)) {
          if (!shouldForceLogoutOnAuthError) {
            if (fallbackRest) {
              console.info(`[API] REST (auth fallback): ${operationName}`);
              return fallbackRest();
            }
            throw toGraphqlClientError(res.data.errors);
          }
          clearTokens();
          redirectToLogin();
          throw new Error("Session expired");
        }
      }
      if (!res.data?.data) {
        throw toGraphqlClientError(res.data.errors);
      }
      console.info(`[API] GraphQL: ${operationName}`);
      return res.data.data as T;
    } catch (error: any) {
      const lowerMessage = String(error?.message || "").toLowerCase();
      if (
        shouldHandleSessionExpiry &&
        (lowerMessage.includes("missing authorization header") ||
          lowerMessage.includes("user context not found") ||
          lowerMessage.includes("unauthorized")) &&
        retryCount === 0
      ) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          return this.query<T>(operationName, variables, fallbackRest, 1, refreshed);
        }
        if (!shouldForceLogoutOnAuthError) {
          if (fallbackRest) {
            console.info(`[API] REST (auth fallback): ${operationName}`);
            return fallbackRest();
          }
          throw error;
        }
        clearTokens();
        redirectToLogin();
      }
      if (
        shouldHandleSessionExpiry &&
        (lowerMessage.includes("missing authorization header") ||
          lowerMessage.includes("user context not found") ||
          lowerMessage.includes("unauthorized")) &&
        retryCount > 0
      ) {
        if (!shouldForceLogoutOnAuthError) {
          throw error;
        }
        clearTokens();
        redirectToLogin();
        throw new Error("Session expired");
      }
      if (lowerMessage.includes("token expired") && retryCount === 0) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          return this.query<T>(operationName, variables, fallbackRest, 1, refreshed);
        }
        if (!shouldForceLogoutOnAuthError) {
          if (fallbackRest) {
            console.info(`[API] REST (auth fallback): ${operationName}`);
            return fallbackRest();
          }
          throw error;
        }
        clearTokens();
        redirectToLogin();
      }
      const status = error?.response?.status;
      const isGatewayError = status === 502 || status === 503 || status === 504;
      const isNetworkError = !status && (error?.code === "ERR_NETWORK" || error?.code === "ECONNREFUSED");
      const fallback = status === 404 || status === 405 || isGatewayError || isNetworkError;
      if ((fallback || isFallbackGraphqlError(error)) && apiMode !== "graphql_only" && fallbackRest) {
        console.info(`[API] REST: ${operationName}`);
        return fallbackRest();
      }
      throw error;
    }
  },

  async mutate<T>(operationName: string, variables?: Record<string, unknown>, fallbackRest?: () => Promise<T>) {
    return this.query<T>(operationName, variables, fallbackRest);
  },

  async restGet<T>(url: string, params?: Record<string, unknown>) {
    const res = await apiClient.get<T>(resolveRestUrl(url), { params });
    console.info(`[API] REST: ${resolveRestUrl(url)}`);
    return res.data;
  },
// pdf generation for preview and download may return blob, so separate method to handle blob response
  async restGetBlob(url: string) {
    const res = await apiClient.get<Blob>(resolveRestUrl(url), { responseType: 'blob' });
    console.info(`[API] REST: ${resolveRestUrl(url)}`);
    return res.data;
  },

  async restPost<T>(url: string, body?: any, options?: any) {
    const res = await apiClient.post<T>(resolveRestUrl(url), body, options);
    console.info(`[API] REST: ${resolveRestUrl(url)}`);
    return res.data;
  },

  async restPatch<T>(url: string, body?: any) {
    const res = await apiClient.patch<T>(resolveRestUrl(url), body);
    console.info(`[API] REST: ${resolveRestUrl(url)}`);
    return res.data;
  },

  async restPut<T>(url: string, body?: any) {
    const res = await apiClient.put<T>(resolveRestUrl(url), body);
    console.info(`[API] REST: ${resolveRestUrl(url)}`);
    return res.data;
  },

  async restDelete<T>(url: string) {
    const res = await apiClient.delete<T>(resolveRestUrl(url));
    console.info(`[API] REST: ${resolveRestUrl(url)}`);
    return res.data;
  },
};

export type { ApiMeta };
