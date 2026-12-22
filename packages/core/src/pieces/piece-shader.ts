export const pieceShaderCode = /* wgsl */ `
  const BORDER_COLOR = vec4f(0.65, 0.65, 0.65, 1.0);

  struct Camera {
    imageSize: vec2f,
    scale: vec2f,
    offset: vec2f,
    borderWidth: f32,
  }

  @group(0) @binding(0) var<uniform> camera: Camera;
  @group(0) @binding(1) var<storage, read> pieceOffsets: array<vec2f>;
  @group(0) @binding(2) var imageTexture: texture_2d<f32>;
  @group(0) @binding(3) var imageSampler: sampler;

  struct VertexInput {
    @location(0) positionInImage: vec2f,
    @location(1) pieceIndex: u32,
    @location(2) borderDirection: vec2f,
  }

  struct VertexOutput {
    @builtin(position) position: vec4f,
    @location(0) textureCoordinate: vec2f,
    @location(1) @interpolate(flat, either) isBorder: u32,
  }

  @vertex
  fn vertexMain(input: VertexInput) -> VertexOutput {
    let imageCenter = camera.imageSize / 2.0;
    let pieceOffset = pieceOffsets[input.pieceIndex];
    let borderOffset = input.borderDirection * camera.borderWidth / 2.0;
    let movedPosition = input.positionInImage + pieceOffset + borderOffset;
    let positionFromCenter = movedPosition - imageCenter;
    let clipPosition = positionFromCenter * camera.scale + camera.offset;

    var output: VertexOutput;
    output.position = vec4f(clipPosition, 0.0, 1.0);
    output.textureCoordinate = input.positionInImage / camera.imageSize;
    output.isBorder = u32(any(input.borderDirection != vec2f(0.0)));
    return output;
  }

  @fragment
  fn fragmentMain(input: VertexOutput) -> @location(0) vec4f {
    let imageColor = textureSample(imageTexture, imageSampler, input.textureCoordinate);

    if (input.isBorder == 1) {
      return BORDER_COLOR;
    }

    return imageColor;
  }
`
