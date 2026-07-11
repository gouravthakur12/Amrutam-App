import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type ToastKind = 'success' | 'error' | 'info';

type ToastPayload = {
  title: string;
  message?: string;
  kind?: ToastKind;
};

type ToastState = {
  visible: boolean;
  title: string;
  message?: string;
  kind: ToastKind;
};

type ToastContextValue = {
  showToast: (payload: ToastPayload) => void;
  hideToast: () => void;
};

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const initialState: ToastState = {
  visible: false,
  title: '',
  message: '',
  kind: 'info',
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState>(initialState);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  const showToast = useCallback((payload: ToastPayload) => {
    setToast({
      visible: true,
      title: payload.title,
      message: payload.message,
      kind: payload.kind ?? 'info',
    });
  }, []);

  const value = useMemo(
    () => ({
      showToast,
      hideToast,
    }),
    [showToast, hideToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast.visible ? (
        <View pointerEvents="box-none" style={styles.viewport}>
          <Pressable
            accessibilityRole="button"
            onPress={hideToast}
            style={[styles.toast, toast.kind === 'error' ? styles.error : undefined]}>
            <Text style={styles.title}>{toast.title}</Text>
            {toast.message ? <Text style={styles.message}>{toast.message}</Text> : null}
          </Pressable>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }

  return context;
}

const styles = StyleSheet.create({
  viewport: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 24,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  toast: {
    width: '100%',
    borderRadius: 12,
    backgroundColor: '#102A43',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  error: {
    backgroundColor: '#8A1C1C',
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  message: {
    marginTop: 2,
    fontSize: 13,
    color: '#E8F0F7',
  },
});
