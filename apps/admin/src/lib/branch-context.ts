const ACTIVE_BRANCH_KEY = "travnet_active_branch_id";

const hasStorage = typeof window !== "undefined" && typeof window.localStorage !== "undefined";
let activeBranchId: string | null = hasStorage ? localStorage.getItem(ACTIVE_BRANCH_KEY) : null;
const listeners = new Set<(branchId: string | null) => void>();

export const getActiveBranchId = () => activeBranchId;

export const setActiveBranchId = (branchId: string | null) => {
  activeBranchId = branchId;
  if (hasStorage) {
    if (branchId) {
      localStorage.setItem(ACTIVE_BRANCH_KEY, branchId);
    } else {
      localStorage.removeItem(ACTIVE_BRANCH_KEY);
    }
  }
  listeners.forEach((listener) => listener(activeBranchId));
};

export const subscribeActiveBranch = (listener: (branchId: string | null) => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
