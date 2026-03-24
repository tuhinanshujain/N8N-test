
import React, { useState, useEffect } from "react";
import {
  Outlet,
  useLocation,
  useNavigate,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Sidebar } from "../features/Sidebar";
import PublicItineraryShare from "../features/PublicItineraryShare";
import { Icons } from "../features/Icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchActiveBranch,
  fetchMyBranches,
  setActiveBranch,
  updateBranchLastActivity,
} from "../services/security-settings.service";
import { getActiveBranchId, setActiveBranchId } from "../lib/branch-context";

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobileView = window.innerWidth < 1024;
      setIsMobile(mobileView);

      if (mobileView) {
        setIsMobileSidebarOpen(false);
      } else {
        setIsMobileSidebarOpen(true);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const activeModule = (() => {
    const pathParts = location.pathname.split("/");
    const module = pathParts[2];
    if (module === 'operations') return 'operations-new';
    return module || 'dashboard';
  })();

  const myBranchesQuery = useQuery({
    queryKey: ["branch", "myBranches"],
    queryFn: fetchMyBranches,
  });

  const activeBranchQuery = useQuery({
    queryKey: ["branch", "activeBranch"],
    queryFn: fetchActiveBranch,
  });

  const setActiveBranchMutation = useMutation({
    mutationFn: (branchId: string) => setActiveBranch(branchId),
    onSuccess: async (branch) => {
      setActiveBranchId(branch.id);
      await queryClient.invalidateQueries();
    },
  });

  const updateActivityMutation = useMutation({
    mutationFn: (route: string) => updateBranchLastActivity({ route }),
  });

  // ✅ YE FUNCTION EnquiryHeader USE KAREGA
  const toggleMobileSidebar = () => {
    if (!isMobileSidebarOpen) {
      setIsSidebarCollapsed(true);
    }
    setIsMobileSidebarOpen((prev) => !prev);
  };

  if (location.pathname.startsWith("/share/itinerary")) {
    return (
      <div className="min-h-screen bg-white">
        <Routes>
          <Route
            path="/share/itinerary/:shareId"
            element={<PublicItineraryShare />}
          />
          <Route
            path="*"
            element={<Navigate to="/share/itinerary/demo" replace />}
          />
        </Routes>
      </div>
    );
  }

  const handleNavigate = (module: string) => {
    navigate(`/admin/${module}`);
    if (isMobile) {
      setIsSidebarCollapsed(true);
    }
  };

  useEffect(() => {
    const branches = myBranchesQuery.data ?? [];
    if (!branches.length || setActiveBranchMutation.isPending) {
      return;
    }

    const currentActive = activeBranchQuery.data;
    const localBranchId = getActiveBranchId();
    const selectedBranchId =
      branches.length === 1
        ? branches[0].id
        : localBranchId && branches.some((branch) => branch.id === localBranchId)
        ? localBranchId
        : currentActive?.id ?? branches[0].id;

    if (!selectedBranchId) {
      return;
    }

    if (currentActive?.id !== selectedBranchId) {
      setActiveBranchMutation.mutate(selectedBranchId);
      return;
    }

    setActiveBranchId(selectedBranchId);
  }, [myBranchesQuery.data, activeBranchQuery.data, setActiveBranchMutation.isPending]);

  useEffect(() => {
    if (!location.pathname.startsWith("/admin")) {
      return;
    }
    if (!(myBranchesQuery.data?.length ?? 0)) {
      return;
    }
    updateActivityMutation.mutate(location.pathname + location.search);
  }, [location.pathname, location.search, myBranchesQuery.data]);

  const isSettingsRoute = location.pathname.startsWith("/admin/settings");

  return (
    <div className="flex min-h-screen bg-[#F7F7F7] relative">
      <Sidebar
        activeModule={activeModule}
        onNavigate={handleNavigate}
        isCollapsed={isSidebarCollapsed}
        toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isMobile={isMobile}
        isMobileSidebarOpen={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex flex-col flex-1">
        {(myBranchesQuery.data?.length ?? 0) > 1 && (
          <div className="fixed top-4 right-6 z-40 bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-sm">
            <label className="text-xs text-gray-500 mr-2">Branch</label>
            <select
              className="text-sm border border-gray-200 rounded-md px-2 py-1 pr-7"
              value={activeBranchQuery.data?.id ?? getActiveBranchId() ?? ""}
              onChange={(event) => setActiveBranchMutation.mutate(event.target.value)}
              disabled={setActiveBranchMutation.isPending}
            >
              {(myBranchesQuery.data ?? []).map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <main
          className={`transition-all duration-300${isSettingsRoute ? " h-screen overflow-hidden" : ""}`}
          style={{
            marginLeft: isMobile ? "0px" : isSidebarCollapsed ? "80px" : "256px",
            width: isMobile
              ? "100vw"
              : isSidebarCollapsed
              ? "calc(100vw - 80px)"
              : "calc(100vw - 256px)",
          }}
        >
          <Outlet context={{ toggleMobileSidebar }} />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout; 
