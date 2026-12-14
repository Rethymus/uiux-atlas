Title: Easing and duration – Material Design 3

URL Source: https://m3.material.io/m3/pages/motion-easing-and-duration/tokens-specs

Final URL: https://m3.material.io/styles/motion/easing-and-duration/tokens-specs

Markdown Content:
Easing and duration create responsive and expressive motion

On this page

*   [Tokens](https://m3.material.io/)
*   [Easing](https://m3.material.io/)
*   [Duration](https://m3.material.io/)

link

Copy link Link copied

link

Copy link Link copied

## Tokens

link

Copy link Link copied

link

Copy link Link copied

Close

link

Copy link Link copied

## Easing

link

Copy link Link copied

### Emphasized easing set

This set is the most common because it captures the expressive style of M3.

link

Copy link Link copied

Emphasized

Emphasized decelerate

Emphasized accelerate

link

Copy link Link copied

| Info/Platform | Emphasized | Emphasized decelerate | Emphasized accelerate |
| --- | --- | --- | --- |
| Token | md.sys.motion.easing.emphasized | md.sys.motion.easing.emphasized.decelerate | md.sys.motion.easing.emphasized.accelerate |
| Android | [pathInterpolator(M 0,0 C 0.05, 0, 0.133333, 0.06, 0.166666, 0.4 C 0.208333, 0.82, 0.25, 1, 1, 1)](https://developer.android.com/reference/android/view/animation/PathInterpolator) | [PathInterpolator(0.05f, 0.7f, 0.1f, 1f)](https://developer.android.com/reference/android/view/animation/PathInterpolator) | [PathInterpolator(0.3f, 0f, 0.8f, 0.15f)](https://developer.android.com/reference/android/view/animation/PathInterpolator) |
| CSS | N/A (Use **standard** as a fallback) | [cubic-bezier(0.05, 0.7, 0.1, 1.0)](https://www.w3schools.com/cssref/func_cubic-bezier.asp) | [cubic-bezier(0.3, 0.0, 0.8, 0.15)](https://www.w3schools.com/cssref/func_cubic-bezier.asp) |
| Flutter | [easeInOutCubicEmphasized](https://api.flutter.dev/flutter/animation/Curves/easeInOutCubicEmphasized-constant.html) | [Cubic(0.05, 0.7, 0.1, 1.0);](https://api.flutter.dev/flutter/animation/Cubic-class.html) | [Cubic(0.3, 0.0, 0.8, 0.15);](https://api.flutter.dev/flutter/animation/Cubic-class.html) |
| iOS | N/A(Use **standard** as a fallback) | [ControlPoints:0.05f:0.7f:0.1f:1.0f];](https://developer.apple.com/documentation/quartzcore/camediatimingfunction) | [ControlPoints:0.3f:0.0f:0.8f:0.15f];](https://developer.apple.com/documentation/quartzcore/camediatimingfunction) |
| After Effects | Use[After Effects easing panel](https://storage.googleapis.com/material-io-static/resources/material-easing-1.1.3.zxp) (download) |

link

Copy link Link copied

### Standard easing set

This set is used for simple, small, or utility-focused transitions.

link

Copy link Link copied

Standard

Standard decelerate

Standard accelerate

link

Copy link Link copied

|  | Standard | Standard decelerate | Standard accelerate |
| --- | --- | --- | --- |
| Token | md.sys.motion.easing.standard | md.sys.motion.easing.standard.decelerate | md.sys.motion.easing.standard.accelerate |
| Android | [PathInterpolator(0.2f, 0f, 0f, 1f)](https://developer.android.com/reference/android/view/animation/PathInterpolator) | [PathInterpolator(0f, 0f, 0f, 1f)](https://developer.android.com/reference/android/view/animation/PathInterpolator) | [PathInterpolator(0.3f, 0f, 1f, 1f)](https://developer.android.com/reference/android/view/animation/PathInterpolator) |
| CSS | [cubic-bezier(0.2, 0.0, 0, 1.0);](https://www.w3schools.com/cssref/func_cubic-bezier.asp) | [cubic-bezier(0, 0, 0, 1);](https://www.w3schools.com/cssref/func_cubic-bezier.asp) | [cubic-bezier(0.3, 0, 1, 1);](https://www.w3schools.com/cssref/func_cubic-bezier.asp) |
| Flutter | [Cubic(0.2, 0.0, 0, 1.0);](https://api.flutter.dev/flutter/animation/Cubic-class.html) | [Cubic(0, 0, 0, 1);](https://api.flutter.dev/flutter/animation/Cubic-class.html) | [Cubic(0.3, 0, 1, 1);](https://api.flutter.dev/flutter/animation/Cubic-class.html) |
| iOS | [ControlPoints:0.2f:0.0f:0.0f:1.0f](https://developer.apple.com/documentation/quartzcore/camediatimingfunction) | [ControlPoints:0.0f:0.0f:0.0f:1.0f](https://developer.apple.com/documentation/quartzcore/camediatimingfunction) | [ControlPoints:0.3f:0.0f:1.0f:1.0f];](https://developer.apple.com/documentation/quartzcore/camediatimingfunction) |
| After Effects | Use[After Effects easing panel](https://storage.googleapis.com/material-io-static/resources/material-easing-1.1.3.zxp) (download) |

link

Copy link Link copied

## Duration

link

Copy link Link copied

### Short durations

These are used for small utility-focused transitions.

link

Copy link Link copied

| **Token** | **Value** |
| --- |
| md.sys.motion.duration.short1 | 50ms |
| md.sys.motion.duration.short2 | 100ms |
| md.sys.motion.duration.short3 | 150ms |
| md.sys.motion.duration.short4 | 200ms |

Selection controls have a short duration of 200ms with standard easing

link

Copy link Link copied

### Medium durations

These are used for transitions that traverse a medium area of the screen.

link

Copy link Link copied

| **Token** | **Value** |
| --- |
| md.sys.motion.duration.medium1 | 250ms |
| md.sys.motion.duration.medium2 | 300ms |
| md.sys.motion.duration.medium3 | 350ms |
| md.sys.motion.duration.medium4 | 400ms |

A FAB expanding into a sheet uses a 400ms duration with emphasized easing

link

Copy link Link copied

### Long durations

These durations are often paired with emphasized easing. They're used for large expressive transitions.

link

Copy link Link copied

| **Token** | **Value** |
| --- |
| md.sys.motion.duration.long1 | 450ms |
| md.sys.motion.duration.long2 | 500ms |
| md.sys.motion.duration.long3 | 550ms |
| md.sys.motion.duration.long4 | 600ms |

A card expanding to full screen uses a long 500ms duration with emphasized easing

link

Copy link Link copied

### Extra-long durations

Though rare, some transitions use durations above 600ms. These are usually used for ambient transitions that don't involve user input.

link

Copy link Link copied

| **Token** | **Value** |
| --- |
| md.sys.motion.duration.extra-long1 | 700ms |
| md.sys.motion.duration.extra-long2 | 800ms |
| md.sys.motion.duration.extra-long3 | 900ms |
| md.sys.motion.duration.extra-long4 | 1000ms |

An ambient carousel auto-advance transition uses an extra-long 1000ms duration with emphasized easing
