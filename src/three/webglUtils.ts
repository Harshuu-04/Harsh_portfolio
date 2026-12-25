let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

const MAX_SYNC_POLLS = 200;

export function scheduleAfterDraw(
  gl: WebGLRenderingContext | WebGL2RenderingContext | null,
  isDisposed: () => boolean,
  onTimer: (id: number) => void,
  callback: () => void,
  pauseMs = 80,
) {
  if (
    !gl ||
    gl.isContextLost() ||
    typeof (gl as WebGL2RenderingContext).fenceSync !== 'function'
  ) {
    const id = window.setTimeout(callback, pauseMs);
    onTimer(id);
    return;
  }
  const gl2 = gl as WebGL2RenderingContext;
  const sync = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl2.flush();
  let polls = 0;
  const poll = () => {
    if (isDisposed()) {
      if (sync && !gl2.isContextLost()) gl2.deleteSync(sync);
      return;
    }
    if (gl2.isContextLost()) {
      const id = window.setTimeout(callback, pauseMs);
      onTimer(id);
      return;
    }
    polls += 1;
    const state = sync && gl2.getSyncParameter(sync, gl2.SYNC_STATUS);
    if (state === gl2.UNSIGNALED && polls < MAX_SYNC_POLLS) {
      const id = window.setTimeout(poll, 5);
      onTimer(id);
    } else {
      if (sync) gl2.deleteSync(sync);
      const id = window.setTimeout(callback, pauseMs);
      onTimer(id);
    }
  };
  const id = window.setTimeout(poll, 5);
  onTimer(id);
}
