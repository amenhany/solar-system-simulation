uniform mat4 uCameraInvProjection;
uniform mat4 uCameraToWorld;
varying vec2 vUv;
varying vec3 viewVector;

void main() {
    vUv = uv;
    vec3 v = (uCameraInvProjection * vec4(uv * 2.0 - 1.0, 0.0, 1.0)).xyz;
    viewVector = (uCameraToWorld * vec4(v, 0.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
