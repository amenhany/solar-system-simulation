uniform float uMinRoughness;

uniform vec3 uShallowColor;
uniform float uShallowStrength;
uniform float uShallowBlur;

uniform vec3 uSunPosition;

// change ocean specular diffusion
float oceanRoughness(float specular) {
    return mix(1.0, uMinRoughness, specular);
}

// change color of shallow water
vec3 shallowWater(vec3 color, float water, float nearbyWater) {
    // smooth step needed as blur does not utilize full 0-1 range (returns 0 when below 0.5, and 1 when above 1)
    float shallow = water * (1.0 - smoothstep(0.5, 1.0, nearbyWater));
    return mix(color, uShallowColor, shallow * uShallowStrength);
}

// get dot product of earth surface normal with the sun position to see how much is exposed
float nightAmount(vec3 normal, vec3 viewPosition) {
    vec3 sun = (viewMatrix * vec4(uSunPosition, 1.0)).xyz;
    vec3 toSun = normalize(sun + viewPosition); // we add viewPosition because it points from the surface to the camera (already inversed)
    float sunHeight = dot(normal, toSun); // 1.0 = noon, 0.0 = sunset, -1.0 = midnight
    return 1.0 - smoothstep(-0.25, 0.1, sunHeight);
}