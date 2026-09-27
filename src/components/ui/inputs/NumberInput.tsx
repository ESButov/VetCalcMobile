import type { TextInputAndroidProps, TextInputIOSProps } from "react-native"

export type FieldProps = {
  label: string
}

export type TypedFieldProps = FieldProps &
  Omit<TextInputAndroidProps | TextInputIOSProps, 'type'>
