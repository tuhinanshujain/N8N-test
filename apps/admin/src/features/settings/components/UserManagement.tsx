import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { RbacUserListItem } from '../settings.types';
import {
  type Branch,
  createRbacUser,
  fetchBranches,
  fetchRbacRoles,
  fetchRbacUsers,
  setRbacUserRoles,
  updateRbacUser,
} from '../../../services/security-settings.service';
import { VirtualList } from './VirtualList';

const statusBadge = (status: RbacUserListItem['status']) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green-100 text-green-800';
    case 'DISABLED':
      return 'bg-gray-100 text-gray-800';
    case 'INVITED':
    default:
      return 'bg-yellow-100 text-yellow-800';
  }
};

const statusLabel = (status: RbacUserListItem['status']) => {
  switch (status) {
    case 'ACTIVE':
      return 'Active';
    case 'DISABLED':
      return 'Disabled';
    case 'INVITED':
    default:
      return 'Invited';
  }
};

const roleBadge = (role: string) => {
  if (role.toLowerCase().includes('admin')) return 'bg-purple-100 text-purple-800';
  if (role.toLowerCase().includes('owner')) return 'bg-red-100 text-red-800';
  return 'bg-blue-100 text-blue-800';
};

const getInitials = (user: RbacUserListItem) => {
  const first = user.firstName?.[0] || '';
  const last = user.lastName?.[0] || '';
  if (first || last) {
    return `${first}${last}`.toUpperCase();
  }
  return user.email.slice(0, 2).toUpperCase();
};

