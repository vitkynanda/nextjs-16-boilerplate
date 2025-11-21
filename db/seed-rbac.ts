import "dotenv/config";
import { db } from "./index";
import { role, permission, rolePermission, menuItem, menuRole } from "./schema";
import { nanoid } from "nanoid";

// ==================== Seed Data ====================

const roles = [
  {
    id: nanoid(),
    name: "admin",
    displayName: "Administrator",
    description: "Full system access with all permissions",
    isSystem: true,
  },
  {
    id: nanoid(),
    name: "manager",
    displayName: "Manager",
    description: "Manage users and content",
    isSystem: true,
  },
  {
    id: nanoid(),
    name: "editor",
    displayName: "Editor",
    description: "Create and edit content",
    isSystem: true,
  },
  {
    id: nanoid(),
    name: "viewer",
    displayName: "Viewer",
    description: "Read-only access",
    isSystem: true,
  },
  {
    id: nanoid(),
    name: "user",
    displayName: "User",
    description: "Basic user access",
    isSystem: true,
  },
];

const permissions = [
  // User permissions
  {
    id: nanoid(),
    name: "users.create",
    displayName: "Create Users",
    description: "Create new users",
    resource: "users",
    action: "create",
  },
  {
    id: nanoid(),
    name: "users.read",
    displayName: "Read Users",
    description: "View user information",
    resource: "users",
    action: "read",
  },
  {
    id: nanoid(),
    name: "users.update",
    displayName: "Update Users",
    description: "Update user information",
    resource: "users",
    action: "update",
  },
  {
    id: nanoid(),
    name: "users.delete",
    displayName: "Delete Users",
    description: "Delete users",
    resource: "users",
    action: "delete",
  },

  // Role permissions
  {
    id: nanoid(),
    name: "roles.create",
    displayName: "Create Roles",
    description: "Create new roles",
    resource: "roles",
    action: "create",
  },
  {
    id: nanoid(),
    name: "roles.read",
    displayName: "Read Roles",
    description: "View role information",
    resource: "roles",
    action: "read",
  },
  {
    id: nanoid(),
    name: "roles.update",
    displayName: "Update Roles",
    description: "Update role information",
    resource: "roles",
    action: "update",
  },
  {
    id: nanoid(),
    name: "roles.delete",
    displayName: "Delete Roles",
    description: "Delete roles",
    resource: "roles",
    action: "delete",
  },

  // Permission permissions
  {
    id: nanoid(),
    name: "permissions.create",
    displayName: "Create Permissions",
    description: "Create new permissions",
    resource: "permissions",
    action: "create",
  },
  {
    id: nanoid(),
    name: "permissions.read",
    displayName: "Read Permissions",
    description: "View permission information",
    resource: "permissions",
    action: "read",
  },
  {
    id: nanoid(),
    name: "permissions.update",
    displayName: "Update Permissions",
    description: "Update permission information",
    resource: "permissions",
    action: "update",
  },
  {
    id: nanoid(),
    name: "permissions.delete",
    displayName: "Delete Permissions",
    description: "Delete permissions",
    resource: "permissions",
    action: "delete",
  },

  // Playground permissions
  {
    id: nanoid(),
    name: "playground.view",
    displayName: "View Playground",
    description: "Access playground",
    resource: "playground",
    action: "view",
  },
  {
    id: nanoid(),
    name: "playground.history",
    displayName: "View History",
    description: "View playground history",
    resource: "playground",
    action: "history",
  },
  {
    id: nanoid(),
    name: "playground.starred",
    displayName: "View Starred",
    description: "View starred items",
    resource: "playground",
    action: "starred",
  },
  {
    id: nanoid(),
    name: "playground.settings",
    displayName: "Manage Settings",
    description: "Manage playground settings",
    resource: "playground",
    action: "settings",
  },

  // Dashboard permissions
  {
    id: nanoid(),
    name: "dashboard.view",
    displayName: "View Dashboard",
    description: "Access dashboard",
    resource: "dashboard",
    action: "view",
  },
];

// Menu items - disesuaikan dengan struktur existing navigation
const platformTitle = {
  id: nanoid(),
  name: "platform-title",
  displayName: "Platform",
  description: "Platform section",
  path: null,
  icon: null,
  order: 1,
  parentId: null,
  isActive: true,
  isExternal: false,
  metadata: { type: "NAV_TYPE_TITLE", transKey: "navigation.platform" },
};

