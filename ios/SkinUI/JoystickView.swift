import SwiftUI

/// Authentic draggable + clickable Nokia 6600 5-way joystick with spring-back and haptics.
struct JoystickView: View {
    let style: ShellStyle
    let onKey: (NokiaKeyCode, Bool) -> Void

    @State private var offset: CGSize = .zero
    @State private var activeDirection: NokiaKeyCode? = nil
    @State private var didDrag = false

    private let outerSize: CGFloat = 74
    private let capSize: CGFloat = 44
    private let maxTravel: CGFloat = 15

    var body: some View {
        ZStack {
            Circle()
                .fill(
                    LinearGradient(
                        colors: style == .pearl
                            ? [Color(white: 0.92), Color(white: 0.66)]
                            : [Color(white: 0.40), Color(white: 0.16)],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                )
                .frame(width: outerSize, height: outerSize)
                .shadow(color: .black.opacity(0.32), radius: 3, y: 2)

            // Subtle directional chevrons
            Group {
                Image(systemName: "arrowtriangle.up.fill").offset(y: -27)
                Image(systemName: "arrowtriangle.down.fill").offset(y: 27)
                Image(systemName: "arrowtriangle.left.fill").offset(x: -27)
                Image(systemName: "arrowtriangle.right.fill").offset(x: 27)
            }
            .font(.system(size: 7))
            .foregroundColor(style == .pearl ? .black.opacity(0.35) : .white.opacity(0.45))

            Circle()
                .fill(
                    RadialGradient(
                        colors: style == .pearl
                            ? [.white, Color(white: 0.84), Color(white: 0.56)]
                            : [Color(white: 0.58), Color(white: 0.28), Color(white: 0.12)],
                        center: .init(x: 0.32, y: 0.3),
                        startRadius: 2,
                        endRadius: 28
                    )
                )
                .frame(width: capSize, height: capSize)
                .overlay(Circle().stroke(Color.black.opacity(0.22), lineWidth: 1))
                .shadow(color: .black.opacity(0.35), radius: 4, y: 3)
                .offset(offset)
        }
        .gesture(
            DragGesture(minimumDistance: 0)
                .onChanged { value in
                    let dx = value.translation.width
                    let dy = value.translation.height
                    let dist = hypot(dx, dy)
                    let scale = dist > maxTravel ? maxTravel / dist : 1.0
                    offset = CGSize(width: dx * scale, height: dy * scale)

                    if dist > 10 {
                        didDrag = true
                        let dir: NokiaKeyCode = abs(dx) > abs(dy)
                            ? (dx > 0 ? .right : .left)
                            : (dy > 0 ? .down : .up)
                        if dir != activeDirection {
                            if let prev = activeDirection { onKey(prev, false) }
                            activeDirection = dir
                            onKey(dir, true)
                        }
                    }
                }
                .onEnded { _ in
                    if let prev = activeDirection {
                        onKey(prev, false)
                    } else if !didDrag {
                        onKey(.ok, true)
                        DispatchQueue.main.asyncAfter(deadline: .now() + 0.06) {
                            onKey(.ok, false)
                        }
                    }
                    activeDirection = nil
                    didDrag = false
                    withAnimation(.spring(response: 0.22, dampingFraction: 0.65)) {
                        offset = .zero
                    }
                }
        )
        .accessibilityLabel("5-way joystick")
    }
}
