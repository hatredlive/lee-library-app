import React, { ReactNode } from 'react';

interface InputFieldProps {
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  icon?: ReactNode;
  onIconClick?: () => void;
  disabled?: boolean;
  name?: string;
  autoComplete?: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function InputField({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  icon,
  onIconClick,
  disabled,
  name,
  autoComplete,
  className,
  style,
}: InputFieldProps) {
  const hasError = !!error;
  const isFilled = value.length > 0;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        padding: '0px',
        gap: '6px',
        width: '100%',
        height: 'auto',
        maxWidth: '529px',
        backgroundColor: '#FFFFFF',
        ...style,
      }}
      className={className}
    >
      {/* Label */}
      <label
        style={{
          width: '100%',
          fontFamily: 'quicksand',
          fontSize: '14px',
          fontWeight: '700',
          lineHeight: '20px',
          letterSpacing: '-0.02em',
          color: '#0A0D12',
          flexShrink: 0,
        }}
      >
        {label}
      </label>

      {/* Input Container */}
      <div
        style={{
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          padding: '8px 16px',
          gap: '8px',
          width: '100%',
          minHeight: '48px',
          border: hasError
            ? '1px solid #EF4444'
            : isFilled
              ? '1px solid #1C65DA'
              : '1px solid #D5D7DA',
          borderRadius: '12px',
          backgroundColor: hasError ? '#FEF2F2' : '#FFFFFF',
          transition: 'all 0.2s ease',
        }}
      >
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          autoComplete={autoComplete}
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            fontFamily: 'Red Hat Display',
            fontWeight: '400',
            fontSize: '14px',
            lineHeight: '28px',
            height: '28px',
            backgroundColor: 'transparent',
            color: hasError ? '#DC2626' : isFilled ? '#0A0D12' : '#9CA3AF',
            padding: '0',
            margin: '0',
          }}
        />

        {/* Icon */}
        {icon && (
          <button
            type="button"
            onClick={onIconClick}
            disabled={disabled}
            style={{
              width: '20px',
              height: '20px',
              padding: '0',
              border: 'none',
              backgroundColor: 'transparent',
              cursor: disabled ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              color: '#0A0D12',
            }}
          >
            {icon}
          </button>
        )}
      </div>

      {/* Error Message */}
      {hasError && (
        <p
          style={{
            fontFamily: 'quicksand',
            fontSize: '12px',
            fontWeight: '400',
            marginTop: '6px',
            letterSpacing: '-0.02em',
            color: '#EF4444',
            lineHeight: '16px',
            display: 'block',
            whiteSpace: 'normal',
          }}
        >
          {error}
        </p>
      )}
    </div>
  );
}
