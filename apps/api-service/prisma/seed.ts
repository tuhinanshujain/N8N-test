import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const permissionCatalog = [
  ...buildSettingsPermissions(),
  ...buildEnquiryPermissions(),
  {
    key: "admin.users.read",
    name: "Read users",
    module: "User Management",
    description: "View tenant users",
  },
  {
    key: "admin.users.create",
    name: "Create users",
    module: "User Management",
    description: "Create or invite tenant users",
  },
  {
    key: "admin.users.update",
    name: "Update users",
    module: "User Management",
    description: "Update tenant user profiles",
  },
  {
    key: "admin.users.disable",
    name: "Disable users",
    module: "User Management",
    description: "Disable tenant users",
  },
  {
    key: "admin.users.roles.assign",
    name: "Assign user roles",
    module: "User Management",
    description: "Assign roles to tenant users",
  },
  {
    key: "admin.roles.read",
    name: "Read roles",
    module: "Role Management",
    description: "View tenant roles",
  },
  {
    key: "admin.roles.create",
    name: "Create roles",
    module: "Role Management",
    description: "Create tenant roles",
  },
  {
    key: "admin.roles.update",
    name: "Update roles",
    module: "Role Management",
    description: "Update tenant roles",
  },
  {
    key: "admin.roles.delete",
    name: "Delete roles",
    module: "Role Management",
    description: "Delete tenant roles",
  },
  {
    key: "admin.roles.permissions.manage",
    name: "Manage role permissions",
    module: "Role Management",
    description: "Assign permissions to tenant roles",
  },
  {
    key: "admin.settings.security.read",
    name: "Read security settings",
    module: "Security Settings",
    description: "View security settings and sessions",
  },
  {
    key: "admin.settings.security.update",
    name: "Update security settings",
    module: "Security Settings",
    description: "Update security settings and sessions",
  },
  {
    key: "admin.dashboard.read",
    name: "Read admin dashboard",
    module: "Admin",
    description: "View admin dashboard",
  },
];

const staffPermissions = new Set([
  "admin.users.read",
  "admin.roles.read",
  "admin.dashboard.read",
  "admin.settings.security.read",
]);

async function main() {
  for (const permission of permissionCatalog) {
    await prisma.permission.upsert({
      where: { key: permission.key },
      update: {
        name: permission.name,
        module: permission.module,
        description: permission.description,
      },
      create: permission,
    });
  }

  const permissions = await prisma.permission.findMany();
  const permissionIds = new Map(permissions.map((permission) => [permission.key, permission.id]));

  const agencies = await prisma.agency.findMany({ select: { id: true } });

  for (const agency of agencies) {
    const tenantAdminRole = await prisma.role.upsert({
      where: { agencyId_name: { agencyId: agency.id, name: "Tenant Admin" } },
      update: { isSystem: true },
      create: {
        agencyId: agency.id,
        name: "Tenant Admin",
        description: "Full administrative access",
        isSystem: true,
      },
    });

    const staffRole = await prisma.role.upsert({
      where: { agencyId_name: { agencyId: agency.id, name: "Staff" } },
      update: { isSystem: true },
      create: {
        agencyId: agency.id,
        name: "Staff",
        description: "Limited staff access",
        isSystem: true,
      },
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: tenantAdminRole.id } });
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({
        roleId: tenantAdminRole.id,
        permissionId: permission.id,
      })),
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: staffRole.id } });
    const staffPermissionIds = permissionCatalog
      .filter((permission) => staffPermissions.has(permission.key))
      .map((permission) => permissionIds.get(permission.key))
      .filter((permissionId): permissionId is string => Boolean(permissionId));

    if (staffPermissionIds.length) {
      await prisma.rolePermission.createMany({
        data: staffPermissionIds.map((permissionId) => ({
          roleId: staffRole.id,
          permissionId,
        })),
      });
    }
  }
}

function buildSettingsPermissions() {
  const sections = [
    "general",
    "organization",
    "user_management",
    "role_management",
    "master_settings",
    "system_settings",
    "notification_settings",
    "security_settings",
    "appearance",
    "language_region",
    "integrations",
    "advanced",
    "backup_restore",
  ];
  const actions = ["view", "edit", "delete", "download"];
  const toLabel = (value: string) =>
    value
      .split("_")
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
      .join(" ");

  const permissions = [];
  for (const section of sections) {
    for (const action of actions) {
      permissions.push({
        key: `settings.${section}.${action}`,
        name: `${toLabel(section)} — ${toLabel(action)}`,
        module: "settings",
        description: `Settings ${toLabel(section)} ${toLabel(action)}`,
      });
    }
  }
  return permissions;
}

function buildEnquiryPermissions() {
  return [
    {
      key: "enquiry.view",
      name: "View enquiries",
      module: "enquiry",
      description: "View enquiries and enquiry details",
    },
    {
      key: "enquiry.create",
      name: "Create enquiries",
      module: "enquiry",
      description: "Create new enquiries",
    },
    {
      key: "enquiry.edit",
      name: "Edit enquiries",
      module: "enquiry",
      description: "Edit existing enquiries",
    },
    {
      key: "enquiry.assign",
      name: "Assign enquiries",
      module: "enquiry",
      description: "Assign enquiries to team members",
    },
    {
      key: "enquiry.import",
      name: "Import enquiries",
      module: "enquiry",
      description: "Import enquiries in bulk",
    },
    {
      key: "enquiry.export",
      name: "Export enquiries",
      module: "enquiry",
      description: "Export enquiry data",
    },
    {
      key: "enquiry.status",
      name: "Update enquiry status",
      module: "enquiry",
      description: "Update enquiry status and stages",
    },
    {
      key: "enquiry.followups",
      name: "Manage enquiry followups",
      module: "enquiry",
      description: "Create and manage enquiry followups",
    },
    {
      key: "enquiry.proposals.create",
      name: "Create enquiry proposals",
      module: "enquiry",
      description: "Create new enquiry proposals or quotations",
    },
    {
      key: "enquiry.proposals.edit",
      name: "Edit enquiry proposals",
      module: "enquiry",
      description: "Update enquiry proposals and proposal items",
    },
    {
      key: "enquiry.proposals.send",
      name: "Send enquiry proposals",
      module: "enquiry",
      description: "Send enquiry proposals and generate share links",
    },
    {
      key: "enquiry.proposals.delete",
      name: "Delete enquiry proposals",
      module: "enquiry",
      description: "Cancel or delete enquiry proposals",
    },
    {
      key: "enquiry.documents.view",
      name: "View enquiry documents",
      module: "enquiry",
      description: "View and download enquiry documents",
    },
    {
      key: "enquiry.documents.upload",
      name: "Upload enquiry documents",
      module: "enquiry",
      description: "Upload enquiry documents",
    },
    {
      key: "enquiry.documents.delete",
      name: "Delete enquiry documents",
      module: "enquiry",
      description: "Delete enquiry documents",
    },
  ];
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error("[Seed] failed", error);
    await prisma.$disconnect();
    process.exit(1);
  });
