uniform mat4 uCameraInvProjection;
uniform sampler2D uCameraDepthTexture;
uniform vec3 uWorldSpaceCameraPos;
uniform sampler2D uMainTex;

uniform vec3 uPlanetCenter;
uniform float uPlanetRadius;
uniform float uAtmosphereRadius;
uniform vec3 uSunPosition;
vec3 dirToSun;

varying vec2 vUv;
varying vec3 viewVector;

// Paramaters
uniform float uNumInScatteringPoints;
uniform float uNumOpticalDepthPoints;
uniform float uIntensity;
uniform vec3 uScatteringCoefficients;
// float ditherStrength;
// float ditherScale;
uniform float uDensityFalloff;
uniform sampler2D uBakedOpticalDepth;
uniform float uDaytimeFade;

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

float densityAtPoint(vec3 densitySamplePoint) {
    float heightAboveSurface = length(densitySamplePoint - uPlanetCenter) - uPlanetRadius;
    float height01 = heightAboveSurface / (uAtmosphereRadius - uPlanetRadius); // scale to 0-1 from surface to atmosphere shell
    float localDensity = exp(-height01 * uDensityFalloff) * (1.0 - height01); // exponential falloff by a certain factor, then multiply by another factor to force 0 density at atmosphere shell
    return localDensity;
}

// average atmospheric density along a ray
float opticalDepth(vec3 rayOrigin, vec3 rayDir, float rayLength) {
    vec3 densitySamplePoint = rayOrigin;
    float stepSize = rayLength / (uNumOpticalDepthPoints - 1.0);
    float opticalDepth = 0.0;
    for (float i = 0.0; i < uNumOpticalDepthPoints; i ++) {
        float localDensity = densityAtPoint(densitySamplePoint);
        opticalDepth += localDensity * stepSize;
        densitySamplePoint += rayDir * stepSize;
    }
    return opticalDepth / uPlanetRadius;
}

// Look up optical depth for any ray that starts inside atmosphere, and goes all the way through it
// Note: for rays that don't go all the way through atmosphere, do the following:
// a = optical depth from rayOrigin to atmosphere shell
// b = optical depth from rayEnd to atmosphere shell
// a - b = optical depth from rayOrigin to rayEnd
float opticalDepthBaked(vec3 rayOrigin, vec3 rayDir) {
    float height = length(rayOrigin - uPlanetCenter) - uPlanetRadius;
    // O when rayOrigin is on planet surface, 1 when on atmosphere shell
    float height01 = height / (uAtmosphereRadius - uPlanetRadius);
    // O when rayDir looks straight up from planet surface; 1 when it looks straight down
    float angle01 = (dot(normalize(uPlanetCenter - rayOrigin), rayDir) * 0.5 + 0.5);
    // Look up optical depth
    return texture2D(uBakedOpticalDepth, vec2(angle01, height01)).r;
}

float opticalDepthBaked2(vec3 rayOrigin, vec3 rayDir, float rayLength) {
    vec3 endPoint = rayOrigin + rayDir * rayLength;
    float d = dot(rayDir, normalize(rayOrigin - uPlanetCenter));
    float opticalDepth = 0.0;

	const float blendStrength = 1.5;
    float w = clamp(d * blendStrength + 0.5, 0.0, 1.0);

    float d1 = opticalDepthBaked(rayOrigin, rayDir) - opticalDepthBaked(endPoint, rayDir);
    float d2 = opticalDepthBaked(endPoint, -rayDir) - opticalDepthBaked(rayOrigin, -rayDir);
    return mix(d2, d1, w);
}

vec3 calculateLight(vec3 rayOrigin, vec3 rayDir, float rayLength, vec3 originalCol, bool isSky) {
    vec3 inScatterPoint = rayOrigin;
    float stepSize = rayLength / (uNumInScatteringPoints - 1.0);
    vec3 inScatteredLight = vec3(0.0, 0.0, 0.0);
    float viewRayOpticalDepth = 0.0;

    for (float i = 0.0; i < uNumInScatteringPoints; i++) {
        // float sunRayLength = raySphere(uPlanetCenter, uAtmosphereRadius, inScatterPoint, dirToSun).y;
        float sunRayOpticalDepth = opticalDepthBaked(inScatterPoint + dirToSun, dirToSun);
        viewRayOpticalDepth = opticalDepthBaked2(inScatterPoint, -rayDir, stepSize * i);
        vec3 transmittance = exp(-(sunRayOpticalDepth + viewRayOpticalDepth) * uScatteringCoefficients);
        float localDensity = densityAtPoint(inScatterPoint);

        inScatteredLight += localDensity * transmittance;
        inScatterPoint += rayDir * stepSize;
    }
    inScatteredLight *= uScatteringCoefficients * uIntensity * stepSize / uPlanetRadius;

    if (isSky) {
        float backgroundBrightness = clamp(dot(inScatteredLight, vec3(1.0)) / 3.0 * uDaytimeFade, 0.0, 1.0);
        originalCol *= 1.0 - backgroundBrightness;
    }

    float originalColTransmittance = exp(-viewRayOpticalDepth);
    return originalCol * originalColTransmittance + inScatteredLight;
}


float LinearEyeDepth(float depth) {
    return 1.0 / (uCameraInvProjection * vec4(0.0, 0.0, depth * 2.0 - 1.0, 1.0)).w;
}

void main() {
    dirToSun = normalize(uSunPosition - uPlanetCenter);

    vec4 originalCol = texture2D(uMainTex, vUv);
    float sceneDepthNonLinear = texture2D(uCameraDepthTexture, vUv).r;
    float dstToSurface = LinearEyeDepth(sceneDepthNonLinear) * length(viewVector);

    bool isSky = sceneDepthNonLinear >= 1.0;

    vec3 rayOrigin = uWorldSpaceCameraPos;
    vec3 rayDir = normalize(viewVector);

    vec2 hitInfo = raySphere(uPlanetCenter, uAtmosphereRadius, rayOrigin, rayDir);
    float dstToAtmosphere = hitInfo.x;
    float dstThroughAtmosphere = min(hitInfo.y, dstToSurface - dstToAtmosphere);

    if (dstThroughAtmosphere > 0.0) {
        const float epsilon = 0.0001;
        vec3 pointInAtmosphere = rayOrigin + rayDir * (dstToAtmosphere + epsilon);
        vec3 light = calculateLight(pointInAtmosphere, rayDir, dstThroughAtmosphere - epsilon * 2.0, originalCol.rgb, isSky);
        gl_FragColor = vec4(light, originalCol.w);
    } else {
        gl_FragColor = originalCol;
    }
}
