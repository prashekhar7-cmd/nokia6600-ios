import Foundation

/// Unified Nokia 6600 hardware key representation mapping cleanly to both
/// Symbian OS 7.0s (EStdKey*) scan codes and J2ME MIDP key codes.
enum NokiaKeyCode: String, CaseIterable, Sendable {
    case softLeft, softRight
    case call, end, menu, edit, clear, camera
    case up, down, left, right, ok
    case num0, num1, num2, num3, num4, num5, num6, num7, num8, num9
    case star, hash

    /// Symbian OS TStdScanCode values (from e32keys.h) used by EKA2L1.
    var symbianScanCode: Int32 {
        switch self {
        case .softLeft:  return 164  // EStdKeyDevice0
        case .softRight: return 165  // EStdKeyDevice1
        case .call:      return 196  // EStdKeyYes
        case .end:       return 197  // EStdKeyNo
        case .menu:      return 180  // EStdKeyApplication0
        case .edit:      return 18   // EStdKeyLeftShift (Pencil/ABC)
        case .clear:     return 1    // EStdKeyBackspace
        case .camera:    return 226  // EStdKeyDevice7 / Camera
        case .up:        return 16   // EStdKeyUpArrow
        case .down:      return 17   // EStdKeyDownArrow
        case .left:      return 14   // EStdKeyLeftArrow
        case .right:     return 15   // EStdKeyRightArrow
        case .ok:        return 167  // EStdKeyDevice3
        case .num0:      return 48   // '0'
        case .num1:      return 49
        case .num2:      return 50
        case .num3:      return 51
        case .num4:      return 52
        case .num5:      return 53
        case .num6:      return 54
        case .num7:      return 55
        case .num8:      return 56
        case .num9:      return 57
        case .star:      return 133  // EStdKeyNkpAsterisk
        case .hash:      return 127  // EStdKeyHash
        }
    }

    /// Standard Nokia / J2ME MIDP Canvas key codes for Phase 3 .jar support.
    var j2meKeyCode: Int32 {
        switch self {
        case .softLeft:  return -6
        case .softRight: return -7
        case .call:      return -10
        case .end:       return -11
        case .up:        return -1
        case .down:      return -2
        case .left:      return -3
        case .right:     return -4
        case .ok:        return -5
        case .clear:     return -8
        case .num0:      return 48
        case .num1:      return 49
        case .num2:      return 50
        case .num3:      return 51
        case .num4:      return 52
        case .num5:      return 53
        case .num6:      return 54
        case .num7:      return 55
        case .num8:      return 56
        case .num9:      return 57
        case .star:      return 42
        case .hash:      return 35
        default:         return 0
        }
    }
}

enum ShellStyle: String, CaseIterable, Identifiable {
    case pearl = "Pearl White"
    case graphite = "Graphite"
    var id: String { rawValue }
}

enum CPUBackendMode: String, CaseIterable, Identifiable {
    case interpreter = "dyncom (JIT-less)"
    case jit = "Dynarmic (JIT)"
    var id: String { rawValue }
}

enum ActiveCoreKind: String {
    case symbian = "Symbian S60v2"
    case j2me = "J2ME MIDP 2.0"
}
