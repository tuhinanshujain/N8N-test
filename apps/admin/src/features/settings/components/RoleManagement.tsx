import React, { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { RbacRoleDetail } from '../settings.types';
import {
  createRbacRole,
  deleteRbacRole,
  fetchRbacPermissionMatrix,
  fetchRbacRole,
  fetchRbacRoles,
  fetchRbacUsers,
  setRbacRolePermissions,
  updateRbacRole,
  type PermissionMatrixResponse,
} from '../../../services/security-settings.service';

type SectionRowState = {
  enabled: boolean;
  actions: string[];
};

type SectionMatrixState = Record<string, SectionRowState>;

const MANAGED_PERMISSION_MODULES = [
  { key: 'settings', label: 'Settings' },
  { key: 'enquiry', label: 'Enquiry' },
] as const;
const PERMISSIONS_LABEL = 'Permissions';

const RoleManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    description: '',
  });
  const [createMatrix, setCreateMatrix] = useState<SectionMatrixState>({});
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
  });
  const [editMatrix, setEditMatrix] = useState<SectionMatrixState>({});
  const [unmanagedPermissionKeys, setUnmanagedPermissionKeys] = useState<string[]>([]);

  const rolesQuery = useQuery({
    queryKey: ['settings', 'rbac', 'roles'],
    queryFn: fetchRbacRoles,
  });

  const settingsMatrixQuery = useQuery({
    queryKey: ['settings', 'rbac', 'permissions', 'matrix', 'settings'],
    queryFn: () => fetchRbacPermissionMatrix('settings'),
  });

  const enquiryMatrixQuery = useQuery({
    queryKey: ['settings', 'rbac', 'permissions', 'matrix', 'enquiry'],
    queryFn: () => fetchRbacPermissionMatrix('enquiry'),
  });

  const matrix = useMemo(
    () =>
      combinePermissionMatrices(
        MANAGED_PERMISSION_MODULES.map((moduleConfig) => ({
          moduleKey: moduleConfig.key,
          moduleLabel: moduleConfig.label,
          matrix: moduleConfig.key === 'settings' ? settingsMatrixQuery.data : enquiryMatrixQuery.data,
        }))
      ),
    [enquiryMatrixQuery.data, settingsMatrixQuery.data]
  );

  const usersQuery = useQuery({
    queryKey: ['settings', 'rbac', 'users', {}],
    queryFn: () => fetchRbacUsers(),
  });

  const roleDetailQuery = useQuery({
    queryKey: ['settings', 'rbac', 'role', selectedRoleId],
    queryFn: () => fetchRbacRole(selectedRoleId),
    enabled: Boolean(selectedRoleId),
  });

  const createRoleMutation = useMutation({
    mutationFn: createRbacRole,
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'roles'] });
      setSelectedRoleId(created.id);
      setCreateForm({ name: '', description: '' });
      setCreateMatrix(initMatrixState(matrix));
      setShowCreate(false);
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ roleId, payload }: { roleId: string; payload: { name?: string; description?: string } }) =>
      updateRbacRole(roleId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'roles'] });
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'role', selectedRoleId] });
    },
  });

  const setRolePermissionsMutation = useMutation({
    mutationFn: ({ roleId, permissionKeys }: { roleId: string; permissionKeys: string[] }) =>
      setRbacRolePermissions(roleId, permissionKeys),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'role', selectedRoleId] });
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: deleteRbacRole,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'roles'] });
      setSelectedRoleId('');
    },
  });

  useEffect(() => {
    if (!selectedRoleId && rolesQuery.data?.length) {
      setSelectedRoleId(rolesQuery.data[0].id);
    }
  }, [rolesQuery.data, selectedRoleId]);

  useEffect(() => {
    if (!matrix) {
      return;
    }
    if (Object.keys(createMatrix).length === 0) {
      setCreateMatrix(initMatrixState(matrix));
    }
  }, [createMatrix, matrix]);

  useEffect(() => {
    if (!matrix || !roleDetailQuery.data) {
      return;
    }
    const role = roleDetailQuery.data as RbacRoleDetail;
    setEditForm({
      name: role.name,
      description: role.description ?? '',
    });
    const managedPrefixes = MANAGED_PERMISSION_MODULES.map(({ key }) => `${key}.`);
    const existingKeys = role.permissionKeys ?? role.permissions.map((permission) => permission.key);
    const managedKeys = existingKeys.filter((key) => managedPrefixes.some((prefix) => key.startsWith(prefix)));
    const otherKeys = existingKeys.filter((key) => !managedPrefixes.some((prefix) => key.startsWith(prefix)));
    setUnmanagedPermissionKeys(otherKeys);
    setEditMatrix(initMatrixState(matrix, managedKeys));
  }, [matrix, roleDetailQuery.data]);

  const roles = rolesQuery.data ?? [];
  const selectedRole = roleDetailQuery.data as RbacRoleDetail | undefined;
  const users = usersQuery.data ?? [];

  const selectedUsersCount = useMemo(() => {
    if (!selectedRoleId) {
      return 0;
    }
    return users.filter((user) => user.roles.some((role) => role.id === selectedRoleId)).length;
  }, [selectedRoleId, users]);

  const customRolesCount = roles.filter((role) => !role.isSystem).length;

  const totalPermissionCount = useMemo(() => {
    if (!matrix) {
      return 0;
    }
    return matrix.sections.reduce((sum, section) => sum + section.allowedActions.length, 0);
  }, [matrix]);

  const handleMatrixToggle = (
    sectionKey: string,
    nextEnabled: boolean,
    state: SectionMatrixState,
    setState: (next: SectionMatrixState) => void,
    allowedActions: string[]
  ) => {
    const current = state[sectionKey] ?? { enabled: false, actions: [] };
    const nextActions = nextEnabled
      ? current.actions.length
        ? current.actions
        : allowedActions.includes('view')
          ? ['view']
          : allowedActions.slice(0, 1)
      : [];
    setState({
      ...state,
      [sectionKey]: {
        enabled: nextEnabled,
        actions: nextActions,
      },
    });
  };

  const handleMatrixActionsChange = (
    sectionKey: string,
    actions: string[],
    state: SectionMatrixState,
    setState: (next: SectionMatrixState) => void
  ) => {
    const current = state[sectionKey] ?? { enabled: false, actions: [] };
    setState({
      ...state,
      [sectionKey]: {
        enabled: current.enabled,
        actions,
      },
    });
  };

  const handleSaveRole = async () => {
    if (!selectedRoleId || !matrix) {
      return;
    }
    await updateRoleMutation.mutateAsync({
      roleId: selectedRoleId,
      payload: {
        name: editForm.name || undefined,
        description: editForm.description || undefined,
      },
    });

    const managedPermissionKeys = buildPermissionKeys(matrix, editMatrix);
    const combinedKeys = Array.from(new Set([...unmanagedPermissionKeys, ...managedPermissionKeys]));

    await setRolePermissionsMutation.mutateAsync({
      roleId: selectedRoleId,
      permissionKeys: combinedKeys,
    });
  };

  const handleCreateRole = () => {
    if (!matrix) {
      return;
    }
    const permissionKeys = buildPermissionKeys(matrix, createMatrix);
    createRoleMutation.mutate({
      name: createForm.name,
      description: createForm.description || undefined,
      permissionKeys,
    });
  };

  const isSaving = createRoleMutation.isLoading || updateRoleMutation.isLoading || setRolePermissionsMutation.isLoading;

  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Role Management</h3>
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm"
          >
            <i className="ri-shield-user-line mr-2"></i>Create New Role
          </button>
        </div>

        {showCreate && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                placeholder="Role name"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                value={createForm.name}
                onChange={(event) => setCreateForm({ ...createForm, name: event.target.value })}
              />
              <input
                placeholder="Description"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                value={createForm.description}
                onChange={(event) => setCreateForm({ ...createForm, description: event.target.value })}
              />
            </div>
            {matrix ? (
              <PermissionMatrix
                title={PERMISSIONS_LABEL}
                matrix={matrix}
                state={createMatrix}
                setState={setCreateMatrix}
                disabled={false}
                onToggle={handleMatrixToggle}
                onActionsChange={handleMatrixActionsChange}
              />
            ) : (
              <MatrixSkeleton />
            )}
            <div className="flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!createForm.name || createRoleMutation.isLoading}
                onClick={handleCreateRole}
                className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm disabled:opacity-50"
              >
                {createRoleMutation.isLoading ? 'Creating...' : 'Create Role'}
              </button>
            </div>
          </div>
        )}

        {isSaving && (
          <div className="text-xs text-orange-600 flex items-center gap-2">
            <i className="ri-loader-2-line animate-spin"></i>
            Saving changes...
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="p-4 border-b border-gray-200">
                <h4 className="font-medium text-gray-900">Roles</h4>
                <p className="text-sm text-gray-600 mt-1">Manage tenant roles and permissions</p>
              </div>
              <div className="p-2">
                {rolesQuery.isLoading
                  ? Array.from({ length: 4 }).map((_, index) => (
                      <div key={index} className="p-3 rounded-lg mb-2 animate-pulse">
                        <div className="h-3 bg-gray-200 rounded w-24 mb-2"></div>
                        <div className="h-3 bg-gray-100 rounded w-32"></div>
                      </div>
                    ))
                  : roles.map((role) => (
                      <button
                        key={role.id}
                        className={`w-full text-left p-3 rounded-lg mb-2 transition-colors ${
                          selectedRoleId === role.id
                            ? 'bg-orange-50 border border-orange-200'
                            : 'hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedRoleId(role.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              role.isSystem ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {role.name}
                          </span>
                          <span className="text-xs text-gray-500">{role.permissionsCount} perms</span>
                        </div>
                        <p className="text-sm text-gray-600">{role.description || 'No description'}</p>
                      </button>
                    ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-lg">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                      {selectedRole?.name || 'Select a role'}
                    </span>
                    <span className="text-sm text-gray-500">{selectedUsersCount} users assigned</span>
                  </div>
                  {selectedRole && !selectedRole.isSystem && (
                    <button
                      type="button"
                      onClick={() => deleteRoleMutation.mutate(selectedRole.id)}
                      className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-red-200 text-red-600 hover:bg-red-50 px-2 py-1 text-xs"
                    >
                      <i className="ri-delete-bin-line mr-2"></i>Delete Role
                    </button>
                  )}
                </div>
                <p className="text-sm text-gray-600 mt-2">{selectedRole?.description || 'No description'}</p>
              </div>
              <div className="p-4 space-y-4">
                {roleDetailQuery.isLoading ? (
                  <MatrixSkeleton />
                ) : selectedRole ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        value={editForm.name}
                        onChange={(event) => setEditForm({ ...editForm, name: event.target.value })}
                        disabled={selectedRole.isSystem}
                      />
                      <input
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        value={editForm.description}
                        onChange={(event) => setEditForm({ ...editForm, description: event.target.value })}
                        disabled={selectedRole.isSystem}
                      />
                    </div>
                    {matrix ? (
                      <PermissionMatrix
                        title={PERMISSIONS_LABEL}
                        matrix={matrix}
                        state={editMatrix}
                        setState={setEditMatrix}
                        disabled={selectedRole.isSystem}
                        onToggle={handleMatrixToggle}
                        onActionsChange={handleMatrixActionsChange}
                      />
                    ) : (
                      <MatrixSkeleton />
                    )}
                    {!selectedRole.isSystem && (
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          onClick={handleSaveRole}
                          disabled={updateRoleMutation.isLoading || setRolePermissionsMutation.isLoading}
                          className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm disabled:opacity-50"
                        >
                          {updateRoleMutation.isLoading || setRolePermissionsMutation.isLoading ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-sm text-gray-500">Select a role to view details.</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Roles</p>
                <p className="text-2xl font-bold text-gray-900">{roles.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="ri-shield-user-line text-blue-600 text-xl"></i>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Custom Roles</p>
                <p className="text-2xl font-bold text-purple-600">{customRolesCount}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <i className="ri-settings-3-line text-purple-600 text-xl"></i>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Managed Permissions</p>
                <p className="text-2xl font-bold text-green-600">{totalPermissionCount}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="ri-shield-check-line text-green-600 text-xl"></i>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Users Assigned</p>
                <p className="text-2xl font-bold text-orange-600">{selectedUsersCount}</p>
              </div>
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                <i className="ri-user-settings-line text-orange-600 text-xl"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

type PermissionMatrixProps = {
  title: string;
  matrix: {
    actions: string[];
    sections: Array<{
      sectionKey: string;
      label: string;
      allowedActions: string[];
      permissionKeys: Record<string, string>;
    }>;
  };
  state: SectionMatrixState;
  setState: (next: SectionMatrixState) => void;
  disabled: boolean;
  onToggle: (
    sectionKey: string,
    nextEnabled: boolean,
    state: SectionMatrixState,
    setState: (next: SectionMatrixState) => void,
    allowedActions: string[]
  ) => void;
  onActionsChange: (
    sectionKey: string,
    actions: string[],
    state: SectionMatrixState,
    setState: (next: SectionMatrixState) => void
  ) => void;
};

const PermissionMatrix: React.FC<PermissionMatrixProps> = ({
  title,
  matrix,
  state,
  setState,
  disabled,
  onToggle,
  onActionsChange,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [openSectionKey, setOpenSectionKey] = useState<string | null>(null);

  return (
    <div className="border border-gray-200 rounded-lg">
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 text-sm font-semibold text-gray-700"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <span>{title}</span>
        <i className={`ri-arrow-${expanded ? 'up' : 'down'}-s-line text-gray-400`}></i>
      </button>
      {expanded && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2 px-4 py-3 bg-gray-50 text-xs font-semibold text-gray-500">
            <div className="md:col-span-4">Section</div>
            <div className="md:col-span-8">Actions</div>
          </div>
          <div className="divide-y divide-gray-200">
            {matrix.sections.map((section) => {
              const row = state[section.sectionKey] ?? { enabled: false, actions: [] };
              const selectedLabel = row.actions.length ? `${row.actions.length} selected` : 'Select actions';
              return (
                <div key={section.sectionKey} className="grid grid-cols-1 md:grid-cols-12 gap-2 px-4 py-3">
                  <div className="md:col-span-4 flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                      checked={row.enabled}
                      onChange={(event) =>
                        onToggle(section.sectionKey, event.target.checked, state, setState, section.allowedActions)
                      }
                      disabled={disabled}
                    />
                    <span className="text-sm text-gray-800">{section.label}</span>
                  </div>
                  <div className="md:col-span-8">
                    <div className="relative">
                      <button
                        type="button"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-left flex items-center justify-between"
                        onClick={() =>
                          setOpenSectionKey((prev) => (prev === section.sectionKey ? null : section.sectionKey))
                        }
                        disabled={disabled || !row.enabled}
                      >
                        <span>{selectedLabel}</span>
                        <i className="ri-arrow-down-s-line text-gray-400"></i>
                      </button>
                      {openSectionKey === section.sectionKey && (
                        <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow">
                          <div className="px-3 py-2 border-b border-gray-200 flex items-center gap-2">
                            <button
                              type="button"
                              className="text-xs font-medium text-orange-600"
                              onClick={() =>
                                onActionsChange(section.sectionKey, [...section.allowedActions], state, setState)
                              }
                            >
                              Select all
                            </button>
                            <span className="text-xs text-gray-300">|</span>
                            <button
                              type="button"
                              className="text-xs font-medium text-gray-600"
                              onClick={() => onActionsChange(section.sectionKey, [], state, setState)}
                            >
                              Clear
                            </button>
                          </div>
                          <div className="p-2 max-h-40 overflow-auto">
                            {section.allowedActions.map((action) => (
                              <label key={action} className="flex items-center space-x-2 text-sm text-gray-700">
                                <input
                                  type="checkbox"
                                  className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                                  checked={row.actions.includes(action)}
                                  onChange={() => {
                                    const next = row.actions.includes(action)
                                      ? row.actions.filter((item) => item !== action)
                                      : [...row.actions, action];
                                    onActionsChange(section.sectionKey, next, state, setState);
                                  }}
                                />
                                <span>{action}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

const MatrixSkeleton = () => (
  <div className="border border-gray-200 rounded-lg">
    <div className="px-4 py-3 bg-gray-50 text-sm font-semibold text-gray-700">Loading permissions...</div>
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="px-4 py-3 border-t border-gray-200 animate-pulse">
        <div className="grid grid-cols-12 gap-2 items-center">
          <div className="col-span-4 h-3 bg-gray-200 rounded"></div>
          <div className="col-span-8 h-3 bg-gray-100 rounded"></div>
        </div>
      </div>
    ))}
  </div>
);

function combinePermissionMatrices(
  modules: Array<{ moduleKey: string; moduleLabel: string; matrix?: PermissionMatrixResponse }>
) {
  const available = modules.filter((item) => item.matrix);
  if (!available.length) {
    return undefined;
  }

  const actions = new Set<string>();
  const sections = available.flatMap((item) =>
    (item.matrix?.sections ?? []).map((section) => {
      section.allowedActions.forEach((action) => actions.add(action));
      const label = section.label === item.moduleLabel ? item.moduleLabel : `${item.moduleLabel} - ${section.label}`;
      return {
        sectionKey: `${item.moduleKey}:${section.sectionKey}`,
        label,
        allowedActions: section.allowedActions,
        permissionKeys: section.permissionKeys,
      };
    })
  );

  return {
    module: "permissions",
    actions: Array.from(actions.values()).sort(),
    sections,
  };
}

function initMatrixState(
  matrix?: {
    sections: Array<{
      sectionKey: string;
      allowedActions: string[];
      permissionKeys: Record<string, string>;
    }>;
  },
  selectedKeys: string[] = []
): SectionMatrixState {
  if (!matrix) {
    return {};
  }
  const selected = new Set(selectedKeys);
  return matrix.sections.reduce<SectionMatrixState>((acc, section) => {
    const actions = section.allowedActions.filter(
      (action) => section.permissionKeys[action] && selected.has(section.permissionKeys[action])
    );
    acc[section.sectionKey] = {
      enabled: actions.length > 0,
      actions,
    };
    return acc;
  }, {});
}

function buildPermissionKeys(
  matrix: {
    sections: Array<{
      sectionKey: string;
      permissionKeys: Record<string, string>;
    }>;
  },
  state: SectionMatrixState
) {
  const keys: string[] = [];
  for (const section of matrix.sections) {
    const row = state[section.sectionKey];
    if (!row?.enabled) {
      continue;
    }
    for (const action of row.actions) {
      const key = section.permissionKeys[action];
      if (key) {
        keys.push(key);
      }
    }
  }
  return keys;
}

export default RoleManagement;