const playground = {
  id: nanoid(),
  name: "playground",
  displayName: "Playground",
  description: "Playground section",
  path: "/dashboard/playground",
  icon: "SquareTerminal",
  order: 2,
  parentId: null,
  isActive: true,
  isExternal: false,
  metadata: {
    type: "NAV_TYPE_COLLAPSE",
    transKey: "navigation.playground.playground",
  },
};

const playgroundHistory = {
  id: nanoid(),
  name: "playground-history",
  displayName: "History",
  description: "Playground history",
  path: "/dashboard/playground/history",
  icon: null,
  order: 1,
  parentId: playground.id,
  isActive: true,
  isExternal: false,
  metadata: {
    type: "NAV_TYPE_ITEM",
    transKey: "navigation.playground.history",
  },
};

const playgroundStarred = {
  id: nanoid(),
  name: "playground-starred",
  displayName: "Starred",
  description: "Starred items",
  path: "/dashboard/playground/starred",
  icon: null,
  order: 2,
  parentId: playground.id,
  isActive: true,
  isExternal: false,
  metadata: {
    type: "NAV_TYPE_COLLAPSE",
    transKey: "navigation.playground.starred.starred",
  },
};

const playgroundStarredTest = {
  id: nanoid(),
  name: "playground-starred-test",
  displayName: "Test",
  description: "Test page",
  path: "/dashboard/playground/starred/test",
  icon: null,
  order: 1,
  parentId: playgroundStarred.id,
  isActive: true,
  isExternal: false,
  metadata: {
    type: "NAV_TYPE_ITEM",
    transKey: "navigation.playground.starred.test",
  },
};

const playgroundSettings = {
  id: nanoid(),
  name: "playground-settings",
  displayName: "Settings",
  description: "Playground settings",
  path: "/dashboard/playground/settings",
  icon: null,
  order: 3,
  parentId: playground.id,
  isActive: true,
  isExternal: false,
  metadata: {
    type: "NAV_TYPE_ITEM",
    transKey: "navigation.playground.settings",
  },
};

// Admin section
const adminTitle = {
  id: nanoid(),
  name: "admin-title",
  displayName: "Administration",
  description: "Administration section",
  path: null,
  icon: null,
  order: 10,
  parentId: null,
  isActive: true,
  isExternal: false,
  metadata: { type: "NAV_TYPE_TITLE", transKey: "navigation.administration" },
};

const adminPanel = {
  id: nanoid(),
  name: "admin",
  displayName: "Admin Panel",
  description: "System administration",
  path: "/dashboard/admin",
  icon: "Settings",
  order: 11,
  parentId: null,
  isActive: true,
  isExternal: false,
  metadata: { type: "NAV_TYPE_COLLAPSE", transKey: "navigation.admin.admin" },
};

const adminUsers = {
  id: nanoid(),
  name: "admin-users",
  displayName: "Users",
  description: "User management",
  path: "/dashboard/admin/users",
  icon: null,
  order: 1,
  parentId: adminPanel.id,
  isActive: true,
  isExternal: false,
  metadata: { type: "NAV_TYPE_ITEM", transKey: "navigation.admin.users" },
};

const adminRoles = {
  id: nanoid(),
  name: "admin-roles",
  displayName: "Roles",
  description: "Role management",
  path: "/dashboard/admin/roles",
  icon: null,
  order: 2,
  parentId: adminPanel.id,
  isActive: true,
  isExternal: false,
  metadata: { type: "NAV_TYPE_ITEM", transKey: "navigation.admin.roles" },
};

const adminPermissions = {
  id: nanoid(),
  name: "admin-permissions",
  displayName: "Permissions",
  description: "Permission management",
  path: "/dashboard/admin/permissions",
  icon: null,
  order: 3,
  parentId: adminPanel.id,
  isActive: true,
  isExternal: false,
  metadata: { type: "NAV_TYPE_ITEM", transKey: "navigation.admin.permissions" },
};

const adminMenus = {
  id: nanoid(),
  name: "admin-menus",
  displayName: "Menus",
  description: "Menu management",
  path: "/dashboard/admin/menus",
  icon: null,
  order: 4,
  parentId: adminPanel.id,
  isActive: true,
  isExternal: false,
  metadata: { type: "NAV_TYPE_ITEM", transKey: "navigation.admin.menus" },
};

