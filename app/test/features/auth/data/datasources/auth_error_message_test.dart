import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_sign_in/google_sign_in.dart';
import 'package:my_academy/features/auth/data/datasources/auth_error_message.dart';

void main() {
  String firebase(String code) =>
      authErrorMessage(FirebaseAuthException(code: code, message: 'raw'));

  test('translates the codes a person can act on', () {
    expect(firebase('network-request-failed'), startsWith('Sem conexão'));
    expect(firebase('email-already-in-use'), contains('Já existe uma conta'));
    expect(firebase('weak-password'), contains('senha mais forte'));
  });

  test('does not reveal whether the email has an account', () {
    const same = 'E-mail ou senha incorretos.';
    expect(firebase('user-not-found'), same);
    expect(firebase('wrong-password'), same);
    expect(firebase('invalid-credential'), same);
  });

  test('never shows the raw error', () {
    const generic = 'Não foi possível entrar agora. Tente de novo.';
    expect(firebase('internal-error'), generic);
    expect(authErrorMessage(Exception('PlatformException(...)')), generic);
  });

  test('knows a cancelled Google login', () {
    expect(
      authErrorMessage(
        const GoogleSignInException(code: GoogleSignInExceptionCode.canceled),
      ),
      'Login com Google cancelado.',
    );
  });
}
