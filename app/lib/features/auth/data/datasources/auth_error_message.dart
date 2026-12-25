import 'package:firebase_auth/firebase_auth.dart';
import 'package:google_sign_in/google_sign_in.dart';

/// What the person reads when signing in fails. The raw error goes to the log only.
String authErrorMessage(Object error) {
  final code = switch (error) {
    FirebaseAuthException(:final code) => code,
    GoogleSignInException(code: GoogleSignInExceptionCode.canceled) =>
      'popup-closed-by-user',
    _ => '',
  };
  return switch (code) {
    // One text for the three: never tell a stranger which emails have an account.
    'invalid-credential' ||
    'user-not-found' ||
    'wrong-password' => 'E-mail ou senha incorretos.',
    'invalid-email' => 'Esse e-mail não parece válido.',
    'email-already-in-use' =>
      'Já existe uma conta com esse e-mail. Toque em Entrar.',
    'weak-password' => 'Escolha uma senha mais forte, com 6 letras ou mais.',
    'network-request-failed' => 'Sem conexão. Confira a internet e tente.',
    'too-many-requests' => 'Muitas tentativas. Espere um pouco e tente.',
    'user-disabled' => 'Essa conta está desativada.',
    'popup-closed-by-user' => 'Login com Google cancelado.',
    _ => 'Não foi possível entrar agora. Tente de novo.',
  };
}
