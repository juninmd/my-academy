import 'package:flutter/foundation.dart';

/// True while a request is waiting on a server that is likely starting up
/// (free hosting stops it when idle). The app shows a banner meanwhile.
final ValueNotifier<bool> serverWaking = ValueNotifier<bool>(false);
