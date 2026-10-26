"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

// Thin wrapper around Radix's Dialog so every modal in the app gets a real
// focus trap, Escape-to-close, focus return to the trigger, and scroll lock
// for free, while keeping each popup's own CSS-module visual styles.
export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

interface DialogContentProps
  extends Omit<React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>, "title"> {
  /** Required accessible name for the dialog, read by screen readers. */
  title: string;
  /** Optional accessible description, read after the title. */
  description?: string;
  /**
   * The title/description are visually hidden by default (sr-only) since
   * most of our dialogs already show their own heading in `children` -
   * set false to render the title visibly via DialogPrimitive.Title instead.
   */
  visuallyHideTitle?: boolean;
  overlayClassName?: string;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      title,
      description,
      visuallyHideTitle = true,
      overlayClassName,
      className,
      children,
      ...props
    },
    ref
  ) => (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={overlayClassName} />
      <DialogPrimitive.Content ref={ref} className={className} {...props}>
        <DialogPrimitive.Title className={visuallyHideTitle ? "sr-only" : undefined}>
          {title}
        </DialogPrimitive.Title>
        {description && (
          <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description>
        )}
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
);
DialogContent.displayName = "DialogContent";
