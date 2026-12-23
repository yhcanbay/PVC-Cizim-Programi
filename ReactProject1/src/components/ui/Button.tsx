import type { ComponentProps } from 'react';
import './ui.css';

interface ButtonProps extends ComponentProps<'button'> {
    variant?: 'primary' | 'success' | 'warning' | 'accent' | 'outline' | 'neutral' | 'card' | 'danger';
    size?: 'xs' | 'sm' | 'md';
}

export function Button({ variant = 'primary', size = 'md', className = '', ...props }: ButtonProps) {
    return <button type="button" className={`btn btn-${variant} btn-${size} ${className}`.trim()} {...props} />;
}
