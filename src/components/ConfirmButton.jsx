'use client';

import Button from '@/components/ui/Button';

export default function ConfirmButton({ children, message, variant = 'danger', size = 'sm', ...props }) {
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}
