#include <metal_stdlib>
using namespace metal;

struct VertexOut {
    float4 position [[position]];
    float2 texCoord;
};

struct LCDUniforms {
    float gridStrength;   // 0.0 = crisp 6x integer, 0.22 = classic TFT pixel grid
    float scanlineAlpha;
    float lcdWidth;       // 176.0
    float lcdHeight;      // 208.0
};

vertex VertexOut lcd_vertex(uint vid [[vertex_id]]) {
    constexpr float2 positions[4] = {
        float2(-1.0, -1.0),
        float2( 1.0, -1.0),
        float2(-1.0,  1.0),
        float2( 1.0,  1.0)
    };
    constexpr float2 texCoords[4] = {
        float2(0.0, 1.0),
        float2(1.0, 1.0),
        float2(0.0, 0.0),
        float2(1.0, 0.0)
    };

    VertexOut out;
    out.position = float4(positions[vid], 0.0, 1.0);
    out.texCoord = texCoords[vid];
    return out;
}

fragment float4 lcd_fragment(
    VertexOut in [[stage_in]],
    texture2d<float> lcdTexture [[texture(0)]],
    constant LCDUniforms &u [[buffer(0)]]
) {
    constexpr sampler nearestSampler(mag_filter::nearest, min_filter::nearest, address::clamp_to_edge);
    float4 color = lcdTexture.sample(nearestSampler, in.texCoord);

    if (u.gridStrength > 0.001) {
        float2 cell = fract(in.texCoord * float2(u.lcdWidth, u.lcdHeight));
        float edgeX = step(0.86, cell.x);
        float edgeY = step(0.86, cell.y);
        float grid = max(edgeX, edgeY);
        color.rgb *= (1.0 - grid * u.gridStrength);
    }

    return float4(color.rgb, 1.0);
}
