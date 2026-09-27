import { TextInputAndroidProps, TextInputIOSProps } from "react-native"

type FieldProps = {
  label: string
}

type TypedFieldProps = FieldProps &
  Omit<TextInputAndroidProps | TextInputIOSProps, 'type'>