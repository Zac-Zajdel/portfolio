import { type ReactNode, useEffect, useRef } from 'react';

type DialogProps = {
  label: string;
  className?: string;
  /** Fills the screen, so the page behind it is hidden. */
  cover?: boolean;
  onClose: () => void;
  children: ReactNode;
};

/**
 * A native modal dialog that is open for as long as it is rendered.
 * Focus starts on the element with `data-autofocus`, if there is one.
 */
export function Dialog({
  label,
  className,
  cover,
  onClose,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    // Unmounting removes the element without returning focus, so do it here.
    const opener = document.activeElement;
    dialog?.showModal();
    // showModal() focuses the first control, which isn't always the useful one.
    dialog?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, []);

  return (
    // Escape is the keyboard equivalent of clicking the backdrop.
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions, react-doctor/no-noninteractive-element-interactions
    <dialog
      ref={ref}
      aria-label={label}
      data-cover={cover || undefined}
      className={className}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {children}
    </dialog>
  );
}
