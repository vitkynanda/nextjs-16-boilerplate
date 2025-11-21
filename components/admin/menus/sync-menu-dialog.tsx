"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rbacService, MenuItem } from "@/services/rbac-service";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RefreshCw, Folder, File, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { findMissingMenus, MissingMenu, convertToMenuPayload } from "@/lib/menu-sync-utils";

function MissingMenuTreeNode({
  node,
  level = 0,
}: {
  node: MissingMenu;
  level?: number;
}) {
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="select-none">
      <div
        className="flex items-center gap-2 rounded-md border p-2 bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800"
        style={{ marginLeft: `${level * 20}px` }}
      >
        {hasChildren ? (
          <Folder className="h-4 w-4 text-amber-600 flex-shrink-0" />
        ) : (
          <File className="h-4 w-4 text-amber-500 flex-shrink-0" />
        )}
        <span className="font-medium text-sm">{node.displayName}</span>
        <span className="text-xs text-muted-foreground">({node.name})</span>
        {node.path && (
          <Badge variant="outline" className="font-mono text-xs ml-2">
            {node.path}
          </Badge>
        )}
        {node.icon && (
          <Badge variant="secondary" className="text-xs">
            Icon: {node.icon}
          </Badge>
        )}
        <Badge variant="outline" className="ml-auto text-xs">
          Order: {node.order}
        </Badge>
      </div>
      {hasChildren && (
        <div className="mt-1 space-y-1">
          {node.children!.map((child, idx) => (
            <MissingMenuTreeNode key={`${child.name}-${idx}`} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export function SyncMenuDialog() {
  const [open, setOpen] = useState(false);
  const [missingMenus, setMissingMenus] = useState<MissingMenu[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const queryClient = useQueryClient();

  const { data: dbMenus } = useQuery({
    queryKey: ["menus-table"],
    queryFn: rbacService.getMenus,
    enabled: open,
  });

  // Scan for missing menus when dialog opens or DB menus change
  useEffect(() => {
    if (open && dbMenus) {
      setIsScanning(true);
      setTimeout(() => {
        const missing = findMissingMenus(dbMenus);
        setMissingMenus(missing);
        setIsScanning(false);
      }, 500); // Small delay for better UX
    }
  }, [open, dbMenus]);

  const { mutate: syncMenus, isPending: isSyncing } = useMutation({
    mutationFn: async (menus: MissingMenu[]) => {
      if (!dbMenus) return [];

      // Create a map to find DB parent by path or name
      const dbMenuMap = new Map<string, MenuItem>();
      const processDbMenu = (menu: MenuItem) => {
        dbMenuMap.set(menu.name, menu);
        if (menu.path) dbMenuMap.set(menu.path, menu);
        if (menu.children) {
          menu.children.forEach(processDbMenu);
        }
      };
      dbMenus.forEach(processDbMenu);

      // Recursive function to sync menu and its children
      const syncMenuRecursive = async (
        menu: MissingMenu,
        parentId?: string
      ): Promise<MenuItem> => {
        // If menu has parentId, try to find parent in DB first
        let resolvedParentId = parentId;
        if (menu.parentId && !parentId) {
          const dbParent = dbMenuMap.get(menu.parentId);
          if (dbParent) {
            resolvedParentId = dbParent.id;
          }
        }

        const payload = convertToMenuPayload(menu, resolvedParentId);
        const createdMenu = await rbacService.createMenu(payload);

        // Sync children if exists
        if (menu.children && menu.children.length > 0) {
          for (const child of menu.children) {
            await syncMenuRecursive(child, createdMenu.id);
          }
        }

        return createdMenu;
      };

      // Sync all root menus
      const results = [];
      for (const menu of menus) {
        const result = await syncMenuRecursive(menu);
        results.push(result);
      }

      return results;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menus-table"] });
      toast.success(`Successfully synced ${missingMenus.length} menu(s)`);
      setMissingMenus([]);
      setOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || "Failed to sync menus");
    },
  });

  const handleSync = () => {
    if (missingMenus.length > 0) {
      syncMenus(missingMenus);
    }
  };

  const handleRescan = () => {
    if (dbMenus) {
      setIsScanning(true);
      setTimeout(() => {
        const missing = findMissingMenus(dbMenus);
        setMissingMenus(missing);
        setIsScanning(false);
        toast.info(`Found ${missing.length} missing menu(s)`);
      }, 500);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <RefreshCw className="mr-2 h-4 w-4" />
          Sync Navigation
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5" />
            Sync Navigation Menus
          </DialogTitle>
          <DialogDescription>
            Compare navigation structure with database menus and sync missing items.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {isScanning ? (
            <div className="flex items-center justify-center h-40">
              <div className="flex flex-col items-center gap-3">
                <RefreshCw className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Scanning navigation structure...
                </p>
              </div>
            </div>
          ) : missingMenus.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-3">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
              <div className="text-center">
                <h4 className="font-semibold text-lg">All menus are synced!</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Navigation structure matches the database.
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleRescan}>
                <RefreshCw className="mr-2 h-3 w-3" />
                Rescan
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-500" />
                  <h4 className="font-semibold">
                    Found {missingMenus.length} missing menu(s)
                  </h4>
                </div>
                <Button variant="ghost" size="sm" onClick={handleRescan}>
                  <RefreshCw className="mr-2 h-3 w-3" />
                  Rescan
                </Button>
              </div>

              <ScrollArea className="h-[400px] rounded-md border p-4">
                <div className="space-y-2">
                  {missingMenus.map((menu, idx) => (
                    <MissingMenuTreeNode key={`${menu.name}-${idx}`} node={menu} />
                  ))}
                </div>
              </ScrollArea>

              <div className="bg-muted/50 rounded-lg p-3">
                <p className="text-sm text-muted-foreground">
                  <strong>Note:</strong> Syncing will create these menus in the
                  database with their hierarchical structure preserved. All menus
                  will be created as active by default.
                </p>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          {missingMenus.length > 0 && (
            <Button onClick={handleSync} disabled={isSyncing}>
              {isSyncing ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  Sync {missingMenus.length} Menu(s)
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
