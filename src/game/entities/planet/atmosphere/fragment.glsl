uniform mat4 uCameraInvProjection;
uniform sampler2D uCameraDepthTexture;
uniform vec3 uWorldSpaceCameraPos;
uniform sampler2D uMainTex;

uniform vec3 uPlanetCenter;
uniform float uAtmosphereRadius;

varying vec2 vUv;
varying vec3 viewVector;

float maxFloat = 1e20;

// Returns vector (dstToSphere, dstThroughSphere)
// If ray origin is inside sphere, dstToSphere = 0
// If ray misses sphere, dstToSphere = maxValue; dstThroughSphere = 0
vec2 raySphere(vec3 sphereCentre, float sphereRadius, vec3 rayOrigin, vec3 rayDir) {
    vec3 offset = rayOrigin - sphereCentre;
    float a = 1.0; // Set to dot(rayDir, rayDir) if rayDir might not be normalized
    float b = 2.0 * dot(offset, rayDir);
    float c = dot(offset, offset) - sphereRadius * sphereRadius;
    float d = b * b - 4.0 * a * c; // Discriminant from quadratic formula

    // Number of intersections: 0 when d < 0; 1 when d = 0; 2 when d > 0
    if (d > 0.0) {
        float s = sqrt(d);
        float dstToSphereNear = max(0.0, (-b - s) / (2.0 * a));
        float dstToSphereFar = (-b + s) / (2.0 * a);

        // Ignore intersections that occur behind the ray
        if (dstToSphereFar >= 0.0) {
            return vec2(dstToSphereNear, dstToSphereFar - dstToSphereNear);
        }
    }
    // Ray did not intersect sphere
    return vec2(maxFloat, 0.0);
}


float LinearEyeDepth(float depth) {
    return 1.0 / (uCameraInvProjection * vec4(0.0, 0.0, depth * 2.0 - 1.0, 1.0)).w;
}

void main() {
    vec4 originalCol = texture2D(uMainTex, vUv);
    float sceneDepthNonLinear = texture2D(uCameraDepthTexture, vUv).r;
    float dstToSurface = LinearEyeDepth(sceneDepthNonLinear) * length(viewVector);

    vec3 rayOrigin = uWorldSpaceCameraPos;
    vec3 rayDir = normalize(viewVector);

    vec2 hitInfo = raySphere(uPlanetCenter, uAtmosphereRadius, rayOrigin, rayDir);
    float dstToAtmosphere = hitInfo.x;
    float dstThroughAtmosphere = min(hitInfo.y, dstToSurface - dstToAtmosphere);

    if (dstThroughAtmosphere > 0.0) {
        const float epsilon = 0.0001;
        vec3 pointInAtmosphere = rayOrigin + rayDir * (dstToAtmosphere + epsilon);
        gl_FragColor = originalCol + dstThroughAtmosphere / (uAtmosphereRadius * 2.0);
    } else {
        gl_FragColor = originalCol;
    }
}
