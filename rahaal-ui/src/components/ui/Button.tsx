import { ButtonHTMLAttributes } from 'react';
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'soft' | 'ghost' | 'danger'; size?: 'lg' | 'md' | 'sm' };
export function Button({ variant = 'primary', size = 'md', className = '', type = 'button', ...rest }: Props) {
  const v = variant === 'primary' ? '' : variant;
  return <button type={type} className={`btn ${size === 'md' ? '' : size} ${v} ${className}`.trim()} {...rest} />;
}
