import React from 'react';

const Input = ({ type = 'text', placeholder, value, onChange, label, name, required = false, ...props }) => {
    return (
        <div style={{ marginBottom: '1rem', width: '100%', position: 'relative' }}>
            {label && (
                <label
                    htmlFor={name}
                    style={{
                        display: 'block',
                        marginBottom: '0.5rem',
                        fontWeight: 500,
                        fontSize: '0.9rem',
                        color: 'var(--color-text-muted)'
                    }}
                >
                    {label}
                </label>
            )}
            <input
                id={name}
                name={name}
                type={type}
                className="input-field"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                {...props}
            />
            {props.endAdornment && (
                <div
                    style={{
                        position: 'absolute',
                        right: '10px',
                        top: label ? '38px' : '50%', // Adjust top based on label presence
                        transform: label ? 'none' : 'translateY(-50%)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        color: 'var(--color-text-muted)'
                    }}
                >
                    {props.endAdornment}
                </div>
            )}
        </div>
    );
};

export default Input;