const BranchMultiSelect: React.FC<{
  options: Branch[];
  value: string[];
  onChange: (next: string[]) => void;
}> = ({ options, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const activeOptions = options.filter((branch) => branch.isActive);
  const filtered = activeOptions.filter((branch) =>
    branch.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedNames = activeOptions
    .filter((branch) => value.includes(branch.id))
    .map((branch) => branch.name);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-left text-sm bg-white"
      >
        {selectedNames.length ? selectedNames.join(', ') : 'Assign branches'}
      </button>
      {isOpen && (
        <div className="absolute z-20 mt-2 w-full rounded-lg border border-gray-200 bg-white shadow-lg p-3">
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search branches"
            className="w-full mb-2 px-2 py-1 border border-gray-200 rounded-md text-sm"
          />
          <div className="max-h-40 overflow-auto space-y-2">
            {filtered.map((branch) => (
              <label key={branch.id} className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={value.includes(branch.id)}
                  onChange={() =>
                    onChange(
                      value.includes(branch.id)
                        ? value.filter((id) => id !== branch.id)
                        : [...value, branch.id]
                    )
                  }
                />
                <span>{branch.name}</span>
              </label>
            ))}
            {!filtered.length && <p className="text-xs text-gray-500">No branches found</p>}
          </div>
        </div>
      )}
    </div>
  );
};

const UserManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [status, setStatus] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [editingUser, setEditingUser] = useState<RbacUserListItem | null>(null);
  const [createForm, setCreateForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    gender: '',
    branchIds: [] as string[],
    roleIds: [] as string[],
  });
  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    gender: '',
    branchIds: [] as string[],
    status: 'ACTIVE' as RbacUserListItem['status'],
    roleIds: [] as string[],
  });

  const rolesQuery = useQuery({
    queryKey: ['settings', 'rbac', 'roles'],
    queryFn: fetchRbacRoles,
  });

  const branchesQuery = useQuery({
    queryKey: ['settings', 'rbac', 'branches'],
    queryFn: fetchBranches,
  });

  const usersQuery = useQuery({
    queryKey: ['settings', 'rbac', 'users', { search, status }],
    queryFn: () => fetchRbacUsers({ search: search || undefined, status: status || undefined }),
    keepPreviousData: true,
  });

  const createUserMutation = useMutation({
    mutationFn: createRbacUser,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'users'] });
      setCreateForm({
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        gender: '',
        branchIds: [] as string[],
        roleIds: [],
      });
      setShowCreate(false);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({
      userId,
      payload,
    }: {
      userId: string;
      payload: {
        firstName?: string;
        lastName?: string;
        phone?: string;
        addressLine1?: string;
        addressLine2?: string;
        gender?: string;
        branchIds?: string[];
        status?: RbacUserListItem['status'];
      };
    }) => updateRbacUser(userId, payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'users'] });
    },
  });

  const setUserRolesMutation = useMutation({
    mutationFn: ({ userId, roleIds }: { userId: string; roleIds: string[] }) => setRbacUserRoles(userId, roleIds),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['settings', 'rbac', 'users'] });
    },
  });

  const handleToggleRole = (roleId: string, list: string[], setList: (next: string[]) => void) => {
    if (list.includes(roleId)) {
      setList(list.filter((id) => id !== roleId));
      return;
    }
    setList([...list, roleId]);
  };

  const roles = rolesQuery.data ?? [];
  const branches = branchesQuery.data ?? [];
  const users = usersQuery.data ?? [];
  const filteredUsers = useMemo(() => {
    if (!roleFilter) {
      return users;
    }
    return users.filter((user) => user.roles.some((role) => role.id === roleFilter));
  }, [roleFilter, users]);

  const activeUsers = filteredUsers.filter((user) => user.status === 'ACTIVE').length;
  const invitedUsers = filteredUsers.filter((user) => user.status === 'INVITED').length;
  const disabledUsers = filteredUsers.filter((user) => user.status === 'DISABLED').length;

  const beginEdit = (user: RbacUserListItem) => {
    setEditingUser(user);
    setEditForm({
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      phone: user.phone ?? '',
      addressLine1: user.addressLine1 ?? '',
      addressLine2: user.addressLine2 ?? '',
      gender: user.gender ?? '',
      branchIds: user.branchIds ?? (user.branchId ? [user.branchId] : []),
      status: user.status,
      roleIds: user.roles.map((role) => role.id),
    });
  };

  const handleUpdateUser = async () => {
    if (!editingUser) {
      return;
    }
    await updateUserMutation.mutateAsync({
      userId: editingUser.userId,
      payload: {
        firstName: editForm.firstName || undefined,
        lastName: editForm.lastName || undefined,
        phone: editForm.phone || undefined,
        addressLine1: editForm.addressLine1 || undefined,
        addressLine2: editForm.addressLine2 || undefined,
        gender: editForm.gender || undefined,
        branchIds: editForm.branchIds,
        status: editForm.status,
      },
    });
    await setUserRolesMutation.mutateAsync({
      userId: editingUser.userId,
      roleIds: editForm.roleIds,
    });
    setEditingUser(null);
  };

  const handleToggleUserStatus = async (user: RbacUserListItem) => {
    const nextStatus = user.status === 'DISABLED' ? 'ACTIVE' : 'DISABLED';
    await updateUserMutation.mutateAsync({
      userId: user.userId,
      payload: { status: nextStatus },
    });
  };

  const isSaving =
    createUserMutation.isLoading || updateUserMutation.isLoading || setUserRolesMutation.isLoading;

  return (
    <div className="p-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">User Management</h3>
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm"
          >
            <i className="ri-user-add-line mr-2"></i>
            Add New User
          </button>
        </div>

        {showCreate && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                placeholder="Email"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="email"
                value={createForm.email}
                onChange={(event) => setCreateForm({ ...createForm, email: event.target.value })}
              />
              <input
                placeholder="First name"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={createForm.firstName}
                onChange={(event) => setCreateForm({ ...createForm, firstName: event.target.value })}
              />
              <input
                placeholder="Last name"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={createForm.lastName}
                onChange={(event) => setCreateForm({ ...createForm, lastName: event.target.value })}
              />
              <input
                placeholder="Phone"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={createForm.phone}
                onChange={(event) => setCreateForm({ ...createForm, phone: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                placeholder="Address line 1"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={createForm.addressLine1}
                onChange={(event) => setCreateForm({ ...createForm, addressLine1: event.target.value })}
              />
              <input
                placeholder="Address line 2"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={createForm.addressLine2}
                onChange={(event) => setCreateForm({ ...createForm, addressLine2: event.target.value })}
              />
              <input
                placeholder="Gender"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={createForm.gender}
                onChange={(event) => setCreateForm({ ...createForm, gender: event.target.value })}
              />
              <BranchMultiSelect
                options={branches}
                value={createForm.branchIds}
                onChange={(branchIds) => setCreateForm({ ...createForm, branchIds })}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Assign roles</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {roles.map((role) => (
                  <label key={role.id} className="flex items-center space-x-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                      checked={createForm.roleIds.includes(role.id)}
                      onChange={() =>
                        handleToggleRole(role.id, createForm.roleIds, (next) =>
                          setCreateForm({ ...createForm, roleIds: next })
                        )
                      }
                    />
                    <span>{role.name}</span>
                  </label>
                ))}
              </div>
            </div>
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
                disabled={!createForm.email || createUserMutation.isLoading}
                onClick={() => createUserMutation.mutate(createForm)}
                className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm disabled:opacity-50"
              >
                {createUserMutation.isLoading ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </div>
        )}

        {editingUser && (
          <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-gray-900">Edit User</h4>
                <p className="text-xs text-gray-500">{editingUser.email}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <i className="ri-close-line"></i>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                placeholder="First name"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={editForm.firstName}
                onChange={(event) => setEditForm({ ...editForm, firstName: event.target.value })}
              />
              <input
                placeholder="Last name"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={editForm.lastName}
                onChange={(event) => setEditForm({ ...editForm, lastName: event.target.value })}
              />
              <input
                placeholder="Phone"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={editForm.phone}
                onChange={(event) => setEditForm({ ...editForm, phone: event.target.value })}
              />
              <input
                placeholder="Gender"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={editForm.gender}
                onChange={(event) => setEditForm({ ...editForm, gender: event.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                placeholder="Address line 1"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={editForm.addressLine1}
                onChange={(event) => setEditForm({ ...editForm, addressLine1: event.target.value })}
              />
              <input
                placeholder="Address line 2"
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                type="text"
                value={editForm.addressLine2}
                onChange={(event) => setEditForm({ ...editForm, addressLine2: event.target.value })}
              />
              <BranchMultiSelect
                options={branches}
                value={editForm.branchIds}
                onChange={(branchIds) => setEditForm({ ...editForm, branchIds })}
              />
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                value={editForm.status}
                onChange={(event) =>
                  setEditForm({ ...editForm, status: event.target.value as RbacUserListItem['status'] })
                }
              >
                <option value="ACTIVE">Active</option>
                <option value="INVITED">Invited</option>
                <option value="DISABLED">Disabled</option>
              </select>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Roles</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {roles.map((role) => (
                  <label key={role.id} className="flex items-center space-x-2 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                      checked={editForm.roleIds.includes(role.id)}
                      onChange={() =>
                        handleToggleRole(role.id, editForm.roleIds, (next) =>
                          setEditForm({ ...editForm, roleIds: next })
                        )
                      }
                    />
                    <span>{role.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center border border-gray-300 text-gray-700 hover:bg-gray-50 px-3 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdateUser}
                disabled={updateUserMutation.isLoading || setUserRolesMutation.isLoading}
                className="font-medium rounded-lg transition-all duration-200 whitespace-nowrap inline-flex items-center justify-center bg-orange-600 text-white hover:bg-orange-700 px-3 py-2 text-sm disabled:opacity-50"
              >
                {updateUserMutation.isLoading || setUserRolesMutation.isLoading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
                <input
                  placeholder="Search users..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 w-64"
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
              >
                <option value="">All Roles</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
              <select
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 pr-8"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="">All Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INVITED">Invited</option>
                <option value="DISABLED">Disabled</option>
              </select>
            </div>
            <div className="flex items-center space-x-2 text-xs text-gray-500">
              {usersQuery.isLoading ? 'Loading users...' : `${filteredUsers.length} users`}
            </div>
          </div>
          {isSaving && (
            <div className="text-xs text-orange-600 flex items-center gap-2">
              <i className="ri-loader-2-line animate-spin"></i>
              Saving changes...
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[860px]">
              <div className="bg-gray-50 border-b border-gray-200 px-6 py-3">
                <div className="grid grid-cols-12 gap-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="col-span-4">User</div>
                  <div className="col-span-3">Roles</div>
                  <div className="col-span-2">Status</div>
                  <div className="col-span-2">Updated</div>
                  <div className="col-span-1">Actions</div>
                </div>
              </div>
              {usersQuery.isLoading ? (
                <div className="divide-y divide-gray-200">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="px-6 py-4 animate-pulse">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-4 flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-200"></div>
                          <div className="space-y-2">
                            <div className="h-3 w-32 bg-gray-200 rounded"></div>
                            <div className="h-3 w-48 bg-gray-100 rounded"></div>
                          </div>
                        </div>
                        <div className="col-span-3 h-3 bg-gray-200 rounded"></div>
                        <div className="col-span-2 h-3 bg-gray-200 rounded"></div>
                        <div className="col-span-2 h-3 bg-gray-200 rounded"></div>
                        <div className="col-span-1 h-3 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <VirtualList
                  items={filteredUsers}
                  rowHeight={72}
                  height={360}
                  renderRow={(user) => (
                    <div className="px-6 py-4 border-b border-gray-200 hover:bg-gray-50">
                      <div className="grid grid-cols-12 gap-4 items-center">
                        <div className="col-span-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-orange-100 text-orange-700 flex items-center justify-center font-semibold">
                              {getInitials(user)}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {[user.firstName, user.lastName].filter(Boolean).join(' ') || user.email}
                              </div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                              <div className="text-xs text-gray-400">{user.branchNames?.length ? user.branchNames.join(', ') : user.branchName || 'Unassigned'}</div>
                            </div>
                          </div>
                        </div>
                        <div className="col-span-3">
                          <div className="flex flex-wrap gap-2">
                            {user.roles.length ? (
                              user.roles.map((role) => (
                                <span
                                  key={role.id}
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleBadge(role.name)}`}
                                >
                                  {role.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-gray-500">No roles</span>
                            )}
                          </div>
                        </div>
                        <div className="col-span-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge(user.status)}`}
                          >
                            {statusLabel(user.status)}
                          </span>
                        </div>
                        <div className="col-span-2 text-sm text-gray-500">
                          {user.updatedAt ? new Date(user.updatedAt).toLocaleString() : '?'}
                        </div>
                        <div className="col-span-1">
                          <div className="flex items-center space-x-2">
                            <button className="text-gray-400 hover:text-gray-600" onClick={() => beginEdit(user)}>
                              <i className="ri-edit-line"></i>
                            </button>
                            <button
                              className="text-gray-400 hover:text-red-600"
                              title={user.status === 'DISABLED' ? 'Enable user' : 'Disable user'}
                              onClick={() => handleToggleUserStatus(user)}
                              disabled={updateUserMutation.isLoading}
                            >
                              <i className={user.status === 'DISABLED' ? 'ri-user-follow-line' : 'ri-delete-bin-line'}></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                />
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{filteredUsers.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <i className="ri-user-line text-blue-600 text-xl"></i>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-green-600">{activeUsers}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <i className="ri-user-check-line text-green-600 text-xl"></i>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Invited Users</p>
                <p className="text-2xl font-bold text-yellow-600">{invitedUsers}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <i className="ri-user-add-line text-yellow-600 text-xl"></i>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Disabled Users</p>
                <p className="text-2xl font-bold text-red-600">{disabledUsers}</p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <i className="ri-user-forbid-line text-red-600 text-xl"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;
