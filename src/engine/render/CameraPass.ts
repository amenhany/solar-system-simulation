import type { Camera, WebGLRenderer, WebGLRenderTarget } from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

export abstract class CameraPass extends ShaderPass {
    public setCamera(camera: Camera) {
        this.uniforms.uCameraInvProjection = { value: camera.projectionMatrixInverse };
        this.uniforms.uCameraToWorld = { value: camera.matrixWorld };
        this.uniforms.uWorldSpaceCameraPos = { value: camera.position };
        this.uniforms.uCameraDepthTexture = { value: null };
    }

    public render(
        renderer: WebGLRenderer,
        writeBuffer: WebGLRenderTarget,
        readBuffer: WebGLRenderTarget,
        deltaTime: number,
        maskActive: boolean,
    ): void {
        if (readBuffer.depthTexture)
            this.uniforms.uCameraDepthTexture.value = readBuffer.depthTexture;
        super.render(renderer, writeBuffer, readBuffer, deltaTime, maskActive);
    }
}
