import SwiftUI
import MetalKit

struct LCDUniforms {
    var gridStrength: Float
    var scanlineAlpha: Float
    var lcdWidth: Float
    var lcdHeight: Float
}

/// Renders the Nokia 6600 native 176×208 RGBA8888 framebuffer via Metal.
/// On iPhone 13 Pro Max (1284×2778 @3x), 352×416 pt renders at exact 6× integer pixels.
struct LCDMetalView: UIViewRepresentable {
    let frameProvider: () -> [UInt8]
    let showPixelGrid: Bool
    let targetFPS: Int

    func makeCoordinator() -> Coordinator {
        Coordinator(frameProvider: frameProvider, showPixelGrid: showPixelGrid)
    }

    func makeUIView(context: Context) -> MTKView {
        let mtk = MTKView()
        mtk.device = MTLCreateSystemDefaultDevice()
        mtk.delegate = context.coordinator
        mtk.preferredFramesPerSecond = targetFPS
        mtk.framebufferOnly = true
        mtk.enableSetNeedsDisplay = false
        mtk.isPaused = false
        mtk.colorPixelFormat = .bgra8Unorm
        mtk.clearColor = MTLClearColor(red: 0.05, green: 0.08, blue: 0.14, alpha: 1.0)
        if let device = mtk.device {
            context.coordinator.setup(device: device)
        }
        return mtk
    }

    func updateUIView(_ uiView: MTKView, context: Context) {
        context.coordinator.showPixelGrid = showPixelGrid
        context.coordinator.frameProvider = frameProvider
        if uiView.preferredFramesPerSecond != targetFPS {
            uiView.preferredFramesPerSecond = targetFPS
        }
    }

    final class Coordinator: NSObject, MTKViewDelegate {
        static let width = 176
        static let height = 208

        var frameProvider: () -> [UInt8]
        var showPixelGrid: Bool

        private var commandQueue: MTLCommandQueue?
        private var pipelineState: MTLRenderPipelineState?
        private var texture: MTLTexture?

        init(frameProvider: @escaping () -> [UInt8], showPixelGrid: Bool) {
            self.frameProvider = frameProvider
            self.showPixelGrid = showPixelGrid
        }

        func setup(device: MTLDevice) {
            commandQueue = device.makeCommandQueue()

            let texDesc = MTLTextureDescriptor.texture2DDescriptor(
                pixelFormat: .rgba8Unorm,
                width: Self.width,
                height: Self.height,
                mipmapped: false
            )
            texDesc.usage = [.shaderRead]
            texture = device.makeTexture(descriptor: texDesc)

            guard let library = device.makeDefaultLibrary(),
                  let vfn = library.makeFunction(name: "lcd_vertex"),
                  let ffn = library.makeFunction(name: "lcd_fragment") else {
                return
            }

            let desc = MTLRenderPipelineDescriptor()
            desc.vertexFunction = vfn
            desc.fragmentFunction = ffn
            desc.colorAttachments[0].pixelFormat = .bgra8Unorm
            pipelineState = try? device.makeRenderPipelineState(descriptor: desc)
        }

        func mtkView(_ view: MTKView, drawableSizeWillChange size: CGSize) {}

        func draw(in view: MTKView) {
            guard let queue = commandQueue,
                  let pipeline = pipelineState,
                  let tex = texture,
                  let rpd = view.currentRenderPassDescriptor,
                  let drawable = view.currentDrawable,
                  let cmd = queue.makeCommandBuffer(),
                  let encoder = cmd.makeRenderCommandEncoder(descriptor: rpd) else {
                return
            }

            let bytes = frameProvider()
            if bytes.count >= Self.width * Self.height * 4 {
                bytes.withUnsafeBytes { raw in
                    if let base = raw.baseAddress {
                        tex.replace(
                            region: MTLRegionMake2D(0, 0, Self.width, Self.height),
                            mipmapLevel: 0,
                            withBytes: base,
                            bytesPerRow: Self.width * 4
                        )
                    }
                }
            }

            var uniforms = LCDUniforms(
                gridStrength: showPixelGrid ? 0.22 : 0.0,
                scanlineAlpha: 0.0,
                lcdWidth: Float(Self.width),
                lcdHeight: Float(Self.height)
            )

            encoder.setRenderPipelineState(pipeline)
            encoder.setFragmentTexture(tex, index: 0)
            encoder.setFragmentBytes(&uniforms, length: MemoryLayout<LCDUniforms>.stride, index: 0)
            encoder.drawPrimitives(type: .triangleStrip, vertexStart: 0, vertexCount: 4)
            encoder.endEncoding()

            cmd.present(drawable)
            cmd.commit()
        }
    }
}
