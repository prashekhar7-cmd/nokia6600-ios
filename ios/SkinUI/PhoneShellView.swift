import SwiftUI

/// Authentic Nokia 6600 egg-shaped shell sized for iPhone 13 Pro Max (428×926 pt):
/// - Portrait: 176×208 LCD rendered at 352×416 pt (exact 6× physical pixels @3x!)
/// - Landscape: Full-height LCD flanked by split translucent game controls.
struct PhoneShellView: View {
    @ObservedObject var controller: EmulatorController
    let onOpenLibrary: () -> Void
    let onOpenSettings: () -> Void

    var body: some View {
        GeometryReader { geo in
            let isLandscape = geo.size.width > geo.size.height
            ZStack {
                backgroundBackdrop
                    .ignoresSafeArea()

                if isLandscape {
                    landscapeLayout(size: geo.size)
                } else {
                    portraitLayout(size: geo.size)
                }
            }
        }
    }

    private var backgroundBackdrop: some View {
        LinearGradient(
            colors: controller.shellStyle == .pearl
                ? [Color(red: 0.14, green: 0.16, blue: 0.21), Color(red: 0.08, green: 0.09, blue: 0.12)]
                : [Color(red: 0.08, green: 0.09, blue: 0.11), Color(red: 0.03, green: 0.04, blue: 0.05)],
            startPoint: .top,
            endPoint: .bottom
        )
    }

    private func portraitLayout(size: CGSize) -> some View {
        // Clamp to 352×416 pt on iPhone 13 Pro Max (428 pt wide) for exact 6× integer scaling.
        let lcdWidth = min(352, max(240, size.width - 76))
        let lcdHeight = lcdWidth * (208.0 / 176.0)

        return VStack(spacing: 6) {
            // Subtle top utility strip inside safe area
            HStack {
                Button(action: onOpenLibrary) {
                    Label("Library", systemImage: "square.grid.2x2")
                        .font(.caption.weight(.semibold))
                        .padding(.horizontal, 10)
                        .padding(.vertical, 5)
                        .background(.ultraThinMaterial, in: Capsule())
                }
                Spacer()
                Text(controller.activeCore.rawValue)
                    .font(.caption2.monospaced().weight(.semibold))
                    .foregroundColor(.white.opacity(0.75))
                Spacer()
                Button(action: onOpenSettings) {
                    Image(systemName: "gearshape.fill")
                        .font(.caption.weight(.semibold))
                        .padding(7)
                        .background(.ultraThinMaterial, in: Circle())
                }
            }
            .foregroundColor(.white)
            .padding(.horizontal, 16)

            // Nokia 6600 Egg Body
            VStack(spacing: 10) {
                // Earpiece + Branding
                VStack(spacing: 4) {
                    Capsule()
                        .fill(Color.black.opacity(0.75))
                        .frame(width: 62, height: 7)
                    Text("NOKIA")
                        .font(.system(size: 11, weight: .bold))
                        .tracking(3.5)
                        .foregroundColor(brandColor)
                }

                // Silver Frame + Metal 176×208 LCD
                ZStack {
                    RoundedRectangle(cornerRadius: 18)
                        .fill(bezelGradient)
                    LCDMetalView(
                        frameProvider: { controller.copyFramebuffer() },
                        showPixelGrid: controller.showPixelGrid,
                        targetFPS: controller.targetFPS
                    )
                    .frame(width: lcdWidth, height: lcdHeight)
                    .clipShape(RoundedRectangle(cornerRadius: 4))
                    .padding(6)
                    .background(Color.black.opacity(0.9), in: RoundedRectangle(cornerRadius: 8))
                    .padding(8)
                }
                .fixedSize()

                // Control Cluster (Soft Keys, Menu, Call, End, Clear, 5-Way Joystick)
                HStack(spacing: 10) {
                    VStack(spacing: 7) {
                        keyButton(.softLeft, label: "—", sub: nil, height: 32)
                        HStack(spacing: 6) {
                            keyButton(.menu, label: "⌘", sub: nil, height: 36)
                            keyButton(.call, label: "✆", sub: nil, height: 36, tint: .green)
                        }
                        keyButton(.edit, label: "✎", sub: nil, height: 28)
                    }
                    .frame(maxWidth: .infinity)

                    JoystickView(style: controller.shellStyle) { code, down in
                        controller.handleKey(code, isDown: down)
                    }

                    VStack(spacing: 7) {
                        keyButton(.softRight, label: "—", sub: nil, height: 32)
                        HStack(spacing: 6) {
                            keyButton(.end, label: "✕", sub: nil, height: 36, tint: .red)
                            keyButton(.clear, label: "C", sub: nil, height: 36)
                        }
                        keyButton(.camera, label: "CAM", sub: nil, height: 28)
                    }
                    .frame(maxWidth: .infinity)
                }

                // Classic 4×3 Numeric Keypad
                VStack(spacing: 8) {
                    HStack(spacing: 8) {
                        keyButton(.num1, label: "1", sub: "oo", height: 48)
                        keyButton(.num2, label: "2", sub: "ABC", height: 48)
                        keyButton(.num3, label: "3", sub: "DEF", height: 48)
                    }
                    HStack(spacing: 8) {
                        keyButton(.num4, label: "4", sub: "GHI", height: 48)
                        keyButton(.num5, label: "5", sub: "JKL", height: 48)
                        keyButton(.num6, label: "6", sub: "MNO", height: 48)
                    }
                    HStack(spacing: 8) {
                        keyButton(.num7, label: "7", sub: "PQRS", height: 48)
                        keyButton(.num8, label: "8", sub: "TUV", height: 48)
                        keyButton(.num9, label: "9", sub: "WXYZ", height: 48)
                    }
                    HStack(spacing: 8) {
                        keyButton(.star, label: "*", sub: "+", height: 48)
                        keyButton(.num0, label: "0", sub: "␣", height: 48)
                        keyButton(.hash, label: "#", sub: "⇧", height: 48)
                    }
                }
            }
            .padding(.horizontal, 14)
            .padding(.top, 12)
            .padding(.bottom, 18)
            .background(
                RoundedRectangle(cornerRadius: 46, style: .continuous)
                    .fill(bodyGradient)
                    .overlay(
                        RoundedRectangle(cornerRadius: 46, style: .continuous)
                            .stroke(Color.black.opacity(0.35), lineWidth: 2)
                    )
                    .shadow(color: .black.opacity(0.45), radius: 22, y: 12)
            )
            .padding(.horizontal, 10)

            Text(controller.statusMessage)
                .font(.caption2.monospaced())
                .foregroundColor(.white.opacity(0.65))
                .lineLimit(1)
        }
        .padding(.vertical, 4)
    }

