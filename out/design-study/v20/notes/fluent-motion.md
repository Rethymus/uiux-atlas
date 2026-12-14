Title: Motion in Windows - Windows apps

URL Source: https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/motion

Markdown Content:
Motion describes the way the interface animates and responds to user interaction. Motion in Windows is reactive, direct, and context appropriate. It provides feedback to user input and reinforces spatial paradigms that support way-finding.

![Image 1: An animated image that shows several examples of motion in the Windows UI.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-resourceful.gif)

These principles guide the use of motion in Windows.

Elements that change position and size should visually connect from one state to another, even if they aren't connected under the hood. Users are guided to follow elements going from point to point, lowering the cognitive load of static state changes.

_Example:_ When a window transitions between floating, snapped, and maximized, it always feels like the same window.

[![Image 2: An animated image that shows a Microsoft Edge window transitioning between floating, snapped, and maximized views.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-light-effortless.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-light-effortless.gif#lightbox)

Tip

To improve accessibility and readability, this page uses still images in the default view. You can click an image to see the animated version.

Surfaces that share the same UI entry point should invoke and dismiss the same way to bring consistency to interactions. Each transition should respect the timing, easing, and direction of other elements so a surface feels cohesive.

_Example:_ All taskbar flyouts slide up when invoked, and slide down when dismissed.

[![Image 3: An animated image that shows several Windows UI surfaces in succession, such as the start menu and search pane. Each surface slides up from the taskbar when invoked, and slides down when dismissed, in a consistent manner.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-consistent.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-consistent.gif#lightbox)

_Click the image to see it animated._

Clear indicators show the system recognizes and adapts gracefully to different input, postures, and orientations. Apps should build on OS behaviors to feel responsive, alive, and aid usage depending on input methods.

_Example:_ Taskbar icons spread out when keyboards are detached. Window edges invoke a different visual depending on cursor or touch input.

[![Image 4: An animated image. On the left, taskbar icons spread out when a keyboard is detached. On the right, window edges have different visual effects when manipulated with the cursor or touch input.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-adaptive.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-adaptive.gif#lightbox)

_Click the image to see it animated._

Motion adds personality and energy to the experience in order to transform simple actions into moments of delight. These moments are always brief and fleeting, and help reinforce user actions.

_Example:_ Minimizing a window causes an app icon to bounce down, while restoring bounces an app icon up.

[![Image 5: An animated image that shows an app icon bounce down when the window is minimized, and bounce up when the window is restored.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-minimize-restore.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-minimize-restore.gif#lightbox)

_Click the image to see it animated._

Avoid custom animations where possible. Use animation resources like [WinUI 3](https://learn.microsoft.com/en-us/windows/apps/winui/winui3/) controls for page transitions, in-page focus, and micro interactions. If you can't use WinUI controls, mimic existing OS behaviors based on where the app entry point lives.

_Example:_[Page transitions](https://learn.microsoft.com/en-us/windows/apps/develop/motion/page-transitions), [connected animations](https://learn.microsoft.com/en-us/windows/apps/develop/motion/connected-animation), and [animated icons](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/animated-icon) are the recommended WinUI controls that add delightful and necessary motion to apps.

[![Image 6: An animated image that shows examples of page transitions, connected animations, and animated icons in the Windows UI.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-resourceful.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-resourceful.gif#lightbox)

_Click the image to see it animated._

> ![Image 7: WinUI 3 Gallery icon](https://learn.microsoft.com/en-us/windows/includes/images/winui-gallery-logo.png)The **WinUI 3 Gallery** app includes interactive examples of WinUI controls and features. Get the app from the [Microsoft Store](https://apps.microsoft.com/detail/9P3JFPWWDZRC) or browse the source code on [GitHub](https://github.com/microsoft/WinUI-Gallery).

Windows motion is fast, direct, and context-appropriate. Timing and easing curves are adjusted based on the purpose of the animation to create a coherent experience.

| Purpose | Definition | Ease | Timing | Used For |
| --- | --- | --- | --- | --- |
| Direct Entrance | Fast – In | Cubic-bezier(0,0,0,1) | 167, 250, 333 | Position, Scale, Rotation |
| Existing Elements | Point to Point | Cubic-bezier(0.55,0.55,0,1) | 167, 250, 333ms | Position, Scale, Rotation |
| Direct Exit | Fast – Out | Cubic-bezier(0,0,0,1) | 167ms | Position, Scale, Rotation (ALWAYS combine with fade out) |
| Gentle Exit | Soft – Out | Cubic-bezier(1,0,1,1) | 167ms | Position, Scale |
| Bare Minimum | Fade – In + Out | Linear | 83ms | Opacity |
| Strong Entrance | Elastic In (3 Keyframes) | (3 values below) | (3 values below) | Position, Scale |
|  | Keyframe 1 | Cubic-Bezier(0.85, 0, 0, 1) | 167ms |  |
|  | Keyframe 2 | Cubic-Bezier(0.85, 0, 0.75, 1) | 167ms |  |
|  | Keyframe 3 | Cubic-Bezier(0.85, 0, 0, 1) | 333ms |  |

This release of Windows introduces purposeful micro-interactions in [WinUI](https://learn.microsoft.com/en-us/windows/apps/winui/winui3/) controls. Add these controls to your app to help better organize information, and help your app's users transition from page to page, layer to layer, and state to state of an interaction.

Use [page transitions](https://learn.microsoft.com/en-us/windows/apps/develop/motion/page-transitions) to transition smoothly from page to page, and configure animation directions to respect the flow of an app.

Page transitions guide your user's eyes to incoming and outgoing content, lowering cognitive load.

[![Image 8: An animated image that shows navigation between several pages in Windows Settings. Top-level pages slide up from the bottom. When navigating between top-level and sub-pages, pages slide left and right.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-page-transitions.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-page-transitions.gif#lightbox)

_Click the image to see it animated._

Use [connected animations](https://learn.microsoft.com/en-us/windows/apps/develop/motion/connected-animation) to highlight specific pieces of information within a page or surface, while retaining context.

Connected animations give focus to selected elements, and seamlessly transition between the focused and non-focused states.

[![Image 9: An animated image of the Microsoft Store app that shows an image in a page that animates to a zoomed-in view of the image.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-connected-animations.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-connected-animations.gif#lightbox)

_Click the image to see it animated._

Use [animated icons](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/animated-icon) to implement lightweight, vector-based icons and illustrations with motion using [Lottie](https://learn.microsoft.com/en-us/windows/communitytoolkit/animations/lottie) animations.

Animated icons draw attention to specific entry points, provide feedback from state to state, and add delight to an interaction.

[![Image 10: An animated image that shows a grid of various examples of animated icon controls.](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-animated-icons.png)](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/images/motion-animated-icons.gif#lightbox)

_Click the image to see it animated._