const menus = [
  platformTitle,
  playground,
  playgroundHistory,
  playgroundStarred,
  playgroundStarredTest,
  playgroundSettings,
  adminTitle,
  adminPanel,
  adminUsers,
  adminRoles,
  adminPermissions,
  adminMenus,
];

// ==================== Role-Permission Mapping ====================

const rolePermissionMapping = {
  admin: [
    // All permissions
    ...permissions.map((p) => p.name),
  ],
  manager: [
    "users.read",
    "users.update",
    "roles.read",
    "permissions.read",
    "playground.view",
    "playground.history",
    "playground.starred",
    "dashboard.view",
  ],
  editor: [
    "users.read",
    "playground.view",
    "playground.history",
    "playground.starred",
    "dashboard.view",
  ],
  viewer: ["playground.view", "playground.history", "dashboard.view"],
  user: ["playground.view", "dashboard.view"],
};

// ==================== Role-Menu Mapping ====================

const roleMenuMapping = {
  admin: [
    "platform-title",
    "playground",
    "playground-history",
    "playground-starred",
    "playground-starred-test",
    "playground-settings",
    "admin-title",
    "admin",
    "admin-users",
    "admin-roles",
    "admin-permissions",
    "admin-menus",
  ],
  manager: [
    "platform-title",
    "playground",
    "playground-history",
    "playground-starred",
    "playground-starred-test",
    "playground-settings",
    "admin-title",
    "admin",
    "admin-users",
  ],
  editor: [
    "platform-title",
    "playground",
    "playground-history",
    "playground-starred",
    "playground-starred-test",
  ],
  viewer: ["platform-title", "playground", "playground-history"],
  user: ["platform-title", "playground"],
};

// ==================== Seed Function ====================

async function seed() {
  console.log("🌱 Starting RBAC seed...");

  try {
    // Insert roles
    console.log("📝 Inserting roles...");
    await db.insert(role).values(roles).onConflictDoNothing();
    console.log(`✅ Inserted ${roles.length} roles`);

    // Insert permissions
    console.log("📝 Inserting permissions...");
    await db.insert(permission).values(permissions).onConflictDoNothing();
    console.log(`✅ Inserted ${permissions.length} permissions`);

    // Insert menus
    console.log("📝 Inserting menus...");
    await db.insert(menuItem).values(menus).onConflictDoNothing();
    console.log(`✅ Inserted ${menus.length} menu items`);

    // Assign permissions to roles
    console.log("📝 Assigning permissions to roles...");
    const rolePermissionData: { roleId: string; permissionId: string }[] = [];
    for (const [roleName, permNames] of Object.entries(rolePermissionMapping)) {
      const roleData = roles.find((r) => r.name === roleName);
      if (!roleData) continue;

      for (const permName of permNames) {
        const permData = permissions.find((p) => p.name === permName);
        if (!permData) continue;

        rolePermissionData.push({
          roleId: roleData.id,
          permissionId: permData.id,
        });
      }
    }
    if (rolePermissionData.length > 0) {
      await db
        .insert(rolePermission)
        .values(rolePermissionData)
        .onConflictDoNothing();
    }
    console.log(
      `✅ Assigned ${rolePermissionData.length} permissions to roles`
    );

    // Assign menus to roles
    console.log("📝 Assigning menus to roles...");
    const menuRoleData: { roleId: string; menuId: string }[] = [];
    for (const [roleName, menuNames] of Object.entries(roleMenuMapping)) {
      const roleData = roles.find((r) => r.name === roleName);
      if (!roleData) continue;

      for (const menuName of menuNames) {
        const menuData = menus.find((m) => m.name === menuName);
        if (!menuData) continue;

        menuRoleData.push({
          roleId: roleData.id,
          menuId: menuData.id,
        });
      }
    }
    if (menuRoleData.length > 0) {
      await db.insert(menuRole).values(menuRoleData).onConflictDoNothing();
    }
    console.log(`✅ Assigned ${menuRoleData.length} menus to roles`);

    console.log("🎉 RBAC seed completed successfully!");
  } catch (error) {
    console.error("❌ Error seeding RBAC data:", error);
    throw error;
  }
}

// Run seed
seed()
  .then(() => {
    console.log("✅ Seed completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  });