    private func landscapeLayout(size: CGSize) -> some View {
        let lcdHeight = max(208, size.height - 24)
        let lcdWidth = lcdHeight * (176.0 / 208.0)

        return HStack(spacing: 16) {
            VStack(spacing: 14) {
                HStack(spacing: 10) {
                    keyButton(.softLeft, label: "L", sub: nil, height: 38)
                    keyButton(.menu, label: "⌘", sub: nil, height: 38)
                }
                JoystickView(style: controller.shellStyle) { code, down in
                    controller.handleKey(code, isDown: down)
                }
                HStack(spacing: 10) {
                    keyButton(.call, label: "✆", sub: nil, height: 38, tint: .green)
                    keyButton(.end, label: "✕", sub: nil, height: 38, tint: .red)
                }
            }
            .frame(maxWidth: 180)

            LCDMetalView(
                frameProvider: { controller.copyFramebuffer() },
                showPixelGrid: controller.showPixelGrid,
                targetFPS: controller.targetFPS
            )
            .frame(width: lcdWidth, height: lcdHeight)
            .clipShape(RoundedRectangle(cornerRadius: 6))
            .overlay(RoundedRectangle(cornerRadius: 6).stroke(Color.white.opacity(0.2), lineWidth: 2))

            VStack(spacing: 8) {
                HStack(spacing: 8) {
                    keyButton(.softRight, label: "R", sub: nil, height: 36)
                    keyButton(.clear, label: "C", sub: nil, height: 36)
                }
                HStack(spacing: 6) {
                    keyButton(.num1, label: "1", sub: nil, height: 40)
                    keyButton(.num2, label: "2", sub: nil, height: 40)
                    keyButton(.num3, label: "3", sub: nil, height: 40)
                }
                HStack(spacing: 6) {
                    keyButton(.num4, label: "4", sub: nil, height: 40)
                    keyButton(.num5, label: "5", sub: nil, height: 40)
                    keyButton(.num6, label: "6", sub: nil, height: 40)
                }
                HStack(spacing: 6) {
                    keyButton(.num7, label: "7", sub: nil, height: 40)
                    keyButton(.num8, label: "8", sub: nil, height: 40)
                    keyButton(.num9, label: "9", sub: nil, height: 40)
                }
                HStack(spacing: 6) {
                    keyButton(.star, label: "*", sub: nil, height: 40)
                    keyButton(.num0, label: "0", sub: nil, height: 40)
                    keyButton(.hash, label: "#", sub: nil, height: 40)
                }
            }
            .frame(maxWidth: 190)
        }
        .padding(.horizontal, 12)
    }

