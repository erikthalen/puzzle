type BufferData = Float32Array<ArrayBuffer> | Uint32Array<ArrayBuffer>

export function createBuffer(
  device: GPUDevice,
  data: BufferData,
  usage: GPUBufferUsageFlags,
): GPUBuffer {
  const buffer = device.createBuffer({
    size: data.byteLength,
    usage: usage | GPUBufferUsage.COPY_DST,
  })

  device.queue.writeBuffer(buffer, 0, data)

  return buffer
}
