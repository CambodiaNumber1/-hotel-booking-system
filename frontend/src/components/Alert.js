/**
 * Alert Component for success/error messages
 */

import React, { useEffect, useState } from 'react';
import '../styles/alert.css';

const Alert = ({ message, type = 'info', onClose, duration = 5000 }) => {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        if (!message) {
            setVisible(false);
            return;
        }

        const timer = setTimeout(() => {
            setVisible(false);
            onClose?.();
        }, duration);

        return () => clearTimeout(timer);
    }, [message, duration, onClose]);

    if (!visible || !message) return null;

    return (
        <div className={`alert alert-${type}`}>
            <span className="alert-message">{message}</span>
            <button
                className="alert-close"
                onClick={() => {
                    setVisible(false);
                    onClose?.();
                }}
            >
                ✕
            </button>
        </div>
    );
};

export default Alert;
