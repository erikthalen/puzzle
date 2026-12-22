export const mipmapShaderCode = /* wgsl */ `
  @group(0) @binding(0) var largerImage: texture_2d<f32>;
  @group(0) @binding(1) var smoothSampler: sampler;

  struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) textureCoordinate: vec2f,
  }

  @vertex
  fn vertexMain(@builtin(vertex_index) vertexIndex: u32) -> VertexOutput {
    let cornerPositions = array(
      vec2f(-1.0, 1.0),
      vec2f(1.0, 1.0),
      vec2f(-1.0, -1.0),
      vec2f(1.0, -1.0),
    );

    let cornerTextureCoordinates = array(
      vec2f(0.0, 0.0),
      vec2f(1.0, 0.0),
      vec2f(0.0, 1.0),
      vec2f(1.0, 1.0),
    );

    var output: VertexOutput;
    output.position = vec4f(cornerPositions[vertexIndex], 0.0, 1.0);
    output.textureCoordinate = cornerTextureCoordinates[vertexIndex];
    return output;
  }

  @fragment
  fn fragmentMain(input: VertexOutput) -> @location(0) vec4f {
    return textureSample(largerImage, smoothSampler, input.textureCoordinate);
  }
`
