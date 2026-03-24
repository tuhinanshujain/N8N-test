import { Injectable } from "@nestjs/common";
import { EnquiryPrismaService } from "../../../../../common/prisma/enquiry-prisma.service";

@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: EnquiryPrismaService) {}

  async listPermissions(module?: string) {
    const permissions = await this.prisma.permission.findMany({
      where: module
        ? {
            OR: [{ module }, { key: { startsWith: `${module}.` } }],
          }
        : undefined,
      orderBy: [{ module: "asc" }, { name: "asc" }],
    });

    return permissions.map((permission) => ({
      key: permission.key,
      name: permission.name,
      module: permission.module,
      description: permission.description,
    }));
  }

  async getGroupedPermissions(module: string) {
    const permissions = await this.prisma.permission.findMany({
      where: {
        OR: [{ module }, { key: { startsWith: `${module}.` } }],
      },
      orderBy: [{ key: "asc" }],
    });

    const actions = new Set<string>();
    const sections = new Map<
      string,
      { sectionKey: string; label: string; allowedActions: Set<string>; permissionKeys: Record<string, string> }
    >();

    for (const permission of permissions) {
      const segments = permission.key.split(".");
      const prefix = segments[0];
      if (prefix !== module) {
        continue;
      }

      const action = segments.length >= 3 ? segments[segments.length - 1] : segments[1];
      const sectionKey =
        segments.length >= 3 ? segments.slice(1, segments.length - 1).join("_") : module;
      if (!sectionKey || !action) {
        continue;
      }

      actions.add(action);
      if (!sections.has(sectionKey)) {
        sections.set(sectionKey, {
          sectionKey,
          label: this.toLabel(sectionKey),
          allowedActions: new Set<string>(),
          permissionKeys: {},
        });
      }
      const entry = sections.get(sectionKey);
      if (!entry) {
        continue;
      }
      entry.allowedActions.add(action);
      entry.permissionKeys[action] = permission.key;
    }

    const actionList = Array.from(actions.values()).sort();
    const sectionList = Array.from(sections.values())
      .sort((a, b) => a.sectionKey.localeCompare(b.sectionKey))
      .map((section) => ({
        sectionKey: section.sectionKey,
        label: section.label,
        allowedActions: Array.from(section.allowedActions.values()).sort(),
        permissionKeys: section.permissionKeys,
      }));

    return {
      module,
      actions: actionList,
      sections: sectionList,
    };
  }

  private toLabel(value: string) {
    return value
      .split("_")
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : part))
      .join(" ");
  }
}
