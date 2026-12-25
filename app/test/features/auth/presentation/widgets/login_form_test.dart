import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:my_academy/features/auth/presentation/widgets/login_form.dart';

void main() {
  late List<String> sent;

  Future<void> pump(WidgetTester tester, {bool busy = false}) {
    sent = [];
    return tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: LoginForm(
            busy: busy,
            onSignIn: (email, password) => sent.add('in $email $password'),
            onSignUp: (email, password) => sent.add('up $email $password'),
          ),
        ),
      ),
    );
  }

  final email = find.widgetWithText(TextFormField, 'E-mail');
  final password = find.widgetWithText(TextFormField, 'Senha');

  testWidgets('explains what is wrong instead of calling the server', (
    tester,
  ) async {
    await pump(tester);
    await tester.enterText(email, 'a@b');
    await tester.enterText(password, '1');
    await tester.tap(find.text('Entrar'));
    await tester.pump();

    expect(sent, isEmpty);
    expect(find.textContaining('Digite um e-mail válido'), findsOneWidget);
    expect(find.text('A senha tem pelo menos 6 caracteres'), findsOneWidget);
  });

  testWidgets('Enter on the password signs in', (tester) async {
    await pump(tester);
    await tester.enterText(email, ' ana@exemplo.com ');
    await tester.enterText(password, 'segredo');
    await tester.testTextInput.receiveAction(TextInputAction.done);
    expect(sent, ['in ana@exemplo.com segredo']);

    await tester.tap(find.text('Criar conta'));
    expect(sent.last, 'up ana@exemplo.com segredo');
  });

  testWidgets('keeps the label visible while typing', (tester) async {
    await pump(tester);
    await tester.enterText(email, 'ana@exemplo.com');
    await tester.pumpAndSettle();
    final label = tester.getTopLeft(find.text('E-mail'));
    final typed = tester.getTopLeft(find.text('ana@exemplo.com'));
    expect(label.dy, lessThan(typed.dy));
  });

  testWidgets('shows and hides the password', (tester) async {
    await pump(tester);
    bool hidden() => tester
        .widget<EditableText>(
          find.descendant(of: password, matching: find.byType(EditableText)),
        )
        .obscureText;
    expect(hidden(), isTrue);
    await tester.tap(find.byTooltip('Mostrar senha'));
    await tester.pump();
    expect(hidden(), isFalse);
    expect(find.byTooltip('Esconder senha'), findsOneWidget);
  });

  testWidgets('is disabled while a request runs', (tester) async {
    await pump(tester, busy: true);
    expect(find.text('Entrar'), findsNothing);
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
    await tester.tap(find.text('Criar conta'), warnIfMissed: false);
    expect(sent, isEmpty);
  });
}
