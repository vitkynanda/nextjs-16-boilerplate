import { MenuItem } from "@/services/rbac-service";
import { navigation } from "@/navigation";
import {
  NAV_TYPE_COLLAPSE,
  NAV_TYPE_ITEM,
  NAV_TYPE_TITLE,
  NAV_TYPE_GROUP,
} from "@/constants/navigation";

export interface NavigationItem {
  title: string;
  transKey?: string;
  type: string;
  icon?: any;
  url?: string;
  childs?: NavigationItem[];
}

export interface MissingMenu {
  name: string;
  displayName: string;
  path?: string;
  icon?: string;
  order: number;
  parentId?: string;
  children?: MissingMenu[];
  type: string;
}

// Flatten navigation structure to compare with DB menus
function flattenNavigation(
  navItems: any[],
  parentPath: string = "",
  order: number = 0
): Map<string, MissingMenu> {
  const menuMap = new Map<string, MissingMenu>();
  let currentOrder = order;

  navItems.forEach((section) => {
    section.forEach((item: NavigationItem) => {
      if (item.type === NAV_TYPE_TITLE) {
        // Skip title items, they're just section headers
        return;
      }

      if (item.type === NAV_TYPE_COLLAPSE || item.type === NAV_TYPE_ITEM || item.type === NAV_TYPE_GROUP) {
        const menuKey = item.url || item.transKey || item.title;
        const menuName = item.transKey || item.url?.replace(/\//g, ".") || item.title.toLowerCase().replace(/\s+/g, ".");

        const menu: MissingMenu = {
          name: menuName,
          displayName: item.title,
          path: item.url,
          icon: item.icon?.name || undefined,
          order: currentOrder++,
          type: item.type,
        };

        menuMap.set(menuKey, menu);

        // Process children if exists
        if (item.childs && item.childs.length > 0) {
          const childrenMap = flattenNavigation(
            [item.childs],
            menuKey,
            0
          );

          // Add children to the menu
          menu.children = Array.from(childrenMap.values());

          // Also add children to the main map with parent reference
          childrenMap.forEach((child, childKey) => {
            menuMap.set(childKey, {
              ...child,
              parentId: menuKey,
            });
          });
        }
      }
    });
  });

  return menuMap;
}

// Compare navigation with DB menus and return missing ones
export function findMissingMenus(
  dbMenus: MenuItem[]
): MissingMenu[] {
  // Flatten navigation
  const navigationMap = flattenNavigation(navigation);
  console.log('🔍 Navigation Map:', Array.from(navigationMap.entries()).map(([k, v]) => ({
    key: k,
    name: v.name,
    path: v.path,
    parentId: v.parentId
  })));

  // Create maps of existing menu data from DB
  const dbMenuSet = new Set<string>();
  const dbMenuByPath = new Map<string, MenuItem>();

  const processDbMenu = (menu: MenuItem) => {
    dbMenuSet.add(menu.name);
    if (menu.path) {
      dbMenuSet.add(menu.path);
      dbMenuByPath.set(menu.path, menu);
    }
    if (menu.children) {
      menu.children.forEach(processDbMenu);
    }
  };
  dbMenus.forEach(processDbMenu);

  console.log('📊 DB Menu Set:', Array.from(dbMenuSet));

  // Find all missing menus
  const missingMenusList: MissingMenu[] = [];
  const missingSet = new Set<string>();

  navigationMap.forEach((menu, key) => {
    const existsInDb =
      dbMenuSet.has(key) ||
      dbMenuSet.has(menu.name) ||
      (menu.path && dbMenuSet.has(menu.path));

    if (!existsInDb) {
      console.log('❌ Missing:', { key, name: menu.name, path: menu.path });
      missingMenusList.push(menu);
      missingSet.add(menu.name);
      if (menu.path) missingSet.add(menu.path);
    }
  });

  console.log('🔎 Total missing menus found:', missingMenusList.length);

  // Build tree: show parent menus (even if they exist in DB) if they have missing children
  const result = buildDisplayTree(missingMenusList, navigationMap, dbMenuSet);
  console.log('🌳 Final tree result:', result);
  return result;
}

// Build display tree showing parent context for missing children
function buildDisplayTree(
  missingMenus: MissingMenu[],
  navigationMap: Map<string, MissingMenu>,
  dbMenuSet: Set<string>
): MissingMenu[] {
  const result: MissingMenu[] = [];
  const missingByName = new Map<string, MissingMenu>();

  // Index missing menus by name
  missingMenus.forEach(menu => {
    missingByName.set(menu.name, { ...menu, children: [] });
  });

  // For each missing menu, check if we need to show its parent
  const parentsToShow = new Set<string>();

  missingMenus.forEach(menu => {
    if (menu.parentId) {
      // This is a child menu, we might need to show parent for context
      parentsToShow.add(menu.parentId);
    }
  });

  // Process missing menus and build tree
  missingMenus.forEach(menu => {
    const menuCopy = missingByName.get(menu.name)!;

    // Build children array with only missing children
    if (menu.children) {
      menuCopy.children = menu.children
        .filter(child => missingByName.has(child.name))
        .map(child => missingByName.get(child.name)!)
        .filter(Boolean);
    }

    // Add to result if:
    // 1. It has no parent (root menu)
    // 2. Its parent exists in DB (we show missing children under existing parent)
    if (!menu.parentId) {
      result.push(menuCopy);
    } else {
      // Check if parent is in DB
      const parentKey = menu.parentId;
      const parentInNav = navigationMap.get(parentKey);

      if (parentInNav) {
        const parentExistsInDb =
          dbMenuSet.has(parentKey) ||
          dbMenuSet.has(parentInNav.name) ||
          (parentInNav.path && dbMenuSet.has(parentInNav.path));

        // If parent exists in DB and this menu doesn't have a missing parent
        if (parentExistsInDb && !missingByName.has(menu.parentId)) {
          result.push(menuCopy);
        }
      }
    }
  });

  return result;
}

// Build hierarchical tree from flat missing menus
export function buildMenuTree(menus: MissingMenu[]): MissingMenu[] {
  const menuMap = new Map<string, MissingMenu>();
  const rootMenus: MissingMenu[] = [];

  // First pass: create map
  menus.forEach((menu) => {
    menuMap.set(menu.name, { ...menu, children: [] });
  });

  // Second pass: build tree
  menus.forEach((menu) => {
    const menuItem = menuMap.get(menu.name)!;
    if (menu.parentId) {
      const parent = menuMap.get(menu.parentId);
      if (parent) {
        if (!parent.children) parent.children = [];
        parent.children.push(menuItem);
      } else {
        rootMenus.push(menuItem);
      }
    } else {
      rootMenus.push(menuItem);
    }
  });

  return rootMenus;
}

// Convert MissingMenu to format suitable for API
export function convertToMenuPayload(
  menu: MissingMenu,
  parentId?: string
): Partial<MenuItem> {
  return {
    name: menu.name,
    displayName: menu.displayName,
    path: menu.path,
    icon: menu.icon,
    order: menu.order,
    parentId: parentId,
    isActive: true,
    isExternal: false,
  };
}
