"use client";
import type { ReactNode, RefObject } from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { strings } from "@/content/strings";

/**
 * Modal evidence view: a Sheet from the right on wide screens, a Drawer from the bottom on phones.
 * Both trap focus and close on Escape; focus goes back to the source chip (EvidenceContext).
 */
export function EvidenceOverlay({ open, onClose, title, side, returnFocus, children }: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  side: "right" | "bottom";
  returnFocus?: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const onOpenChange = (next: boolean) => {
    if (!next) onClose();
  };

  if (side === "right") {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="right" finalFocus={returnFocus} className="w-full gap-0 data-[side=right]:sm:max-w-lg">
          <SheetHeader className="border-b">
            <SheetTitle>{title}</SheetTitle>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto p-4 scrollbar-thin">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent finalFocus={returnFocus}>
        <DrawerHeader className="flex-row items-center justify-between pb-2 text-left">
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerClose render={<Button variant="ghost" size="icon-sm" aria-label={strings.evidence.close} />}>
            <XIcon />
          </DrawerClose>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-4 pt-2">{children}</div>
      </DrawerContent>
    </Drawer>
  );
}
