import 'package:flutter/material.dart';

/// Text field for the dark login card: the label stays visible while typing.
class LoginField extends StatelessWidget {
  const LoginField({
    required this.controller,
    required this.label,
    required this.enabled,
    required this.validator,
    required this.autofillHints,
    required this.textInputAction,
    this.keyboardType,
    this.obscureText = false,
    this.onSubmitted,
    this.suffixIcon,
    super.key,
  });

  final TextEditingController controller;
  final String label;
  final bool enabled;
  final FormFieldValidator<String> validator;
  final Iterable<String> autofillHints;
  final TextInputAction textInputAction;
  final TextInputType? keyboardType;
  final bool obscureText;
  final VoidCallback? onSubmitted;
  final Widget? suffixIcon;

  @override
  Widget build(BuildContext context) {
    const errorColor = Color(0xFFFFB4AB);
    OutlineInputBorder border([Color? color]) => OutlineInputBorder(
      borderRadius: BorderRadius.circular(12),
      borderSide: color == null
          ? BorderSide.none
          : BorderSide(color: color, width: 1.5),
    );
    return TextFormField(
      controller: controller,
      enabled: enabled,
      validator: validator,
      autovalidateMode: AutovalidateMode.onUnfocus,
      autofillHints: autofillHints,
      keyboardType: keyboardType,
      textInputAction: textInputAction,
      obscureText: obscureText,
      onFieldSubmitted: onSubmitted == null ? null : (_) => onSubmitted!(),
      style: const TextStyle(color: Colors.white),
      cursorColor: Colors.white,
      decoration: InputDecoration(
        labelText: label,
        labelStyle: const TextStyle(color: Colors.white),
        floatingLabelStyle: const TextStyle(color: Colors.white),
        errorStyle: const TextStyle(color: errorColor),
        errorMaxLines: 2,
        filled: true,
        fillColor: Colors.white.withValues(alpha: 0.1),
        border: border(),
        enabledBorder: border(Colors.white54),
        disabledBorder: border(),
        focusedBorder: border(Colors.white),
        errorBorder: border(errorColor),
        focusedErrorBorder: border(errorColor),
        suffixIcon: suffixIcon,
      ),
    );
  }
}
