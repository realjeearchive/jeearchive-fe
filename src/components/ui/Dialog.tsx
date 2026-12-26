"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";

// Thin wrapper around Radix's Dialog so every modal in the app gets a real
// focus trap, Escape-to-close, focus return to whatever opened it, and scroll lock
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
  /** Element to portal into instead of <body>, e.g. to stay inside a themed root. */
  container?: HTMLElement | null;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      title,
      description,
      visuallyHideTitle = true,
      overlayClassName,
      container,
      className,
      children,
      onOpenAutoFocus,
      onCloseAutoFocus,
      ...props
    },
    ref
  ) => {
    // Radix returns focus to a <DialogTrigger> on close, but most of our
    // popups are opened from state (open={...}) without one, so focus fell
    // to <body>. Remember what had focus when the popup opened and return
    // there instead.
    const returnFocusTo = React.useRef<HTMLElement | null>(null);

    return (
    <DialogPrimitive.Portal container={container}>
      {/* Content is nested inside the Overlay (a pattern Radix supports) to
          keep the original <div class="overlay"><div class="modal"> structure:
          every popup's CSS centres and stacks the modal via its overlay
          (fixed + flex + z-index), and the modal box has no positioning of
          its own. As siblings, the modal rendered off-centre behind its
          overlay. Clicking the overlay still counts as "outside". */}
      <DialogPrimitive.Overlay className={overlayClassName}>
        <DialogPrimitive.Content
          ref={ref}
          className={className}
          onOpenAutoFocus={(e) => {
            const active = document.activeElement;
            returnFocusTo.current = active instanceof HTMLElement && active !== document.body ? active : null;
            onOpenAutoFocus?.(e);
          }}
          onCloseAutoFocus={(e) => {
            onCloseAutoFocus?.(e);
            if (e.defaultPrevented) return;
            const el = returnFocusTo.current;
            returnFocusTo.current = null;
            if (el && el.isConnected) {
              e.preventDefault();
              el.focus();
            }
          }}
          {...props}
        >
          <DialogPrimitive.Title className={visuallyHideTitle ? "sr-only" : undefined}>
            {title}
          </DialogPrimitive.Title>
          {description && (
            <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description>
          )}
          {children}
        </DialogPrimitive.Content>
      </DialogPrimitive.Overlay>
    </DialogPrimitive.Portal>
    );
  }
);
DialogContent.displayName = "DialogContent";
