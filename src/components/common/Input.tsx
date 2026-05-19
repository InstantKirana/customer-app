import React, { forwardRef } from 'react';
import {
  View, TextInput, Text, StyleSheet, TouchableOpacity,
  TextInputProps, ViewStyle,
} from 'react-native';
import { Colors } from '../../constants/colors';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
}

const Input = forwardRef<TextInput, InputProps>(
  ({ label, error, hint, leftElement, rightElement, containerStyle, style, ...rest }, ref) => {
    return (
      <View style={[styles.wrapper, containerStyle]}>
        {label && <Text style={styles.label}>{label}</Text>}
        <View style={[styles.inputRow, error ? styles.inputError : styles.inputNormal]}>
          {leftElement && <View style={styles.leftEl}>{leftElement}</View>}
          <TextInput
            ref={ref}
            style={[styles.input, leftElement && styles.inputWithLeft, style]}
            placeholderTextColor={Colors.grey400}
            selectionColor={Colors.primary}
            {...rest}
          />
          {rightElement && <View style={styles.rightEl}>{rightElement}</View>}
        </View>
        {error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : hint ? (
          <Text style={styles.hint}>{hint}</Text>
        ) : null}
      </View>
    );
  },
);

Input.displayName = 'Input';
export default Input;

const styles = StyleSheet.create({
  wrapper: { gap: 6 },
  label: { fontSize: 14, fontWeight: '500', color: Colors.textPrimary },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1.5,
    backgroundColor: Colors.white,
    minHeight: 52,
    overflow: 'hidden',
  },
  inputNormal: { borderColor: Colors.border },
  inputError: { borderColor: Colors.error },
  input: { flex: 1, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: Colors.textPrimary },
  inputWithLeft: { paddingLeft: 4 },
  leftEl: { paddingLeft: 14 },
  rightEl: { paddingRight: 14 },
  errorText: { fontSize: 12, color: Colors.error },
  hint: { fontSize: 12, color: Colors.textTertiary },
});
