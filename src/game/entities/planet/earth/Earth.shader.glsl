uniform float uMinRoughness;

uniform vec3 uShallowColor;
uniform float uShallowStrength;
uniform float uShallowBlur;

uniform vec3 uSunPosition;

uniform sampler2D uRipples;
uniform float uRippleTiling;
uniform float uRippleStrength;
uniform float uTime;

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

vec2 rippleTilt(vec2 uv) {
    vec2 tiled = uv * vec2(2.0, 1.0) /* aspect ratio of map 2:1 */ * uRippleTiling; // uv overlaps
    vec2 a = texture2D(uRipples, tiled + uTime * vec2(0.03, 0.01)/* speed in each direction */).xy * 2.0 - 1.0; // read the texture at a certain sliding position
    vec2 b = texture2D(uRipples, tiled*1.5 + uTime * vec2(-0.02, 0.03)).xy * 2.0 - 1.0;
    return (a + b) * uRippleStrength;
}