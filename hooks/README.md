# Navigation Hooks

Custom hooks untuk mengelola navigation state dan active menu items.

## useNavigation

Hook untuk mendapatkan navigation items dengan active state berdasarkan current path.

### Usage

```tsx
import { useNavigation } from "@/hooks/use-navigation";

function Sidebar() {
  const { treeMenuItems, pathname } = useNavigation();

  return <NavMain items={treeMenuItems} />;
}
```

### Return Values

```typescript
{
  navigation: NavigationItem[];  // Navigation items dengan active state
  treeMenuItems: TreeMenuItem[]; // Tree menu items untuk sidebar
  pathname: string;              // Current pathname
}
```

### How It Works

1. **Auto-detects current path** menggunakan `usePathname()` dari Next.js
2. **Marks items as active** berdasarkan logic:
   - **Leaf items** (tanpa children): Exact match (`pathname === url`)
   - **Parent items** (dengan children): Path includes (`pathname.startsWith(url)`)
   - **Items tanpa URL**: Tidak pernah active

3. **Updates automatically** ketika path berubah (via `useMemo`)

### Example: Active States

```
Current path: /dashboard/documentation/tutorials/beginner/quick-start

Active items:
✓ Documentation (parent, path includes)
  ✓ Tutorials (parent, path includes)
    ✓ Beginner (parent, path includes)
      ✓ Quick Start (leaf, exact match) ← Highlighted
      ✗ Basic Concepts (leaf, no match)
```

## useIsPathActive

Helper hook untuk check apakah path tertentu active.

### Usage

```tsx
import { useIsPathActive } from "@/hooks/use-navigation";

function MenuItem({ url }) {
  const isActive = useIsPathActive(url);

  return (
    <div className={isActive ? "active" : ""}>
      Menu Item
    </div>
  );
}
```

### Parameters

- `path: string` - URL path untuk di-check

### Returns

`boolean` - `true` jika current path sama atau child dari path yang di-check

### Example

```typescript
// Current path: /dashboard/settings/profile

useIsPathActive("/dashboard/settings");         // true (parent)
useIsPathActive("/dashboard/settings/profile"); // true (exact)
useIsPathActive("/dashboard/settings/team");    // false (sibling)
useIsPathActive("/dashboard");                  // true (ancestor)
```

## Integration with Sidebar

### Before (Static)

```tsx
// app-sidebar.tsx
const navMain = transformToTreeMenuItems(navigation.flat());

export function AppSidebar() {
  return <NavMain items={navMain} />; // ❌ No active state
}
```

### After (Dynamic)

```tsx
// app-sidebar.tsx
import { useNavigation } from "@/hooks/use-navigation";

export function AppSidebar() {
  const { treeMenuItems } = useNavigation(); // ✓ Auto-updates active state

  return <NavMain items={treeMenuItems} />;
}
```

## Performance

- **Memoized**: Hanya re-compute ketika pathname berubah
- **Efficient**: Menggunakan `useMemo` untuk cache hasil
- **Client-side**: Hanya berjalan di browser (marked with `"use client"`)

## TypeScript Support

Fully typed dengan interfaces dari `@/lib/navigation-transformer`:

```typescript
import type { NavigationItem, TreeMenuItem } from "@/lib/navigation-transformer";
```

## Related

- [Navigation Transformer](../lib/navigation-transformer.ts) - Core transformation logic
- [Navigation Structure](../navigation/README.md) - Centralized navigation setup
- [Sidebar Components](../components/shared/sidebar/README.md) - UI components
