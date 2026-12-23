# Nokia 6600 (`NHL-10`) Compatibility Matrix

Track tested apps and games as Phase 2 (Symbian S60v2 / EKA2L1) and Phase 3 (J2ME MIDP 2.0) come online.

| Title | Format | Core | Status | Notes |
| :--- | :--- | :--- | :--- | :--- |
| Nokia 6600 Built-in Menu | ROM | Symbian (EKA2L1) | Pending Phase 2 | Requires `NHL-10` ROM + `Z:` dump |
| Built-in Clock / Calc / Calendar | ROM | Symbian (EKA2L1) | Pending Phase 2 | |
| Built-in Camera (VGA) | ROM + Bridge | Symbian + AVFoundation | Pending Phase 4 | Uses live iPhone camera feed |
| Sample `.sis` utility | `.sis` | Symbian (EKA2L1) | Pending Phase 2 | JIT-less `dyncom` default |
| Sample N-Gage 1.0 game | `.blz` | Symbian (EKA2L1) | Pending Phase 4 | Auto-extract to `E:\System\Apps` |
| Classic MIDP 2.0 game | `.jar` | J2ME MIDP 2.0 | Pending Phase 3 | Separate core (EKA2L1 J2ME is S60v1 only) |
