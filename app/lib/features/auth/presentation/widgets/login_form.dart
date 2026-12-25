import 'package:flutter/material.dart';

import 'login_field.dart';

typedef Credentials = void Function(String email, String password);

/// Email and password form: checks what was typed before calling the server.
class LoginForm extends StatefulWidget {
  const LoginForm({
    required this.busy,
    required this.onSignIn,
    required this.onSignUp,
    super.key,
  });

  /// A request is running: everything stays on screen, disabled.
  final bool busy;
  final Credentials onSignIn;
  final Credentials onSignUp;

  @override
  State<LoginForm> createState() => _LoginFormState();
}

class _LoginFormState extends State<LoginForm> {
  final _form = GlobalKey<FormState>();
  final _email = TextEditingController();
  final _password = TextEditingController();
  bool _hidden = true;

  @override
  void dispose() {
    _email.dispose();
    _password.dispose();
    super.dispose();
  }

  void _submit(Credentials send) {
    if (widget.busy || !_form.currentState!.validate()) return;
    send(_email.text.trim(), _password.text);
  }

  String? _checkEmail(String? value) =>
      RegExp(r'^\S+@\S+\.\S+$').hasMatch((value ?? '').trim())
      ? null
      : 'Digite um e-mail válido, como nome@exemplo.com';

  String? _checkPassword(String? value) =>
      (value ?? '').length >= 6 ? null : 'A senha tem pelo menos 6 caracteres';

  @override
  Widget build(BuildContext context) {
    const bold = TextStyle(fontWeight: FontWeight.bold);
    return Form(
      key: _form,
      child: AutofillGroup(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            LoginField(
              controller: _email,
              label: 'E-mail',
              enabled: !widget.busy,
              validator: _checkEmail,
              keyboardType: TextInputType.emailAddress,
              autofillHints: const [AutofillHints.email],
              textInputAction: TextInputAction.next,
            ),
            const SizedBox(height: 16),
            LoginField(
              controller: _password,
              label: 'Senha',
              enabled: !widget.busy,
              validator: _checkPassword,
              obscureText: _hidden,
              autofillHints: const [AutofillHints.password],
              textInputAction: TextInputAction.done,
              onSubmitted: () => _submit(widget.onSignIn),
              suffixIcon: IconButton(
                tooltip: _hidden ? 'Mostrar senha' : 'Esconder senha',
                color: Colors.white,
                icon: Icon(_hidden ? Icons.visibility : Icons.visibility_off),
                onPressed: () => setState(() => _hidden = !_hidden),
              ),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).primaryColor,
                  foregroundColor: Colors.white,
                  textStyle: bold,
                ),
                onPressed: widget.busy ? null : () => _submit(widget.onSignIn),
                child: widget.busy
                    ? const SizedBox.square(
                        dimension: 22,
                        child: CircularProgressIndicator(strokeWidth: 2.5),
                      )
                    : const Text('Entrar'),
              ),
            ),
            const SizedBox(height: 16),
            SizedBox(
              width: double.infinity,
              height: 50,
              child: OutlinedButton(
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.white,
                  side: const BorderSide(color: Colors.white),
                  textStyle: bold,
                ),
                onPressed: widget.busy ? null : () => _submit(widget.onSignUp),
                child: const Text('Criar conta'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