    private func keyButton(
        _ code: NokiaKeyCode,
        label: String,
        sub: String?,
        height: CGFloat,
        tint: Color? = nil
    ) -> some View {
        NokiaKeyButton(
            style: controller.shellStyle,
            label: label,
            sub: sub,
            height: height,
            tint: tint,
            onPressChanged: { down in controller.handleKey(code, isDown: down) }
        )
    }

    private var bodyGradient: LinearGradient {
        LinearGradient(
            colors: controller.shellStyle == .pearl
                ? [Color(red: 0.95, green: 0.93, blue: 0.89), Color(red: 0.78, green: 0.74, blue: 0.68)]
                : [Color(red: 0.30, green: 0.32, blue: 0.36), Color(red: 0.14, green: 0.16, blue: 0.19)],
            startPoint: .topLeading,
            endPoint: .bottomTrailing
        )
    }

    private var bezelGradient: LinearGradient {
        LinearGradient(
            colors: controller.shellStyle == .pearl
                ? [Color(white: 0.96), Color(white: 0.75)]
                : [Color(white: 0.42), Color(white: 0.20)],
            startPoint: .top,
            endPoint: .bottom
        )
    }

    private var brandColor: Color {
        controller.shellStyle == .pearl
            ? Color(red: 0.17, green: 0.21, blue: 0.28)
            : Color(white: 0.88)
    }
}

private struct NokiaKeyButton: View {
    let style: ShellStyle
    let label: String
    let sub: String?
    let height: CGFloat
    let tint: Color?
    let onPressChanged: (Bool) -> Void

    @State private var isPressed = false

    var body: some View {
        VStack(spacing: 1) {
            Text(label)
                .font(.system(size: height >= 46 ? 16 : 12, weight: .bold))
                .foregroundColor(tint ?? (style == .pearl ? Color(white: 0.14) : .white))
            if let sub {
                Text(sub)
                    .font(.system(size: 8.5, weight: .semibold))
                    .foregroundColor(style == .pearl ? Color(white: 0.40) : Color(white: 0.68))
            }
        }
        .frame(maxWidth: .infinity)
        .frame(height: height)
        .background(
            RoundedRectangle(cornerRadius: height >= 46 ? 14 : 10, style: .continuous)
                .fill(keyFill)
                .shadow(color: .black.opacity(isPressed ? 0.1 : 0.22), radius: isPressed ? 1 : 2, y: isPressed ? 0 : 2)
        )
        .overlay(
            RoundedRectangle(cornerRadius: height >= 46 ? 14 : 10, style: .continuous)
                .stroke(Color.black.opacity(0.25), lineWidth: 0.8)
        )
        .scaleEffect(isPressed ? 0.96 : 1.0)
        .gesture(
            DragGesture(minimumDistance: 0)
                .onChanged { _ in
                    if !isPressed {
                        isPressed = true
                        onPressChanged(true)
                    }
                }
                .onEnded { _ in
                    isPressed = false
                    onPressChanged(false)
                }
        )
    }

    private var keyFill: LinearGradient {
        if style == .pearl {
            return LinearGradient(
                colors: isPressed
                    ? [Color(white: 0.80), Color(white: 0.72)]
                    : [Color(white: 0.98), Color(red: 0.89, green: 0.87, blue: 0.82)],
                startPoint: .top,
                endPoint: .bottom
            )
        } else {
            return LinearGradient(
                colors: isPressed
                    ? [Color(white: 0.16), Color(white: 0.12)]
                    : [Color(white: 0.30), Color(white: 0.20)],
                startPoint: .top,
                endPoint: .bottom
            )
        }
    }
}
