Title: Web Animations

URL Source: https://www.w3.org/TR/web-animations-1/

Published Time: Mon, 05 Jun 2023 02:28:05 GMT

Markdown Content:
## 1. Introduction[](https://www.w3.org/TR/web-animations-1/#introduction)

_This section is non-normative_

Web Animations defines a model for supporting animation and synchronization on the Web platform. It is intended that other specifications will build on this model and expose its features through declarative means. In addition, this specification also defines a programming interface to the model that may be implemented by user agents that provide support for scripting.

### 1.1. Use cases[](https://www.w3.org/TR/web-animations-1/#use-cases)

The Web Animations model is intended to provide the features necessary for expressing CSS Transitions [[CSS-TRANSITIONS-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-transitions-1), CSS Animations [[CSS-ANIMATIONS-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-animations-1), and SVG [[SVG11]](https://www.w3.org/TR/web-animations-1/#biblio-svg11). As such, the use cases of Web Animations model is the union of use cases for those three specifications.

The use cases for the programming interface include the following:

Inspecting running animations 
Often Web applications must wait for certain animated effects to complete before updating some state. The programming interface in this specification allows such applications to wait for all currently running animation to complete, regardless of whether they are defined by CSS Transitions, CSS Animations, SVG animations, or created directly using the programming interface.

// Wait until all animations have finished before removing the element
Promise.all(
  elem.getAnimations().map(animation => animation.finished)
).then(() => elem.remove());

Alternatively, applications may wish to query the playback state of animations without waiting.

const isAnimating = elem.getAnimations().some(
  animation => animation.playState === 'running'
);

Controlling running animations 
It is sometimes useful to perform playback control on animations so that they can respond to external inputs. For example, it may be necessary to pause all existing animations before displaying a modal dialog so that they do not distract the user’s attention.

// Pause all existing animations in the document
for (const animation of document.getAnimations()) {
  animation.pause()
}

Creating animations from script 
While it is possible to use ECMAScript to perform animation using `requestAnimationFrame`[[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html), such animations behave differently to declarative animation in terms of how they are represented in the CSS cascade and the performance optimizations that are possible such as performing the animation on a separate thread. Using the Web Animations programming interface, it is possible to create animations from script that have the same behavior and performance characteristics as declarative animations.

// Fade out quickly
elem.animate({ transform: 'scale(0)', opacity: 0 }, 300);

Animation debugging 
In a complex application, it may be difficult to determine how an element arrived in its present state. The Web Animations programming interface may be used to inspect running animations to answer questions such as, "Why is the opacity of this element changing?"

// Print the id of any opacity animations on elem
for (const animation of elem.getAnimations()) {
  if (
    animation.effect instanceof KeyframeEffect &&
    animation.effect
      .getKeyframes()
      .some(frame => frame.hasOwnProperty('opacity'))
  ) {
    console.log(animation.id);
  }
}

Likewise, in order to fine tune animations, it is often necessary to reduce their playback rate and replay them.

// Slow down and replay any transform animations
const transformAnimations = elem.getAnimations().filter(
  animation =>
    animation.effect instanceof KeyframeEffect &&
    animation.effect.getKeyframes().some(
      frame => frame.hasOwnProperty('transform')
    )
);

for (const animation of transformAnimations) {
  animation.currentTime = 0;
  animation.updatePlaybackRate(0.5);
}

Testing animations 
In order to test applications that make use of animations it is often impractical to wait for such animations to run to completion. Rather, it is desirable to seek the animations to specific times.

// Seek to the half-way point of an animation and check that the opacity is 50%
for (const animation of elem.getAnimations()) {
  const { delay, activeDuration } = animation.effect.getComputedTiming();
  animation.currentTime = delay + activeDuration / 2;
}
assert.strictEqual(getComputedStyle(elem).opacity, '0.5');

// Check that the loading screen is hidden after the animations finish
for (const animation of elem.getAnimations()) {
  animation.finish();
}
// Wait one frame so that event handlers have a chance to run
requestAnimationFrame(() => {
  assert.strictEqual(
    getComputedStyle(document.querySelector('#loading')).display, 'none');
});

### 1.2. Relationship to other specifications[](https://www.w3.org/TR/web-animations-1/#relationship-to-other-specifications)

CSS Transitions [[CSS-TRANSITIONS-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-transitions-1), CSS Animations [[CSS-ANIMATIONS-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-animations-1), and SVG [[SVG11]](https://www.w3.org/TR/web-animations-1/#biblio-svg11) all provide mechanisms that generate animated content on a Web page. Although the three specifications provide many similar features, they are described in different terms. This specification proposes an abstract animation model that encompasses the common features of all three specifications. This model is backwards-compatible with the current behavior of these specifications such that they can be defined in terms of this model without any observable change.

The animation features in SVG 1.1 are defined in terms of SMIL Animation [[SMIL-ANIMATION]](https://www.w3.org/TR/web-animations-1/#biblio-smil-animation). It is intended that by defining SVG’s animation features in terms of the Web Animations model, the dependency between SVG and SMIL Animation can be removed.

As with [animation frame callbacks](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html.html#animation-frames) (commonly referred to as "requestAnimationFrame") [[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html), the programming interface component of this specification allows animations to be created from script. The animations created using the interface defined in this specification, however, once created, are executed entirely by the user agent meaning they share the same performance characteristics as animations defined by markup. Using this interface it is possible to create animations from script in a simpler and more performant manner.

The time values used within the programming interface correspond with those used in [animation frame callbacks](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html.html#animation-frames)[[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html) and their execution order is defined such that the two interfaces can be used simultaneously without conflict.

The programming interface component of this specification makes some additions to interfaces defined in HTML [[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html).

### 1.3. Overview of this specification[](https://www.w3.org/TR/web-animations-1/#overview-of-this-specification)

This specification begins by defining an abstract model for animation. This is followed by a programming interface defined in terms of the abstract model. The programming interface is defined in terms of the abstract model and is only relevant to user agents that provide scripting support.

## 2. Specification conventions[](https://www.w3.org/TR/web-animations-1/#spec-conventions)

This specification begins by describing abstract concepts such as [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) and [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) and properties that belong to them such as their [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) or [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration). In addition to these properties, there are often specific procedures for updating these properties such as the procedure to [set the playback rate](https://www.w3.org/TR/web-animations-1/#set-the-playback-rate) or the procedure to [set the start time](https://www.w3.org/TR/web-animations-1/#set-the-start-time) of an animation.

Where this specification does not specifically link to a procedure, text that requires the user agent to update a property such as, "make animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)", should be understood to refer to updating the property directly _without_ invoking any related procedure.

Further documentation conventions that are not specific to this specification are described in [Document conventions](https://www.w3.org/TR/web-animations-1/#w3c-conventions).

## 3. Web Animations model overview[](https://www.w3.org/TR/web-animations-1/#web-animations-model-overview)

_This section is non-normative_

At a glance, the Web Animations model consists of two largely independent pieces, a _timing model_ and an _animation model_. The role of these pieces is as follows:

Timing model 
Takes a moment in time and converts it to a proportional distance within a single iteration of an animation called the _iteration progress_. The _iteration index_ is also recorded since some animations vary each time they repeat.

Animation model 
Takes the _iteration progress_ values and _iteration indices_ produced by the timing model and converts them into a series of values to apply to the target properties.

Graphically, this flow can be represented as follows:

![Image 1: Overview of the operation of the Web Animations model.](https://www.w3.org/TR/web-animations-1/images/timing-and-animation-models.svg)

 Overview of the operation of the Web Animations model.  
 The current time is input to the timing model which produces an iteration progress value and an iteration index.  
 These parameters are used as input to the animation model which produces the values to apply. 

For example, consider an animation that:

*   starts after 3 seconds

*   runs twice,

*   takes 2 seconds every time, and

*   changes the width of a rectangle from 50 pixels to 100 pixels.

The first three points apply to the timing model. At a time of 6 seconds, it will calculate that the animation should be half-way through its second iteration and produces the result 0.5. The animation model then uses that information to calculate a width.

This specification begins with the timing model and then proceeds to the animation model.

## 4. Timing model[](https://www.w3.org/TR/web-animations-1/#timing-model)

This section describes and defines the behavior of the Web Animations timing model.

### 4.1. Timing model overview[](https://www.w3.org/TR/web-animations-1/#timing-model-overview)

_This section is non-normative_

Two features characterize the Web Animations timing model: it is _stateless_ and it is _hierarchical_.

#### 4.1.1. Stateless[](https://www.w3.org/TR/web-animations-1/#stateless)

The Web Animations timing model operates by taking an input time and producing an output iteration progress. Since the output is based solely on the input time and is independent of previous inputs, the model may be described as stateless. This gives the model the following properties:

Frame-rate independent 
Since the output is independent of previous inputs, the rate at which the model is updated will not affect its progress. Provided the input times are proportional to the progress of real-world time, animations will progress at an identical rate regardless of the capabilities of the device running them.

Direction-agnostic 
Since the sequence of inputs is insignificant, the model is directionless. This means that the model can be updated to an arbitrary moment without requiring any specialized handling.

Constant-time seeking 
Since each input is independent of the previous input, the processing required to perform a seek operation, even far into the future, is at least potentially constant.

There are a few exceptions to the stateless behavior of the timing model.

Firstly, a number of methods defined in the [programming interface](https://www.w3.org/TR/web-animations-1/#programming-interface) to the model provide play control such as pausing an animation. These methods are defined in terms of the time at which they are called and are therefore stative. These methods are provided primarily for convenience and are not part of the core timing model but are layered on top.

Similarly, the [finishing behavior](https://www.w3.org/TR/web-animations-1/#reaching-the-end) of animations means that dynamic changes to the end time of the media ([associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect)) of an animation may produce a different result depending on when the change occurs. This behavior is somewhat unfortunate but has been deemed intuitive and consistent with HTML. As a result, the model can only truly be described as stateless _in the absence of dynamic changes to its timing properties_.

Finally, each time the model is updated, it can be considered to establish a temporary state. While this temporary state affects the values returned from the [programming interface](https://www.w3.org/TR/web-animations-1/#programming-interface), it has no influence on the subsequent updates and hence does not conflict with the stateless qualities described above.

#### 4.1.2. Hierarchical[](https://www.w3.org/TR/web-animations-1/#hierarchical)

The other characteristic feature of the timing model is that time is inherited. Time begins at a timeline and cascades down a number of steps to each animation effect. At each step, time may be shifted backwards and forwards, scaled, reversed, paused, and repeated.

![Image 2: A hierarchy of timing nodes](https://www.w3.org/TR/web-animations-1/images/time-hierarchy.svg)

 A hierarchy of timing nodes. Each node in the tree derives its time from its parent node. 

In this level of the specification the hierarchy is shallow. A subsequent level of this specification will introduce the concept of group effects which allows for deeper timing hierarchies.

### 4.2. Time values[](https://www.w3.org/TR/web-animations-1/#time-value-section)

Timing is based on a hierarchy of time relationships between timing nodes. Parent nodes provide timing information to their child nodes in the form of [time values](https://www.w3.org/TR/web-animations-1/#time-value).

A time value is a real number which nominally represents a number of milliseconds from some moment. The connection between [time values](https://www.w3.org/TR/web-animations-1/#time-value) and wall-clock milliseconds may be obscured by any number of transformations applied to the value as it passes through the time hierarchy.

In the future there may be timelines that are based on scroll position or UI gestures in which case the connection between time values and milliseconds will be weakened even further.

A [time value](https://www.w3.org/TR/web-animations-1/#time-value) may also be unresolved if, for example, a timing node is not in a state to produce a time value.

### 4.3. Timelines[](https://www.w3.org/TR/web-animations-1/#timelines)

A timeline provides a source of [time values](https://www.w3.org/TR/web-animations-1/#time-value) for the purpose of synchronization.

At any given moment, a [timeline](https://www.w3.org/TR/web-animations-1/#timeline) has a single current [time value](https://www.w3.org/TR/web-animations-1/#time-value) known simply as the timeline’s current time.

A [timeline](https://www.w3.org/TR/web-animations-1/#timeline) may not always be able to return a meaningful [time value](https://www.w3.org/TR/web-animations-1/#time-value), but only an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time value. For example, it may be defined relative to a moment that has yet to occur, such as the firing of a document’s load event. A timeline is considered to be inactive when its time value is unresolved.

A [timeline](https://www.w3.org/TR/web-animations-1/#timeline) is monotonically increasing if its reported [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) is always greater than or equal than its previously reported current time.

Specific types of [timelines](https://www.w3.org/TR/web-animations-1/#timeline) may define a procedure to convert a timeline time to an origin-relative time for [time value](https://www.w3.org/TR/web-animations-1/#time-value)time, so that the time values produced by wallclock-based timelines can be compared.

A [timeline](https://www.w3.org/TR/web-animations-1/#timeline) may be associated with a document.

When asked to update animations and send events for a `Document`doc at timestamp now, run these steps:

1.   Update the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) of all timelines [associated with doc](https://www.w3.org/TR/web-animations-1/#timeline-associated-with-a-document) passing now as the timestamp.

Due to the hierarchical nature of the timing model, updating the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) of a [timeline](https://www.w3.org/TR/web-animations-1/#timeline) also involves:

    *   Updating the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of any [animations](https://www.w3.org/TR/web-animations-1/#concept-animation)[associated with](https://www.w3.org/TR/web-animations-1/#associated-with-a-timeline) the timeline.

    *   Running the [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) procedure for any animations whose [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) has been updated.

    *   Queueing [animation events](https://www.w3.org/TR/web-animations-1/#animation-events) for any such animations.

2.   [Remove replaced animations](https://www.w3.org/TR/web-animations-1/#remove-replaced-animations) for doc.

3.   [Perform a microtask checkpoint](https://html.spec.whatwg.org/multipage/webappapis.html#perform-a-microtask-checkpoint).

Note: This is to ensure that any microtasks queued up as a result of resolving or rejecting Promise objects as part of updating timelines in the previous step, run their callbacks prior to dispatching animation events.

4.   Let events to dispatch be a copy of doc’s [pending animation event queue](https://www.w3.org/TR/web-animations-1/#pending-animation-event-queue).

5.   Clear doc’s [pending animation event queue](https://www.w3.org/TR/web-animations-1/#pending-animation-event-queue).

6.   Perform a stable sort of the [animation events](https://www.w3.org/TR/web-animations-1/#animation-events) in events to dispatch as follows:

    1.   Sort the events by their [scheduled event time](https://www.w3.org/TR/web-animations-1/#scheduled-event-time) such that events that were scheduled to occur earlier, sort before events scheduled to occur later and events whose scheduled event time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) sort before events with a resolved scheduled event time.

    2.   Within events with equal [scheduled event times](https://www.w3.org/TR/web-animations-1/#scheduled-event-time), sort by their [composite order](https://www.w3.org/TR/web-animations-1/#animation-composite-order).

Note: The purpose of sorting events is to ensure that, as best possible, even on devices with differing capabilities and hence different frame rates, events are dispatched in a consistent order.

Note: The requirement for the sort to be a stable sort is because sometimes events may be queued with the same scheduled event time. For example, a CSS animation with a duration of zero, may dispatch both an `animationstart` and an `animationend` event and the order of these events should be preserved.

7.   [Dispatch](https://dom.spec.whatwg.org/#concept-event-dispatch) each of the events in events to dispatch at their corresponding target using the order established in the previous step.

It is often convenient to describe each time this procedure is invoked as establishing a new animation frame. Changes to the timing properties of [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) or [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect), or the addition and removal of the objects may cause the output of the timing or animation model to change, but these operations in themselves do not create a new [animation frame](https://www.w3.org/TR/web-animations-1/#animation-frame), rather they merely update the current animation frame.

#### 4.3.1. Document timelines[](https://www.w3.org/TR/web-animations-1/#document-timelines)

A document timeline is a type of [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that is [associated with a document](https://www.w3.org/TR/web-animations-1/#timeline-associated-with-a-document) and whose [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) is calculated as a fixed offset from the now timestamp provided each time the [update animations and send events](https://www.w3.org/TR/web-animations-1/#update-animations-and-send-events) procedure is run. This fixed offset is referred to as the document timeline’s origin time.

[](https://www.w3.org/TR/web-animations-1/#issue-9fa706cb) There must be a better term than "origin time"— it’s too similar to "time origin". [[Issue #2079]](https://github.com/w3c/csswg-drafts/issues/2079)

Prior to establishing the [time origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-time-origin) for its associated document, a [document timeline](https://www.w3.org/TR/web-animations-1/#document-timeline) is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline).

After a [document timeline](https://www.w3.org/TR/web-animations-1/#document-timeline) becomes [active](https://www.w3.org/TR/web-animations-1/#inactive-timeline), it is [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline).

A [document timeline](https://www.w3.org/TR/web-animations-1/#document-timeline) that is associated with a `Document` which is not an [active document](https://html.spec.whatwg.org/multipage/browsers.html#active-document) is also considered to be [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline).

To [convert a timeline time, timeline time, to an origin-relative time](https://www.w3.org/TR/web-animations-1/#timeline-time-to-origin-relative-time) for a document timeline, timeline, return the sum of the timeline time and timeline’s [origin time](https://www.w3.org/TR/web-animations-1/#origin-time). If timeline is inactive, return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

#### 4.3.2. The default document timeline[](https://www.w3.org/TR/web-animations-1/#the-documents-default-timeline)

Each `Document` has a [document timeline](https://www.w3.org/TR/web-animations-1/#document-timeline) called the default document timeline. The [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) is unique to each document and persists for the lifetime of the document including calls to [document.open()](https://html.spec.whatwg.org/multipage/webappapis.html#dom-document-open)[[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html).

The [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) has an [origin time](https://www.w3.org/TR/web-animations-1/#origin-time) of zero.

_This section is non-normative_

Since no scaling is applied to the now timestamp values provided to [document timelines](https://www.w3.org/TR/web-animations-1/#document-timeline), the [time values](https://www.w3.org/TR/web-animations-1/#time-value) it produces will be proportional to wall-clock milliseconds.

Furthermore, since the [time values](https://www.w3.org/TR/web-animations-1/#time-value) of the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) have a zero offset from the [time origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-time-origin), `document.timeline.currentTime` will roughly correspond to [`Performance.now()`](https://www.w3.org/TR/hr-time/#dom-performance-now)[[HR-TIME]](https://www.w3.org/TR/web-animations-1/#biblio-hr-time) with the exception that `document.timeline.currentTime` does not change in between calls to the [update animations and send events](https://www.w3.org/TR/web-animations-1/#update-animations-and-send-events) procedure.

### 4.4. Animations[](https://www.w3.org/TR/web-animations-1/#animations)

_This section is non-normative_

The children of a [timeline](https://www.w3.org/TR/web-animations-1/#timeline) are called _animations_. An animation takes an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) which is a static description of some timed behavior and binds it to a timeline so that it runs. An animation also allows run-time control of the connection between the animation effect and its timeline by providing pausing, seeking, and speed control. The relationship between an animation and an animation effect is analogous to that of a DVD player and a DVD.

An animation connects a single [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect), called its associated effect, to a [timeline](https://www.w3.org/TR/web-animations-1/#timeline) and provides playback control. Both of these associations are optional and configurable such that an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) may have no [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) or timeline at a given moment.

An [animation’s](https://www.w3.org/TR/web-animations-1/#concept-animation)document for timing is the `Document` with which its [timeline](https://www.w3.org/TR/web-animations-1/#timeline) is [associated](https://www.w3.org/TR/web-animations-1/#timeline-associated-with-a-document). If an animation is not associated with a timeline, or its timeline is not associated with a document, then it has no [document for timing](https://www.w3.org/TR/web-animations-1/#animation-document-for-timing).

An [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)’s start time is the [time value](https://www.w3.org/TR/web-animations-1/#time-value) of its [timeline](https://www.w3.org/TR/web-animations-1/#timeline) when its [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) is scheduled to begin playback. An animation’s start time is initially [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

An [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) also maintains a hold time[time value](https://www.w3.org/TR/web-animations-1/#time-value) which is used to fix the animation’s output time value, called its [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time), in circumstances such as pausing. The [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is initially [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

In order to establish the relative ordering of conflicting [animations](https://www.w3.org/TR/web-animations-1/#concept-animation), animations are appended to a global animation list in the order in which they are created. Certain [classes of animations](https://www.w3.org/TR/web-animations-1/#animation-class), however, may provide alternative means of ordering animations (see [§ 5.4.1 Animation classes](https://www.w3.org/TR/web-animations-1/#animation-classes)).

#### 4.4.1. Setting the timeline of an animation[](https://www.w3.org/TR/web-animations-1/#setting-the-timeline)

The procedure to set the timeline of an animation, animation, to new timeline which may be null, is as follows:

1.   Let old timeline be the current [timeline](https://www.w3.org/TR/web-animations-1/#timeline) of animation, if any.

2.   If new timeline is the same object as old timeline, abort this procedure.

3.   Let the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) of animation be new timeline.

4.   If the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of animation is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), make animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time)unresolved.

Note: This step ensures that the [finished play state](https://www.w3.org/TR/web-animations-1/#play-state-finished) of animation is not "sticky" but is re-evaluated based on its updated [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time).

5.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to false, and the synchronously notify flag set to false.

#### 4.4.2. Setting the associated effect of an animation[](https://www.w3.org/TR/web-animations-1/#setting-the-associated-effect)

The procedure to set the associated effect of an animation, animation, to new effect which may be null, is as follows:

1.   Let old effect be the current [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) of animation, if any.

2.   If new effect is the same object as old effect, abort this procedure.

3.   If animation has a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), reschedule that task to run as soon as animation is [ready](https://www.w3.org/TR/web-animations-1/#ready).

4.   If animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task), reschedule that task to run as soon as animation is [ready](https://www.w3.org/TR/web-animations-1/#ready) to play new effect.

5.   If new effect is not `null` and if new effect is the [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) of another [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), previous animation, run the procedure to [set the associated effect of an animation](https://www.w3.org/TR/web-animations-1/#animation-set-the-associated-effect-of-an-animation) (this procedure) on previous animation passing null as new effect.

6.   Let the [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) of animation be new effect.

7.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to false, and the synchronously notify flag set to false.

#### 4.4.3. The current time of an animation[](https://www.w3.org/TR/web-animations-1/#the-current-time-of-an-animation)

[Animations](https://www.w3.org/TR/web-animations-1/#concept-animation) provide a [time value](https://www.w3.org/TR/web-animations-1/#time-value) to their [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) called the animation’s current time.

The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is calculated from the first matching condition from below:

If the animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), 
The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is the animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time).

If _any_ of the following are true:

1.   the animation has no associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline), or

2.   the associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline) is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline), or

3.   the animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time value.

Otherwise, 
> ```
> current time =
>     (timeline time - start time)
>     × playback rate
> ```

Where timeline time is the current [time value](https://www.w3.org/TR/web-animations-1/#time-value) of the associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline). The [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) value is defined in [§ 4.4.15 Speed control](https://www.w3.org/TR/web-animations-1/#speed-control).

#### 4.4.4. Setting the current time of an animation[](https://www.w3.org/TR/web-animations-1/#setting-the-current-time-of-an-animation)

The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of an animation can be set to a new value to _seek_ the animation. The procedure for setting the current time is defined in two parts.

The procedure to silently set the current time of an animation, animation, to seek time is as follows:

1.   If seek time is an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time value, then perform the following steps.

    1.   If the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), then [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError.

    2.   Abort these steps.

2.   Update either animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) or [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) as follows:

If _any_ of the following conditions are true:

    *   animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), or

    *   animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), or

    *   animation has no associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline) or the associated timeline is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline), or

    *   animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is 0,

Set animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) to seek time.

Otherwise, 
Set animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) to the result of evaluating `timeline time - (seek time / playback rate)` where timeline time is the current [time value](https://www.w3.org/TR/web-animations-1/#time-value) of [timeline](https://www.w3.org/TR/web-animations-1/#timeline) associated with animation.

3.   If animation has no associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline) or the associated timeline is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline), make animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

This preserves the invariant that when we don’t have an active timeline it is only possible to set _either_ the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time)_or_ the animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time).

4.   Make animation’s [previous current time](https://www.w3.org/TR/web-animations-1/#previous-current-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

The procedure to set the current time of an animation, animation, to seek time is as follows:

1.   Run the steps to [silently set the current time](https://www.w3.org/TR/web-animations-1/#animation-silently-set-the-current-time) of animation to seek time.

2.   If animation has a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), synchronously complete the pause operation by performing the following steps:

    1.   Set animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) to seek time.

    2.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) to animation.

    3.   Make animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

    4.   Cancel the [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task).

    5.   [Resolve](https://webidl.spec.whatwg.org/#resolve)animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) with animation.

3.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to true, and the synchronously notify flag set to false.

#### 4.4.5. Setting the start time of an animation[](https://www.w3.org/TR/web-animations-1/#setting-the-start-time-of-an-animation)

The procedure to set the start time of [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation, to new start time, is as follows:

1.   Let timeline time be the current [time value](https://www.w3.org/TR/web-animations-1/#time-value) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that animation is associated with. If there is no timeline associated with animation or the associated timeline is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline), let the timeline time be [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

2.   If timeline time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) and new start time is resolved, make animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time)unresolved.

This preserves the invariant that when we don’t have an active timeline it is only possible to set _either_ the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time)_or_ the animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time).

3.   Let previous current time be animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time).

Note: This is the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) after applying the changes from the previous step which may cause the current time to become [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

4.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

5.   Set animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) to new start time.

6.   Update animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) based on the first matching condition from the following,

If new start time is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), 
If animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is not zero, make animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

Otherwise (new start time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)), 
Set animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) to previous current time even if previous current time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved). 
7.   If animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) or a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), cancel that task and [resolve](https://webidl.spec.whatwg.org/#resolve)animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) with animation.

8.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to true, and the synchronously notify flag set to false.

#### 4.4.6. Waiting for the associated effect[](https://www.w3.org/TR/web-animations-1/#waiting-for-the-associated-effect)

_This section is non-normative_

Some operations performed by an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) may not occur instantaneously. For example, some user agents may delegate the playback of an animation to a separate process or to specialized graphics hardware each of which may incur some setup overhead.

If such an animation is timed from the moment when the animation was triggered there may be a significant jump between the first and second frames of the animation corresponding to the setup time involved.

To avoid this problem, Web Animations typically begins timing animations from the moment when the first frame of the animation is complete. This is represented by an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) on the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) which becomes resolved when the animation is [ready](https://www.w3.org/TR/web-animations-1/#ready). Content may opt out of this behavior by setting the start time to a resolved[time value](https://www.w3.org/TR/web-animations-1/#time-value).

An animation is ready at the first moment where _both_ of the following conditions are true:

*   the user agent has completed any setup required to begin the playback of the animation’s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) including rendering the first frame of any [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect).

*   the animation is associated with a [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that is not [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline).

#### 4.4.7. The current ready promise[](https://www.w3.org/TR/web-animations-1/#the-current-ready-promise)

Each [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) has a current ready promise. The [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) is initially a resolved [Promise](http://www.ecma-international.org/ecma-262/6.0/#sec-promise-objects) created using the procedure to [create a new resolved Promise](https://webidl.spec.whatwg.org/#a-promise-resolved-with) with the animation itself as its value and created in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of the animation.

The object is replaced with a new [Promise object](http://www.ecma-international.org/ecma-262/6.0/#sec-promise-objects) every time the animation queues a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) or a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task) when it previously did not have a pending task, or when the animation is canceled (see [§ 4.4.14 Canceling an animation](https://www.w3.org/TR/web-animations-1/#canceling-an-animation-section)).

Note that since the same object is used for both pending play and pending pause requests, authors are advised to check the state of the animation when the [Promise object](http://www.ecma-international.org/ecma-262/6.0/#sec-promise-objects) is resolved.

For example, in the following code fragment, the state of the animation will be [running](https://www.w3.org/TR/web-animations-1/#play-state-running) when the [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) is resolved. This is because the `play` operation occurs while a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) is still queued and hence the current ready promise is re-used.

animation.pause();
animation.ready.then(function() {
  // Displays 'running'
  alert(animation.playState);
});
animation.play();

#### 4.4.8. Playing an animation[](https://www.w3.org/TR/web-animations-1/#playing-an-animation-section)

The procedure to play an animation, animation, given a flag auto-rewind, is as follows:

1.   Let aborted pause be a boolean flag that is true if animation has a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), and false otherwise.

2.   Let has pending ready promise be a boolean flag that is initially false.

3.   Let seek time be a [time value](https://www.w3.org/TR/web-animations-1/#time-value) that is initially [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

4.   If the auto-rewind flag is true, perform the steps corresponding to the _first_ matching condition from the following, if any:

If animation’s [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate) ≥ 0, and animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is _either_:

    *   [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), or

    *   less than zero, or

    *   greater than or equal to [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end),

Set seek time to zero.

If animation’s [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate)< 0, and animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is _either_:

    *   [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), or

    *   less than or equal to zero, or

    *   greater than [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end),

5.   If the following three conditions are _all_ satisfied:

    *   seek time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), and

    *   animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), and

    *   animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved),

set seek time to zero.

Note: The above step ensures that this procedure will play an idle animation regardless of the setting of the auto-rewind flag.

6.   Let has finite timeline be true if animation has an associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that is not [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline).

7.   If seek time is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved),

If has finite timeline is true, 
    1.   Set animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) to seek time.

    2.   Let animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

    3.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

Otherwise, 
Set animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) to seek time.

8.   If animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), let its [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) be unresolved.

9.   If animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) or a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task),

    1.   Cancel that task.

    2.   Set has pending ready promise to true.

10.   If the following four conditions are _all_ satisfied:

    *   animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), and

    *   seek time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), and

    *   aborted pause is false, and

    *   animation does _not_ have a [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate),

abort this procedure.

11.   If has pending ready promise is false, let animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise) in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of animation.

12.   Schedule a task to run as soon as animation is [ready](https://www.w3.org/TR/web-animations-1/#ready). The task shall perform the following steps:

    1.   Assert that at least one of animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) or [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved).

    2.   Let ready time be the [time value](https://www.w3.org/TR/web-animations-1/#time-value) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) associated with animation at the moment when animation became [ready](https://www.w3.org/TR/web-animations-1/#ready).

    3.   Perform the steps corresponding to the first matching condition below, if any:

If animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), 
        1.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

        2.   Let new start time be the result of evaluating `ready time - hold time / playback rate` for animation. If the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is zero, let new start time be simply ready time.

        3.   Set the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of animation to new start time.

        4.   If animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is not 0, make animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

If animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is resolved and animation has a [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate), 
        1.   Let current time to match be the result of evaluating `(ready time - start time) × playback rate` for animation.

        2.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

        3.   If animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is zero, let animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be current time to match.

        4.   Let new start time be the result of evaluating `ready time - current time to match / playback rate` for animation. If the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is zero, let new start time be simply ready time.

        5.   Set the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of animation to new start time.

    4.   [Resolve](https://webidl.spec.whatwg.org/#resolve)animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) with animation.

    5.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to false, and the synchronously notify flag set to false.

Note that the order of the above two steps is important since it means that an animation with zero-length [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) will resolve its [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) before its [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise).

So long as the above task is scheduled but has yet to run, animation is described as having a pending play task. While the task is running, however, animation does _not_ have a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task).

If a user agent determines that animation is immediately [ready](https://www.w3.org/TR/web-animations-1/#ready), it may schedule the above task as a microtask such that it runs at the next [microtask checkpoint](https://html.spec.whatwg.org/multipage/webappapis.html#perform-a-microtask-checkpoint), but it must _not_ perform the task synchronously.

The above requirement to run the [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) asynchronously ensures that code such as the following behaves consistently between implementations:

animation.play();
animation.ready.then(
  () => { console.log('Playback commenced'); },
  () => { console.log('Playback was canceled'); }
);
// Suppose some condition requires playback to be canceled...
animation.cancel();
// "Playback was canceled" will be printed to the console.

In the above code, were the [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) run synchronously, the [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) would not be rejected.

13.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to false, and the synchronously notify flag set to false.

#### 4.4.9. Pausing an animation[](https://www.w3.org/TR/web-animations-1/#pausing-an-animation-section)

Whenever an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) has an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[start time](https://www.w3.org/TR/web-animations-1/#animation-start-time), its [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) will be suspended.

As with [playing an animation](https://www.w3.org/TR/web-animations-1/#play-an-animation), pausing may not happen instantaneously (see [§ 4.4.6 Waiting for the associated effect](https://www.w3.org/TR/web-animations-1/#waiting-for-the-associated-effect)). For example, if animation is performed by a separate process, it may be necessary to synchronize the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) to ensure that it reflects the state drawn by the animation process.

The procedure to pause an animation, animation, is as follows:

1.   If animation has a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), abort these steps.

2.   If the [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) of animation is [paused](https://www.w3.org/TR/web-animations-1/#play-state-paused), abort these steps.

3.   Let seek time be a [time value](https://www.w3.org/TR/web-animations-1/#time-value) that is initially [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

4.   Let has finite timeline be true if animation has an associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that is not [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline).

5.   If the animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), perform the steps according to the first matching condition from below:

If animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is ≥ 0, 
Set seek time to zero.

Otherwise,  
6.   If seek time is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved),

If has finite timeline is true, 
Set animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) to seek time.

Otherwise, 
Set animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) to seek time. 
7.   Let has pending ready promise be a boolean flag that is initially false.

8.   If animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task), cancel that task and let has pending ready promise be true.

9.   If has pending ready promise is false, set animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) to [a new promise](https://webidl.spec.whatwg.org/#a-new-promise) in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of animation.

10.   Schedule a task to be executed at the first possible moment where _both_ of the following conditions are true:

    *   the user agent has performed any processing necessary to suspend the playback of animation’s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect), if any.

    *   the animation is associated with a [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that is not [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline).

The task shall perform the following steps:

    1.   Let ready time be the time value of the timeline associated with animation at the moment when the user agent completed processing necessary to suspend playback of animation’s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect).

    2.   If animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved) and its [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is _not_ resolved, let animation’s hold time be the result of evaluating `(ready time - start time) × playback rate`.

Note: The [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) might be already set if the animation is [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished), or if the animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task). In either case we want to preserve the hold time as we enter the [paused](https://www.w3.org/TR/web-animations-1/#play-state-paused) state.

    3.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

    4.   Make animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) unresolved.

    5.   [Resolve](https://webidl.spec.whatwg.org/#resolve)animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) with animation.

    6.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to false, and the synchronously notify flag set to false.

So long as the above task is scheduled but has yet to run, animation is described as having a pending pause task. While the task is running, however, animation does _not_ have a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task).

As with the [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task), the user agent must run the [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task) asynchronously, although that may be as soon as the next [microtask checkpoint](https://html.spec.whatwg.org/multipage/webappapis.html#perform-a-microtask-checkpoint).

11.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to false, and the synchronously notify flag set to false.

#### 4.4.10. Reaching the end[](https://www.w3.org/TR/web-animations-1/#reaching-the-end)

_This section is non-normative_

DVD players or cassette players typically continue playing until they reach the end of their media at which point they stop. If such players are able to play in reverse, they typically stop playing when they reach the beginning of their media. In order to emulate this behavior and to provide consistency with HTML’s [media elements](https://html.spec.whatwg.org/multipage/embedded-content.html#media-element)[[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html), the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of Web Animations' animations do not play forwards beyond the [end time](https://www.w3.org/TR/web-animations-1/#end-time) of their [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) or play backwards past time zero.

An animation that has reached the natural boundary of its playback range is said to have _finished_.

Graphically, the effect of limiting the current time is shown below.

![Image 3: The effect of limiting the current time of an animation.](https://www.w3.org/TR/web-animations-1/images/limiting.svg)

 The effect of limiting the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) with a start time of 1s, an [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) of length 3s, and a positive [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate). After the current time of the animation reaches the end of the associated effect, it is capped at 3s. 

It is possible, however, to _seek_ the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) to a time past the end of the [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect). When doing so, the current time will not progress but the animation will act as if it had been paused at the seeked time.

This allows, for example, seeking the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of an animation with _no_[associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) to 5s. If associated effect with an [end time](https://www.w3.org/TR/web-animations-1/#end-time) later than 5s is later associated with the animation, playback will begin from the 5s mark.

Similar behavior to the above scenario may arise when the length of an animation’s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) changes.

Similarly, when the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is negative, the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) does not progress past time zero.

#### 4.4.11. The current finished promise[](https://www.w3.org/TR/web-animations-1/#the-current-finished-promise)

Each animation has a current finished promise. The [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) is initially a pending [Promise](http://www.ecma-international.org/ecma-262/6.0/#sec-promise-objects) object.

The object is replaced with a new [promise](http://www.ecma-international.org/ecma-262/6.0/#sec-promise-objects) every time the animation leaves the [finished play state](https://www.w3.org/TR/web-animations-1/#play-state-finished).

#### 4.4.12. Updating the finished state[](https://www.w3.org/TR/web-animations-1/#updating-the-finished-state)

For an animation with a positive [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate), the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) continues to increase until it reaches the [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end).

The associated effect end of an animation is equal to the [end time](https://www.w3.org/TR/web-animations-1/#end-time) of the animation’s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect). If the animation has no associated effect, the [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end) is zero.

For an animation with a negative [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate), the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) continues to decrease until it reaches zero.

A running animation that has reached this boundary (or overshot it) and has a [resolved](https://www.w3.org/TR/web-animations-1/#unresolved)[start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is said to be [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished).

The crossing of this boundary is checked on each modification to the animation object using the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) defined below. This procedure is also run as part of the [update animations and send events](https://www.w3.org/TR/web-animations-1/#update-animations-and-send-events) procedure. In both cases the did seek flag, defined below, is set to false.

For each animation, the user agent maintains a previous current time[time value](https://www.w3.org/TR/web-animations-1/#time-value) that is originally [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

Whilst during normal playback the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is limited to the boundaries described above, it is possible to seek the current time of an animation to times outside those boundaries using the procedure to [set the current time](https://www.w3.org/TR/web-animations-1/#animation-set-the-current-time) of an animation.

The procedure to update an animation’s finished state for animation, given a flag did seek (to indicate if the update is being performed after [setting the current time](https://www.w3.org/TR/web-animations-1/#animation-set-the-current-time)), and a flag synchronously notify (to indicate the update was called in a context where we expect finished event queueing and finished promise resolution to happen immediately, if at all) is as follows:

1.   Let the unconstrained current time be the result of calculating the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) substituting an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time value for the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) if did seek is false. If did seek is true, the unconstrained current time is equal to the current time.

Note: This is required to accommodate timelines that may change direction. Without this definition, a once-finished animation would remain finished even when its timeline progresses in the opposite direction.

2.   If _all three_ of the following conditions are true,

    *   the unconstrained current time is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), _and_

    *   animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), _and_

    *   animation does _not_ have a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) or a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task),

then update animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) based on the first matching condition for animation from below, if any:

If [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate)> 0 and unconstrained current time is greater than or equal to [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end), 
If did seek is true, let the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be the value of unconstrained current time.

If did seek is false, let the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be the maximum value of [previous current time](https://www.w3.org/TR/web-animations-1/#previous-current-time) and [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end). If the previous current time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), let the hold time be associated effect end.

If [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate)< 0 and unconstrained current time is less than or equal to 0, 
If did seek is true, let the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be the value of unconstrained current time.

If did seek is false, let the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be the minimum value of [previous current time](https://www.w3.org/TR/web-animations-1/#previous-current-time) and zero. If the previous current time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), let the hold time be zero.

If [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) ≠ 0, and animation is associated with an [active timeline](https://www.w3.org/TR/web-animations-1/#inactive-timeline), 
Perform the following steps:

    1.   If did seek is true and the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), let animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) be equal to the result of evaluating `timeline time - (hold time / playback rate)` where timeline time is the current [time value](https://www.w3.org/TR/web-animations-1/#time-value) of [timeline](https://www.w3.org/TR/web-animations-1/#timeline) associated with animation.

    2.   Let the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

3.   Set the [previous current time](https://www.w3.org/TR/web-animations-1/#previous-current-time) of animation be the result of calculating its [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time).

4.   Let current finished state be true if the [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) of animation is [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished). Otherwise, let it be false.

5.   If current finished state is true and the [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) is not yet resolved, perform the following steps:

    1.   Let finish notification steps refer to the following procedure:

        1.   If animation’s [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) is not equal to [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished), abort these steps.

        2.   [Resolve](https://webidl.spec.whatwg.org/#resolve)animation’s [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) object with animation.

        3.   [Create](https://dom.spec.whatwg.org/#concept-event-create) an `AnimationPlaybackEvent`, finishEvent.

        4.   Set finishEvent’s `type` attribute to [finish](https://www.w3.org/TR/web-animations-1/#finish-event).

        5.   Set finishEvent’s `currentTime` attribute to the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of animation.

        6.   Set finishEvent’s `timelineTime` attribute to the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) with which animation is associated. If animation is not associated with a timeline, or the timeline is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline), let `timelineTime` be `null`.

        7.   If animation has a [document for timing](https://www.w3.org/TR/web-animations-1/#animation-document-for-timing), then append finishEvent to its document for timing's [pending animation event queue](https://www.w3.org/TR/web-animations-1/#pending-animation-event-queue) along with its target, animation. For the [scheduled event time](https://www.w3.org/TR/web-animations-1/#scheduled-event-time), use the result of [converting](https://www.w3.org/TR/web-animations-1/#animation-time-to-origin-relative-time)animation’s [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end) to an origin-relative time.

Otherwise, [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) to [dispatch](https://dom.spec.whatwg.org/#concept-event-dispatch)finishEvent at animation. The task source for this task is the [DOM manipulation task source](https://html.spec.whatwg.org/multipage/webappapis.html#dom-manipulation-task-source).

    2.   If synchronously notify is true, cancel any queued microtask to run the [finish notification steps](https://www.w3.org/TR/web-animations-1/#finish-notification-steps) for this animation, and run the finish notification steps immediately.

Otherwise, if synchronously notify is false, [queue a microtask](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-microtask) to run [finish notification steps](https://www.w3.org/TR/web-animations-1/#finish-notification-steps) for animation unless there is already a microtask queued to run those steps for animation.

6.   If current finished state is false and animation’s [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) is already resolved, set animation’s current finished promise to [a new promise](https://webidl.spec.whatwg.org/#a-new-promise) in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of animation.

Typically, notification about the finished state of an animation is performed asynchronously. This allows for the animation to temporarily enter the [finished play state](https://www.w3.org/TR/web-animations-1/#play-state-finished) without triggering events to be fired or promises to be resolved.

For example, in the following code fragment, `animation` temporarily enters the finished state. If notification of the finished state occurred synchronously this code would cause the [finish event](https://www.w3.org/TR/web-animations-1/#finish-event) to be queued and the [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) to be resolved. However, if we reverse the order of the two statements such that the `iterations` is updated first, this would not happen. To avoid this surprising behavior, notification about the finished state of an animation is typically performed asynchronously.

var animation = elem.animate({ left: '100px' }, 2000);
animation.playbackRate = 2;
animation.currentTime = 1000; // animation is now finished
animation.effect.updateTiming({ iterations: 2 }); // animation is no longer finished

The one exception to this asynchronous behavior is when the [finish an animation](https://www.w3.org/TR/web-animations-1/#finish-an-animation) procedure is performed (typically by calling the `finish()` method). In this case the author’s intention to finish the animation is clear so the notification about the finished state of the animation occurs synchronously as demonstrated below.

var animation = elem.animate({ left: '100px' }, 1000);
animation.finish(); // finish event is queued immediately and finished promise
                    // is resolved despite the fact that the following statement
                    // causes the animation to leave the finished state
animation.currentTime = 0;

Note that like the procedure to [finish an animation](https://www.w3.org/TR/web-animations-1/#finish-an-animation), the procedure to [cancel an animation](https://www.w3.org/TR/web-animations-1/#cancel-an-animation) similarly queues the [cancel event](https://www.w3.org/TR/web-animations-1/#cancel-event) and rejects the [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) and [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) in a _synchronous_ manner.

#### 4.4.13. Finishing an animation[](https://www.w3.org/TR/web-animations-1/#finishing-an-animation-section)

An animation can be advanced to the natural end of its current playback direction by using the procedure to finish an animation for animation defined below:

1.   If animation’s [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate) is zero, or if animation’s effective playback rate> 0 and [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end) is infinity, [throw](https://webidl.spec.whatwg.org/#dfn-throw) an "`InvalidStateError`" `DOMException` and abort these steps.

2.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) to animation.

3.   Set limit as follows:

If [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate)> 0, 
Let limit be [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end).

Otherwise, 
Let limit be zero. 
4.   [Silently set the current time](https://www.w3.org/TR/web-animations-1/#animation-silently-set-the-current-time) to limit.

5.   If animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) and animation has an associated [active](https://www.w3.org/TR/web-animations-1/#inactive-timeline)[timeline](https://www.w3.org/TR/web-animations-1/#timeline), let the start time be the result of evaluating 
```
timeline time -
(limit / playback rate)
```
 where timeline time is the current [time value](https://www.w3.org/TR/web-animations-1/#time-value) of the associated timeline.

6.   If there is a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task) and [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved),

    1.   Let the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) be [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

Typically the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time) will already be unresolved except in the case when the animation was previously [idle](https://www.w3.org/TR/web-animations-1/#play-state-idle).

    2.   Cancel the [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task).

    3.   [Resolve](https://webidl.spec.whatwg.org/#resolve) the [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) of animation with animation.

7.   If there is a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) and [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), cancel that task and [resolve](https://webidl.spec.whatwg.org/#resolve) the [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) of animation with animation.

8.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to true, and the synchronously notify flag set to true.

#### 4.4.14. Canceling an animation[](https://www.w3.org/TR/web-animations-1/#canceling-an-animation-section)

An animation can be canceled which causes the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) to become [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) hence removing any effects caused by the [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect).

The procedure to cancel an animation for animation is as follows:

1.   If animation’s [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) is _not_[idle](https://www.w3.org/TR/web-animations-1/#play-state-idle), perform the following steps:

    1.   Run the procedure to [reset an animation’s pending tasks](https://www.w3.org/TR/web-animations-1/#animation-reset-an-animations-pending-tasks) on animation.

    2.   [Reject](https://webidl.spec.whatwg.org/#reject) the [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) with a DOMException named "AbortError".

    3.   Set the [[PromiseIsHandled]] internal slot of the [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) to true.

    4.   Let [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) be [a new promise](https://webidl.spec.whatwg.org/#a-new-promise) in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of animation.

    5.   [Create](https://dom.spec.whatwg.org/#concept-event-create) an `AnimationPlaybackEvent`, cancelEvent.

    6.   Set cancelEvent’s `type` attribute to [cancel](https://www.w3.org/TR/web-animations-1/#cancel-event).

    7.   Set cancelEvent’s `currentTime` to `null`.

    8.   Let timeline time be the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) with which animation is associated. If animation is not associated with an [active timeline](https://www.w3.org/TR/web-animations-1/#inactive-timeline), let timeline time be n [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

    9.   Set cancelEvent’s `timelineTime` to timeline time. If timeline time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), set it to `null`.

    10.   If animation has a [document for timing](https://www.w3.org/TR/web-animations-1/#animation-document-for-timing), then append cancelEvent to its document for timing's [pending animation event queue](https://www.w3.org/TR/web-animations-1/#pending-animation-event-queue) along with its target, animation. If animation is associated with an [active timeline](https://www.w3.org/TR/web-animations-1/#inactive-timeline) that defines a procedure to [convert timeline times to origin-relative time](https://www.w3.org/TR/web-animations-1/#timeline-time-to-origin-relative-time), let the [scheduled event time](https://www.w3.org/TR/web-animations-1/#scheduled-event-time) be the result of applying that procedure to timeline time. Otherwise, the scheduled event time is an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

Otherwise, [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) to [dispatch](https://dom.spec.whatwg.org/#concept-event-dispatch)cancelEvent at animation. The task source for this task is the [DOM manipulation task source](https://html.spec.whatwg.org/multipage/webappapis.html#dom-manipulation-task-source).

2.   Make animation’s [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

3.   Make animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time)[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

The procedure to reset an animation’s pending tasks for animation is as follows:

1.   If animation does not have a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) or a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), abort this procedure.

2.   If animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task), cancel that task.

3.   If animation has a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), cancel that task.

4.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

5.   [Reject](https://webidl.spec.whatwg.org/#reject)animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) with a DOMException named "AbortError".

6.   Set the [[PromiseIsHandled]] internal slot of animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) to true.

7.   Let animation’s [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) be the result of [creating a new resolved Promise object](https://webidl.spec.whatwg.org/#a-promise-resolved-with) with value animation in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of animation.

#### 4.4.15. Speed control[](https://www.w3.org/TR/web-animations-1/#speed-control)

The rate of play of an animation can be controlled by setting its _playback rate_. For example, setting a playback rate of 2 will cause the animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) to increase at twice the rate of its [timeline](https://www.w3.org/TR/web-animations-1/#timeline). Similarly, a playback rate of -1 will cause the animation’s current time to decrease at the same rate as the [time values](https://www.w3.org/TR/web-animations-1/#time-value) from its timeline increase.

[Animations](https://www.w3.org/TR/web-animations-1/#concept-animation) have a playback rate that provides a scaling factor from the rate of change of the associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline)’s [time values](https://www.w3.org/TR/web-animations-1/#time-value) to the animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time). The [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is initially 1.

Setting an animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) to zero effectively pauses the animation (however, the [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) does not necessarily become [paused](https://www.w3.org/TR/web-animations-1/#play-state-paused)).

##### 4.4.15.1. Setting the playback rate of an animation[](https://www.w3.org/TR/web-animations-1/#setting-the-playback-rate-of-an-animation)

The procedure to set the playback rate of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation to new playback rate is as follows:

1.   Clear any [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) on animation.

2.   Let previous time be the value of the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of animation before changing the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate).

3.   Let previous playback rate be the current [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate) of animation.

4.   Set the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) to new playback rate.

5.   Perform the steps corresponding to the _first_ matching condition from the following, if any:

If animation is associated with a [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline)[timeline](https://www.w3.org/TR/web-animations-1/#timeline) and the previous time is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), 
[set the current time](https://www.w3.org/TR/web-animations-1/#animation-set-the-current-time) of animation to previous time.

If animation is associated with a non-null [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that is not [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline), the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of animation is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved), [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end) is not infinity, and _either_:

    *   the previous playback rate< 0 and the new playback rate ≥ 0, or

    *   the previous playback rate ≥ 0 and the new playback rate< 0,

Set animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) to the result of evaluating `associated effect end - start time` for animation.

Note: This effectively flips the animation start/end times on non-monotonic timelines preserving the relative offset of the start time from the other direction.

##### 4.4.15.2. Seamlessly updating the playback rate of an animation[](https://www.w3.org/TR/web-animations-1/#seamlessly-updating-the-playback-rate-of-an-animation)

For an in-flight animation that is running on another process or thread, the procedure to [set the playback rate](https://www.w3.org/TR/web-animations-1/#set-the-playback-rate) may cause the animation to jump if the process or thread running the animation is not currently synchronized with the process or thread performing the update.

In order to produce seamless changes to the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation’s may have a pending playback rate that defines a playback rate to be applied after any necessary synchronization has taken place (for the case of animations running in a different thread or process).

Initially the [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is unset.

The effective playback rate of an animation is its [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate), if set, otherwise it is the animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate).

When an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation, is to apply any pending playback rate the following steps are performed:

1.   If animation does not have a [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate), abort these steps.

2.   Set animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) to its [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate).

3.   Clear animation’s [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate).

The procedure to seamlessly update the playback rate an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation, to new playback rate preserving its [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is as follows:

1.   Let previous play state be animation’s [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state).

Note: It is necessary to record the play state before updating animation’s [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate) since, in the following logic, we want to immediately apply the [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) of animation if it is _currently_[finished](https://www.w3.org/TR/web-animations-1/#play-state-finished) regardless of whether or not it will still be finished after we apply the pending playback rate.

2.   Let animation’s [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) be new playback rate.

3.   Perform the steps corresponding to the first matching condition from below:

If animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) or a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), 
Abort these steps.

Note: The different types of pending tasks will apply the [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) when they run so there is no further action required in this case.

If previous play state is [idle](https://www.w3.org/TR/web-animations-1/#play-state-idle) or [paused](https://www.w3.org/TR/web-animations-1/#play-state-paused), or animation’s [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), 
[Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

Note: the second condition above is required so that if we have a [running](https://www.w3.org/TR/web-animations-1/#play-state-running) animation with an unresolved current time and no pending play task, we do not attempt to play it below.

If previous play state is [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished), 
    1.   Let the unconstrained current time be the result of calculating the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of animation substituting an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time value for the [hold time](https://www.w3.org/TR/web-animations-1/#animation-hold-time).

    2.   Let animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) be the result of evaluating the following expression:

> `timeline time - (unconstrained current time / pending playback rate)`

Where timeline time is the current [time value](https://www.w3.org/TR/web-animations-1/#time-value) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) associated with animation.

If [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) is zero, let animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) be timeline time.

    3.   [Apply any pending playback rate](https://www.w3.org/TR/web-animations-1/#apply-any-pending-playback-rate) on animation.

    4.   Run the procedure to [update an animation’s finished state](https://www.w3.org/TR/web-animations-1/#update-an-animations-finished-state) for animation with the did seek flag set to false, and the synchronously notify flag set to false.

Otherwise, 
Run the procedure to [play an animation](https://www.w3.org/TR/web-animations-1/#play-an-animation) for animation with the auto-rewind flag set to false.

#### 4.4.16. Reversing an animation[](https://www.w3.org/TR/web-animations-1/#reversing-an-animation-section)

The procedure to reverse an animation of [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)animation is as follows:

1.   If there is no [timeline](https://www.w3.org/TR/web-animations-1/#timeline) associated with animation, or the associated timeline is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline)[throw](https://webidl.spec.whatwg.org/#dfn-throw) an "`InvalidStateError`" `DOMException` and abort these steps.

2.   Let original pending playback rate be animation’s [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate).

3.   Let animation’s [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) be the additive inverse of its [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate) (i.e. `-effective playback rate`).

4.   Run the steps to [play an animation](https://www.w3.org/TR/web-animations-1/#play-an-animation) for animation with the auto-rewind flag set to true.

If the steps to [play an animation](https://www.w3.org/TR/web-animations-1/#play-an-animation) throw an exception, set animation’s [pending playback rate](https://www.w3.org/TR/web-animations-1/#pending-playback-rate) to original pending playback rate and propagate the exception.

#### 4.4.17. Play states[](https://www.w3.org/TR/web-animations-1/#play-states)

An [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) may be described as being in one of the following play states for each of which, a non-normative description is also provided:

[idle](https://www.w3.org/TR/web-animations-1/#play-state-idle)
The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of the animation is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) and the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of the animation is unresolved and there are no pending tasks. In this state the animation has no effect.

[running](https://www.w3.org/TR/web-animations-1/#play-state-running)
The animation has a resolved [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) that changes on each [animation frame](https://www.w3.org/TR/web-animations-1/#animation-frame) (provided the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is not zero and the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) is [active](https://www.w3.org/TR/web-animations-1/#inactive-timeline) and [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline)).

[paused](https://www.w3.org/TR/web-animations-1/#play-state-paused)
The animation has been suspended and the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is no longer changing.

[finished](https://www.w3.org/TR/web-animations-1/#play-state-finished)
The animation has reached the natural boundary of its playback range and the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is no longer updating.

The [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) of [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation, at a given moment is the state corresponding to the _first_ matching condition from the following:

_All_ of the following conditions are true:

*   The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of animation is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), _and_

*   the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of animation is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), _and_

*   animation does _not_ have _either_ a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task)_or_ a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task),

→ idle

_Either_ of the following conditions are true:

*   animation has a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task), _or_

*   _both_ the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of animation is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)_and_ it does _not_ have a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task),

→ paused

For animation, [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) is [resolved](https://www.w3.org/TR/web-animations-1/#unresolved) and _either_ of the following conditions are true:

*   animation’s [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate)> 0 and [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) ≥ [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end); _or_

*   animation’s [effective playback rate](https://www.w3.org/TR/web-animations-1/#effective-playback-rate)< 0 and [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) ≤ 0,

→ finished

Otherwise, 
→ running

Note that the [paused play state](https://www.w3.org/TR/web-animations-1/#play-state-paused) effectively "wins" over the [finished play state](https://www.w3.org/TR/web-animations-1/#play-state-finished).

However, an animation that is paused outside of its natural playback range can be converted from a [paused](https://www.w3.org/TR/web-animations-1/#play-state-paused) animation into a [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished) animation without restarting by setting the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) such as below:

animation.effect.updateTiming({ duration: 5000 });
animation.currentTime = 4000;
animation.pause();
animation.ready.then(function() {
  animation.effect.updateTiming({ duration: 3000 });
  alert(animation.playState); // Displays 'paused'
  animation.startTime =
    document.timeline.currentTime - animation.currentTime * animation.playbackRate;
  alert(animation.playState); // Displays 'finished'
});

#### 4.4.18. Animation events[](https://www.w3.org/TR/web-animations-1/#animation-events-section)

Animation events include the [animation playback events](https://www.w3.org/TR/web-animations-1/#animation-playback-events) defined in this specification as well as the [events from CSS transitions](https://drafts.csswg.org/css-transitions/#transition-events)[[CSS-TRANSITIONS-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-transitions-1) and [events from CSS animations](https://drafts.csswg.org/css-animations/#events)[[CSS-ANIMATIONS-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-animations-1). Future specifications may extend this set with further types of [animation events](https://www.w3.org/TR/web-animations-1/#animation-events).

Each `Document` maintains a pending animation event queue that stores [animation events](https://www.w3.org/TR/web-animations-1/#animation-events) along with their corresponding event targets and scheduled event time. The [scheduled event time](https://www.w3.org/TR/web-animations-1/#scheduled-event-time) is a [time value](https://www.w3.org/TR/web-animations-1/#time-value) relative to the [time origin](https://html.spec.whatwg.org/multipage/webappapis.html#concept-settings-object-time-origin) representing when the event would ideally have been dispatched were animations updated at an infinitely high frequency. It is used by the procedure to [update animations and send events](https://www.w3.org/TR/web-animations-1/#update-animations-and-send-events) to sort queued animation events chronologically. Note that this value may be [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) if, for example, the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)'s [timeline](https://www.w3.org/TR/web-animations-1/#timeline) produces values that are unrelated to the time origin (e.g. a timeline that tracks scroll-position) or if the timeline is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline).

##### 4.4.18.1. Sorting animation events[](https://www.w3.org/TR/web-animations-1/#sorting-animation-events)

The following definitions are provided to assist with sorting queued events.

To convert an animation time to timeline time a [time value](https://www.w3.org/TR/web-animations-1/#time-value), time, that is relative to the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of an animation, animation, perform the following steps:

1.   If time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return time.

2.   If time is infinity, return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

3.   If animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is zero, return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

4.   If animation’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return an unresolved[time value](https://www.w3.org/TR/web-animations-1/#time-value).

5.   Return the result of calculating: `time × (1 / playback rate) + start time` (where playback rate and start time are the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) and [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of animation, respectively).

To convert a timeline time to an origin-relative time a [time value](https://www.w3.org/TR/web-animations-1/#time-value), time, that is expressed in the same scale as the time values of a [timeline](https://www.w3.org/TR/web-animations-1/#timeline), timeline, perform the following steps:

1.   Let timeline time be the result of [converting](https://www.w3.org/TR/web-animations-1/#animation-time-to-timeline-time)time from an animation time to a timeline time.

2.   If timeline time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return time.

3.   If animation is not associated with a [timeline](https://www.w3.org/TR/web-animations-1/#timeline), return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time value.

4.   If animation is associated with an [inactive timeline](https://www.w3.org/TR/web-animations-1/#inactive-timeline), return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time value.

5.   If there is no procedure to [convert a timeline time to an origin-relative time](https://www.w3.org/TR/web-animations-1/#timeline-time-to-origin-relative-time) for the timeline associated with animation, return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

6.   Return the result of [converting](https://www.w3.org/TR/web-animations-1/#timeline-time-to-origin-relative-time)timeline time to an origin-relative time using the procedure defined for the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) associated with animation.

##### 4.4.18.2. Animation playback events[](https://www.w3.org/TR/web-animations-1/#animation-playback-events-section)

As [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) play, they report changes to their status through animation playback events.

[Animation playback events](https://www.w3.org/TR/web-animations-1/#animation-playback-events) are a property of the timing model. As a result they are dispatched even when the [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is absent or has no observable result.

##### 4.4.18.3. Types of animation playback events[](https://www.w3.org/TR/web-animations-1/#animation-playback-event-types)

finish
Queued whenever an animation enters the [finished play state](https://www.w3.org/TR/web-animations-1/#play-state-finished).

cancel
Queued whenever an animation enters the [idle play state](https://www.w3.org/TR/web-animations-1/#play-state-idle) from another state. Creating a new [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) that is initially idle does _not_ generate a new [cancel event](https://www.w3.org/TR/web-animations-1/#cancel-event).

remove
Queued whenever an animation is automatically removed. See [§ 5.5 Replacing animations](https://www.w3.org/TR/web-animations-1/#replacing-animations).

### 4.5. Animation effects[](https://www.w3.org/TR/web-animations-1/#animation-effects)

An animation effect is an abstract term referring to an item in the timing hierarchy.

#### 4.5.1. Relationship between animation effects and animations[](https://www.w3.org/TR/web-animations-1/#animation-effects-and-animations)

The [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), if set, is a type of [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect). The associated effect of an animation is said to be associated with that animation. At a given moment, an animation effect can be [associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with at most one animation.

An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect), effect, is associated with a timeline, timeline, if effect is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) which, in turn, is associated with timeline.

#### 4.5.2. Types of animation effects[](https://www.w3.org/TR/web-animations-1/#types-of-animation-effects)

This specification defines a single type of [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect): [keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect). Subsequent levels of this specification will define further types of animation effects.

All types of [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) define a number of common properties which are described in the following sections.

#### 4.5.3. The active interval[](https://www.w3.org/TR/web-animations-1/#the-active-interval)

The period that an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is scheduled to run is called its [active interval](https://www.w3.org/TR/web-animations-1/#active-interval). Each animation effect has only one such interval.

The lower bound of the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) typically corresponds to the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) associated with this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) but may be shifted by a [start delay](https://www.w3.org/TR/web-animations-1/#start-delay) on the animation effect.

The upper bound of the interval is determined by the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration).

The relationship between the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time), [start delay](https://www.w3.org/TR/web-animations-1/#start-delay), and [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) is illustrated below.

![Image 4: Examples of the effect of the start delay on the endpoints
          of the active interval](https://www.w3.org/TR/web-animations-1/images/active-interval-examples.svg)

 Examples of the effect of the [start delay](https://www.w3.org/TR/web-animations-1/#start-delay) on the endpoints of the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval).  
 (a) An animation effect with no delay; the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) and beginning of the active interval are coincident.  
 (b) An animation effect with a positive delay; the beginning of the active interval is deferred by the delay.  
 (c) An animation effect with a negative delay; the beginning of the active interval is brought forward by the delay. 

An [end delay](https://www.w3.org/TR/web-animations-1/#end-delay) may also be specified but is primarily only of use when sequencing animations.

[Animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) define an active interval which is the period of time during which the effect is scheduled to produce its effect with the exception of [fill modes](https://www.w3.org/TR/web-animations-1/#fill-mode) which apply outside the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval).

The lower bound of the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) is defined by the [start delay](https://www.w3.org/TR/web-animations-1/#start-delay).

The start delay of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is a signed offset from the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) with which the animation effect is associated.

The length of the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) is called the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration), the calculation of which is defined in [§ 4.8.2 Calculating the active duration](https://www.w3.org/TR/web-animations-1/#calculating-the-active-duration).

Similar to the [start delay](https://www.w3.org/TR/web-animations-1/#start-delay), an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) also has an end delay which is primarily of use when sequencing animations based on the [end time](https://www.w3.org/TR/web-animations-1/#end-time) of another animation effect. Although this is typically only useful in combination with sequence effects which are introduced in a subsequent level of this specification, it is included here for the purpose of representing the [`min`](https://www.w3.org/TR/SVG/animate.html#MinAttribute) attribute in SVG ([[SVG11]](https://www.w3.org/TR/web-animations-1/#biblio-svg11), Chapter 19).

The end time of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is the result of evaluating 
```
max(start delay + active
duration + end delay, 0)
```
.

#### 4.5.4. Local time[](https://www.w3.org/TR/web-animations-1/#local-time-section)

The local time of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) at a given moment is based on the first matching condition from the following:

If the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation), 
the local time is the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation).

Otherwise, 
the local time is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

#### 4.5.5. Animation effect phases and states[](https://www.w3.org/TR/web-animations-1/#animation-effect-phases-and-states)

_This section is non-normative_

At a given moment, an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) may be in one of three possible _phases_. If an animation effect has an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[local time](https://www.w3.org/TR/web-animations-1/#local-time) it will not be in any phase.

The different phases are illustrated below.

![Image 5: An example of the different phases and states used to
          describe an animation effect.](https://www.w3.org/TR/web-animations-1/images/animation-effect-phases-and-states.svg)

 An example of the different phases and states used to describe an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect). 

The phases are as follows:

[before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase)
The [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [local time](https://www.w3.org/TR/web-animations-1/#local-time) falls before the effect’s [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) and [end time](https://www.w3.org/TR/web-animations-1/#end-time), _or_ occurs during the range when a negative [start delay](https://www.w3.org/TR/web-animations-1/#start-delay) is in effect.

[active phase](https://www.w3.org/TR/web-animations-1/#animation-effect-active-phase)
The [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [local time](https://www.w3.org/TR/web-animations-1/#local-time) falls inside the effect’s [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) and outside the range of any negative [start delay](https://www.w3.org/TR/web-animations-1/#start-delay) or negative [end delay](https://www.w3.org/TR/web-animations-1/#end-delay).

[after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase)
The [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [local time](https://www.w3.org/TR/web-animations-1/#local-time) falls after the effect’s [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) or after the [end time](https://www.w3.org/TR/web-animations-1/#end-time) if that comes first (due to a negative [end delay](https://www.w3.org/TR/web-animations-1/#end-delay)), but _not_ during the range when a negative [start delay](https://www.w3.org/TR/web-animations-1/#start-delay) is in effect.

In addition to these phases, an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) may also be described as being in one of several overlapping _states_. These states are only established for the duration of a single [animation frame](https://www.w3.org/TR/web-animations-1/#animation-frame) and are primarily a convenience for describing stative parts of the model.

These states and their usage within the model are summarized as follows:

[in play](https://www.w3.org/TR/web-animations-1/#in-play)
Corresponds to an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) whose [active time](https://www.w3.org/TR/web-animations-1/#active-time) is changing on each frame.

[current](https://www.w3.org/TR/web-animations-1/#current)
Corresponds to an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) that is either [in play](https://www.w3.org/TR/web-animations-1/#in-play) or may become in play in the future based on its [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)'s current [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate).

[in effect](https://www.w3.org/TR/web-animations-1/#in-effect)
Corresponds to an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) that has a resolved [active time](https://www.w3.org/TR/web-animations-1/#active-time). This occurs when either the animation effect is in its [active phase](https://www.w3.org/TR/web-animations-1/#animation-effect-active-phase) or outside the active phase but at a time where the effect’s [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode) (see [§ 4.6 Fill behavior](https://www.w3.org/TR/web-animations-1/#fill-behavior)) causes its active time to be resolved. Only [in effect](https://www.w3.org/TR/web-animations-1/#in-effect)animation effects apply a result to their target.

The normative definition of each of these states follows.

Determining the phase of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) requires the following definitions:

animation direction
"backwards" if the effect is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation)_and_ the associated [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is less than zero; in all other cases, the [animation direction](https://www.w3.org/TR/web-animations-1/#animation-direction) is "forwards".

before-active boundary time
`max(min(start delay, end time), 0)`

active-after boundary time
`max(min(start delay + active duration, end time), 0)`

An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is in the before phase if the animation effect’s [local time](https://www.w3.org/TR/web-animations-1/#local-time) is not [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) and _either_ of the following conditions are met:

1.   the [local time](https://www.w3.org/TR/web-animations-1/#local-time) is less than the [before-active boundary time](https://www.w3.org/TR/web-animations-1/#before-active-boundary-time), _or_

2.   the [animation direction](https://www.w3.org/TR/web-animations-1/#animation-direction) is "backwards" and the [local time](https://www.w3.org/TR/web-animations-1/#local-time) is equal to the [before-active boundary time](https://www.w3.org/TR/web-animations-1/#before-active-boundary-time).

An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is in the after phase if the animation effect’s [local time](https://www.w3.org/TR/web-animations-1/#local-time) is not [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) and _either_ of the following conditions are met:

1.   the [local time](https://www.w3.org/TR/web-animations-1/#local-time) is greater than the [active-after boundary time](https://www.w3.org/TR/web-animations-1/#active-after-boundary-time), _or_

2.   the [animation direction](https://www.w3.org/TR/web-animations-1/#animation-direction) is "forwards" and the [local time](https://www.w3.org/TR/web-animations-1/#local-time) is equal to the [active-after boundary time](https://www.w3.org/TR/web-animations-1/#active-after-boundary-time).

An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is in the active phase if the animation effect’s [local time](https://www.w3.org/TR/web-animations-1/#local-time) is not [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) and it is not in either the [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase) nor the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase).

Furthermore, it is often convenient to refer to the case when an animation effect is in none of the above phases as being in the idle phase[](https://www.w3.org/TR/web-animations-1/#animation-effect-idle-phase).

An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is in play if _all_ of the following conditions are met:

1.   the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is in the [active phase](https://www.w3.org/TR/web-animations-1/#animation-effect-active-phase), and

2.   the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) that is not [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished).

An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is current if _any_ of the following conditions are true:

*   the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [in play](https://www.w3.org/TR/web-animations-1/#in-play), or

*   the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with a [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate)> 0 and the animation effect is in the [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase), or

*   the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with a [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate)< 0 and the animation effect is in the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase), or

*   the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) not in the [idle](https://www.w3.org/TR/web-animations-1/#play-state-idle)[play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) with a non-null associated [timeline](https://www.w3.org/TR/web-animations-1/#timeline) that is not [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline).

An animation effect is in effect if its [active time](https://www.w3.org/TR/web-animations-1/#active-time), as calculated according to the procedure in [§ 4.8.3.1 Calculating the active time](https://www.w3.org/TR/web-animations-1/#calculating-the-active-time), is _not_[unresolved](https://www.w3.org/TR/web-animations-1/#unresolved).

#### 4.5.6. Relevant animations[](https://www.w3.org/TR/web-animations-1/#relevant-animations-section)

We may define an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) as being [relevant](https://www.w3.org/TR/web-animations-1/#animation-relevant) based on the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)[associated](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) with it.

An [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is relevant if:

*   Its [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) is [current](https://www.w3.org/TR/web-animations-1/#current)_or_[in effect](https://www.w3.org/TR/web-animations-1/#in-effect), _and_

*   Its [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) is _not_[removed](https://www.w3.org/TR/web-animations-1/#removed-replace-state).

The relevant animations for an element or pseudo-element, target, is the set of all [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) that contain at least one [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) whose [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) is target.

The relevant animations for a subtree of an element, pseudo-element, [document](https://dom.spec.whatwg.org/#concept-document), or [shadow root](https://dom.spec.whatwg.org/#concept-shadow-root)—target—is the set of all [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) that contain at least one [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) whose [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) is an [inclusive descendant](https://dom.spec.whatwg.org/#concept-tree-inclusive-descendant) (or [descendant](https://dom.spec.whatwg.org/#concept-tree-descendant) if target is a document or shadow root) of target or a [pseudo-element](https://www.w3.org/TR/selectors-4/#pseudo-element) of such a descendant.

### 4.6. Fill behavior[](https://www.w3.org/TR/web-animations-1/#fill-behavior)

The effect of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) when it is not [in play](https://www.w3.org/TR/web-animations-1/#in-play) is determined by its fill mode.

The possible [fill modes](https://www.w3.org/TR/web-animations-1/#fill-mode) are:

*   none,

*   forwards,

*   backwards, and

*   both.

The normative definition of these modes is incorporated in the calculation of the [active time](https://www.w3.org/TR/web-animations-1/#active-time) in [§ 4.8.3.1 Calculating the active time](https://www.w3.org/TR/web-animations-1/#calculating-the-active-time).

Authors are discouraged from using [fill modes](https://www.w3.org/TR/web-animations-1/#fill-mode) to produce animations whose effect is applied indefinitely. Fill modes were introduced in order to represent the [animation-fill-mode](https://www.w3.org/TR/css-animations-1/#propdef-animation-fill-mode) property defined by CSS animations [[CSS-ANIMATIONS-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-animations-1). However, they produce situations where animation state would be accumulated indefinitely necessitating the automatic removal of animations defined in [§ 5.5 Replacing animations](https://www.w3.org/TR/web-animations-1/#replacing-animations). Furthermore, indefinitely filling animations can cause changes to specified style to be ineffective long after all animations have completed since the animation style takes precedence in the CSS cascade [[css-cascade-3]](https://www.w3.org/TR/web-animations-1/#biblio-css-cascade-3).

Where possible, authors should prefer to set the final state of the animation directly in specified style. This can be achieved by waiting for the animation to finish and then updating the style as illustrated below:

// In the first frame after the following animation finishes, the callback for
// the `finished` promise will run BEFORE style is updated and hence will NOT
// flicker.
elem.animate({ transform: 'translateY(100px)' }, 200).finished.then(() => {
  elem.style.transform = 'translateY(100px)';
});

Alternatively, the author may set the specified style at the start of the animation and then animate _from_ the original value as illustrated below:

elem.style.transform = 'translateY(100px)';
elem.animate({ transform: 'none', offset: 0 }, 200);

Complex effects involving layering many animations on top of one another may require temporary use of forwards fill modes to capture the final value of an animation before canceling it. For example:

elem.addEventListener('click', async evt => {
  const animation = elem.animate(
    { transform: `translate(${evt.clientX}px, ${evt.clientY}px)` },
    { duration: 800, fill: 'forwards' }
  );
  await animation.finished;
  // commitStyles will record the style up to and including `animation` and
  // update elem’s specified style with the result.
  animation.commitStyles();
  animation.cancel();
});

#### 4.6.1. Fill modes[](https://www.w3.org/TR/web-animations-1/#fill-modes)

_This section is non-normative_

The effect of each [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode) is as follows:

none 
The animation effect has no effect when it is not [in play](https://www.w3.org/TR/web-animations-1/#in-play).

forwards 
When the animation effect is in the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase), the animation effect will produce the same [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) value as the last moment it is scheduled to be [in play](https://www.w3.org/TR/web-animations-1/#in-play).

For all other times that the animation effect is not [in play](https://www.w3.org/TR/web-animations-1/#in-play), it will have no effect.

backwards 
When the animation effect is in the [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase), the animation effect will produce the same [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) value as the earliest moment that it is scheduled to be [in play](https://www.w3.org/TR/web-animations-1/#in-play).

For all other times that the animation effect is not [in play](https://www.w3.org/TR/web-animations-1/#in-play), it will have no effect.

both 
When the animation effect is in its [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase), backwards fill behavior is used.

When the animation effect is in its [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase), forwards fill behavior is used.

Some examples of the these fill modes are illustrated below.

![Image 6: Examples of various fill modes and the states produced.](https://www.w3.org/TR/web-animations-1/images/animation-state-and-fill-behavior.svg)

 Examples of various fill modes and the states produced.  
 (a) fill mode "none". The animation effect has no effect outside its active phase.  
 (b) fill mode "forwards". After the active phase has finished, the [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) value continues to maintain a fill value.  
 (c) fill mode "backwards". The animation effect produces a fill value until the start of the active phase.  
 (d) fill mode "both". Both before and after the active phase the animation effect produces a fill value. 

Note: setting a fill mode has no bearing on the endpoints of the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) or the boundaries between [phases](https://www.w3.org/TR/web-animations-1/#animation-effect-phases-and-states). However, the fill mode _does_ have an effect on various other properties of the timing model since the [active time](https://www.w3.org/TR/web-animations-1/#active-time) of an animation effect is only defined (that is, not [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)) inside the [active phase](https://www.w3.org/TR/web-animations-1/#animation-effect-active-phase)_or_ when a fill is applied.

### 4.7. Repeating[](https://www.w3.org/TR/web-animations-1/#repeating)

#### 4.7.1. Iteration intervals[](https://www.w3.org/TR/web-animations-1/#iteration-intervals)

It is possible to specify that an animation effect should repeat a fixed number of times or indefinitely. This repetition occurs _within_ the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval). The span of time during which a single repetition takes place is called an iteration interval.

Unlike the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval), an animation effect can have multiple [iteration intervals](https://www.w3.org/TR/web-animations-1/#iteration-interval) although typically only the interval corresponding to the [current iteration](https://www.w3.org/TR/web-animations-1/#current-iteration) is of interest.

The length of a single iteration is called the iteration duration. The initial [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) of an animation effect is zero.

_This section is non-normative_

Comparing the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) and the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) we have:

Iteration duration 
The time taken for a single iteration of the animation effect to complete.

Active duration 
The time taken for the entire animation effect to complete, including repetitions. This may be longer or shorter than the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration).

The relationship between the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) and [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) is illustrated below.

![Image 7: Comparison of the iteration duration and active time.](https://www.w3.org/TR/web-animations-1/images/iteration-intervals.svg)

 A comparison of the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) and [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) of an animation effect with an [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) of 2.5. Note that the iteration duration for the final iteration does not change, it is simply cut-off by the active duration. 

#### 4.7.2. Controlling iteration[](https://www.w3.org/TR/web-animations-1/#controlling-iteration)

The number of times an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) repeats is called its iteration count. The [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) is a real number greater than or equal to zero. The iteration count may also be positive infinity to represent that the animation effect repeats indefinitely.

In addition to the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count), [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) also have an iteration start property which specifies an offset into the series of iterations at which the animation effect should begin. The [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start) is a finite real number greater than or equal to zero.

The behavior of these parameters is defined in the calculations in [§ 4.8 Core animation effect calculations](https://www.w3.org/TR/web-animations-1/#core-animation-effect-calculations).

_This section is non-normative_

The effect of the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) and [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start) parameters is illustrated below.

![Image 8: The effect of the iteration count and iteration start parameters](https://www.w3.org/TR/web-animations-1/images/iteration-count-and-start.svg)

 The effect of the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) and [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start) parameters.  
 In the first case the iteration count is 2.5 resulting in the third iteration being cut-off half way through its [iteration interval](https://www.w3.org/TR/web-animations-1/#iteration-interval).  
 The second case is the same but with an iteration start of 0.5. This causes the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) to begin half way through the first iteration. 

Unlike the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) parameter, the [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start) parameter does not effect the length of the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration).

Note that values of [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start) greater than or equal to one are generally not useful unless used in combination with an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) that has an [iteration composite operation](https://drafts.csswg.org/web-animations-2/#iteration-composite-operation) of [accumulate](https://drafts.csswg.org/web-animations-2/#iteration-composite-operation-accumulate).

#### 4.7.3. Iteration time space[](https://www.w3.org/TR/web-animations-1/#iteration-time-space)

_This section is non-normative_

In Web Animations all times are relative to some point of reference. These different points of reference produce different _time spaces_.

This can be compared to coordinate spaces as used in computer graphics. The zero time of a time space is analogous to the origin of a coordinate space.

We can describe animations that repeat as establishing a new time space each time the animation repeats: the _iteration time space_.

_Iteration time space_ is a time space whose zero time is the beginning of an animation effect’s current iteration.

Within the Web Animations model we also refer to [active time](https://www.w3.org/TR/web-animations-1/#active-time) which is a time relative to the beginning of the active interval. This time space, however, is internal to the model and not exposed in the programming interface or in markup.

These time spaces are illustrated below.

![Image 9: A comparison of local time, active time, and iteration time.](https://www.w3.org/TR/web-animations-1/images/time-spaces.svg)

 A comparison of local time, active time, and iteration time for an animation with a iteration duration of 1s and an iteration count of 2.5. 

Note: While the time spaces themselves are not bounded, Web Animations defines [active time](https://www.w3.org/TR/web-animations-1/#active-time) and the [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) such that they are clamped to a set range as shown in the diagram. For example, whilst a time of -1 second is a valid time in _active time space_, the procedure for calculating the active time defined in [§ 4.8.3.1 Calculating the active time](https://www.w3.org/TR/web-animations-1/#calculating-the-active-time) will never return a negative value.

In addition to these time spaces we can also refer to the _document time space_ which is time space of the [time values](https://www.w3.org/TR/web-animations-1/#time-value) of the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) of the `Document` of the [current global object](https://html.spec.whatwg.org/multipage/webappapis.html#current-global-object).

#### 4.7.4. Interval timing[](https://www.w3.org/TR/web-animations-1/#interval-timing)

_This section is non-normative_

When an animation effect repeats we must define the behavior at the iteration boundaries. For this, and indeed for all interval timing, Web Animations uses an endpoint-exclusive timing model. This means that whilst the begin time of an interval is included in the interval, the end time is not. In interval notation this can written `[begin, end)`. This model provides sensible behavior when intervals are repeated and sequenced since there is no overlap between the intervals.

In the examples below, for the repeated effect, at local time 1s, the iteration time is 0. For the sequenced animations, at timeline time 1s, only animation B’s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) will be [in play](https://www.w3.org/TR/web-animations-1/#in-play); there is no overlap.

![Image 10: Illustration of end-point exclusive timing.](https://www.w3.org/TR/web-animations-1/images/endpoint-exclusive-timing.svg)

 Illustration of end-point exclusive timing. For both repeated and sequenced animation effects there is no overlap at the boundaries between intervals. 

An exception to this behavior is that when performing a [fill](https://www.w3.org/TR/web-animations-1/#fill-behavior), if the fill begins at an interval endpoint, the endpoint is used. This behavior falls out of the algorithm given in [§ 4.8.3.3 Calculating the simple iteration progress](https://www.w3.org/TR/web-animations-1/#calculating-the-simple-iteration-progress) and is illustrated below.

![Image 11: Effect of iterations and fill on iteration time.](https://www.w3.org/TR/web-animations-1/images/endpoint-exclusive-timing-and-fill.svg)

 After one iteration, the [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) is 0, but after two iterations (and there onwards), the iteration progress is 1 due to the special behavior defined when an animation effect fills. 

### 4.8. Core animation effect calculations[](https://www.w3.org/TR/web-animations-1/#core-animation-effect-calculations)

#### 4.8.1. Overview[](https://www.w3.org/TR/web-animations-1/#animation-effect-calculations-overview)

_This section is non-normative_

At the core of the Web Animations timing model is the process that takes a [local time](https://www.w3.org/TR/web-animations-1/#local-time) value and converts it to an [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress).

The first step in this process is to calculate the bounds of the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) which is determined by the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration).

This process is illustrated below.

![Image 12: Calculation of the active duration.](https://www.w3.org/TR/web-animations-1/images/active-duration-calculation.svg)

 Calculation of the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) is based on multiplying the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) by the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count). 

The process for calculating the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) is normatively defined in [§ 4.8.2 Calculating the active duration](https://www.w3.org/TR/web-animations-1/#calculating-the-active-duration).

Having established the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration), the process for transforming an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [local time](https://www.w3.org/TR/web-animations-1/#local-time) into its [transformed progress](https://www.w3.org/TR/web-animations-1/#transformed-progress) ([iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress)) is illustrated below.

![Image 13: An overview of timing model calculations.](https://www.w3.org/TR/web-animations-1/images/time-calculations.svg)

 An overview of timing model calculations.  
 (1) The [local time](https://www.w3.org/TR/web-animations-1/#local-time) is determined from the associated [animation](https://www.w3.org/TR/web-animations-1/#concept-animation).  
 (2) The local time is converted into an [active time](https://www.w3.org/TR/web-animations-1/#active-time) by incorporating the [start delay](https://www.w3.org/TR/web-animations-1/#start-delay).  
 (3) The active time is divided by the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) incorporating also the [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start) property to produce the [overall progress](https://www.w3.org/TR/web-animations-1/#overall-progress).  
 (4) The overall progress time is then converted to an offset within a single iteration: the [simple iteration progress](https://www.w3.org/TR/web-animations-1/#simple-iteration-progress).  
 (5) The simple iteration progress is converted into a [directed progress](https://www.w3.org/TR/web-animations-1/#directed-progress) by incorporating the [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction).  
 (6) Finally, a timing function is applied to the directed progress to produce the [transformed progress](https://www.w3.org/TR/web-animations-1/#transformed-progress). 

The first step, calculating the [local time](https://www.w3.org/TR/web-animations-1/#local-time) is described in [§ 4.5.4 Local time](https://www.w3.org/TR/web-animations-1/#local-time-section). Steps 2 to 4 in the diagram are described in the following sections. Steps 5 and 6 are described in [§ 4.9.1 Calculating the directed progress](https://www.w3.org/TR/web-animations-1/#calculating-the-directed-progress) and [§ 4.10.1 Calculating the transformed progress](https://www.w3.org/TR/web-animations-1/#calculating-the-transformed-progress) respectively.

#### 4.8.2. Calculating the active duration[](https://www.w3.org/TR/web-animations-1/#calculating-the-active-duration)

The [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) is calculated as follows:

> active duration= `iteration duration × iteration count`
> If either the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) or [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) are zero, the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) is zero.
> 
> 
> This clarification is needed since the result of infinity multiplied by zero is undefined according to IEEE 754-2008.

#### 4.8.3. Transforming the local time[](https://www.w3.org/TR/web-animations-1/#transforming-the-local-time)

##### 4.8.3.1. Calculating the active time[](https://www.w3.org/TR/web-animations-1/#calculating-the-active-time)

The active time is based on the [local time](https://www.w3.org/TR/web-animations-1/#local-time) and [start delay](https://www.w3.org/TR/web-animations-1/#start-delay). However, it is only defined when the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) should produce an output and hence depends on its [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode) and phase as follows,

If the animation effect is in the [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase), 
The result depends on the first matching condition from the following,

If the [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode) is backwards or both, 
Return the result of evaluating `max(local time - start delay, 0)`.

Otherwise, 
Return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

If the animation effect is in the [active phase](https://www.w3.org/TR/web-animations-1/#animation-effect-active-phase), 
Return the result of evaluating `local time - start delay`.

If the animation effect is in the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase), 
The result depends on the first matching condition from the following,

If the [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode) is forwards or both, 
Return the result of evaluating 
```
max(min(local time - start delay, active duration),
          0)
```
.

Otherwise, 
Return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

Otherwise (the [local time](https://www.w3.org/TR/web-animations-1/#local-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)), 
Return an [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved)[time value](https://www.w3.org/TR/web-animations-1/#time-value).

##### 4.8.3.2. Calculating the overall progress[](https://www.w3.org/TR/web-animations-1/#calculating-the-overall-progress)

The overall progress describes the number of iterations that have completed (including partial iterations) and is defined as follows:

1.   If the [active time](https://www.w3.org/TR/web-animations-1/#active-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return unresolved.

2.   Calculate an initial value for overall progress based on the first matching condition from below,

If the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) is zero, 
If the animation effect is in the [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase), let overall progress be zero, otherwise, let it be equal to the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count).

Otherwise, 
Let overall progress be the result of calculating `active time / iteration duration`. 
3.   Return the result of calculating 
```
overall
progress + iteration start
```
.

##### 4.8.3.3. Calculating the simple iteration progress[](https://www.w3.org/TR/web-animations-1/#calculating-the-simple-iteration-progress)

The simple iteration progress is a fraction of the progress through the current iteration that ignores transformations to the time introduced by the [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction) or [timing functions](https://www.w3.org/TR/css-easing-1/#easing-function) applied to the effect, and is calculated as follows:

1.   If the [overall progress](https://www.w3.org/TR/web-animations-1/#overall-progress) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return unresolved.

2.   If [overall progress](https://www.w3.org/TR/web-animations-1/#overall-progress) is infinity, let the simple iteration progress be `iteration start % 1.0`, otherwise, let the simple iteration progress be `overall progress % 1.0`.

3.   If _all_ of the following conditions are true,

    *   the simple iteration progress calculated above is zero, _and_

    *   the animation effect is in the [active phase](https://www.w3.org/TR/web-animations-1/#animation-effect-active-phase)_or_ the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase), _and_

    *   the [active time](https://www.w3.org/TR/web-animations-1/#active-time) is equal to the [active duration](https://www.w3.org/TR/web-animations-1/#active-duration), _and_

    *   the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) is _not_ equal to zero.

let the simple iteration progress be 1.0.

The above step implements the behavior that when an animation’s active interval ends precisely at the end of an iteration, it fills by holding the endpoint of the final iteration rather than the start of the next iteration.

The final condition prevents this from applying when we never played any iterations of the animation to begin with because the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) was zero.

4.   Return simple iteration progress.

#### 4.8.4. Calculating the current iteration[](https://www.w3.org/TR/web-animations-1/#calculating-the-current-iteration)

The current iteration can be calculated using the following steps:

1.   If the [active time](https://www.w3.org/TR/web-animations-1/#active-time) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return unresolved.

2.   If the animation effect is in the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase)_and_ the [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) is infinity, return infinity.

3.   If the [simple iteration progress](https://www.w3.org/TR/web-animations-1/#simple-iteration-progress) is 1.0, return `floor(overall progress) - 1`.

4.   Otherwise, return `floor(overall progress)`.

### 4.9. Direction control[](https://www.w3.org/TR/web-animations-1/#direction-control)

[Animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) may also be configured to run iterations in alternative directions using direction control. For this purpose, animation effects have a playback direction parameter which takes one of the following values:

*   normal,

*   reverse,

*   alternate, or

*   alternate-reverse.

The semantics of these values are incorporated into the calculation of the [directed progress](https://www.w3.org/TR/web-animations-1/#directed-progress) which follows.

_This section is non-normative_

A non-normative definition of these values is as follows:

normal 
All iterations are played as specified.

reverse 
All iterations are played in the reverse direction from the way they are specified.

alternate 
Even iterations are played as specified, odd iterations are played in the reverse direction from the way they are specified.

alternate-reverse 
Even iterations are played in the reverse direction from the way they are specified, odd iterations are played as specified.

#### 4.9.1. Calculating the directed progress[](https://www.w3.org/TR/web-animations-1/#calculating-the-directed-progress)

The directed progress is calculated from the [simple iteration progress](https://www.w3.org/TR/web-animations-1/#simple-iteration-progress) using the following steps:

1.   If the [simple iteration progress](https://www.w3.org/TR/web-animations-1/#simple-iteration-progress) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return unresolved.

2.   Calculate the current direction using the first matching condition from the following list:

If [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction) is `normal`, 
Let the current direction be forwards.

If [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction) is `reverse`, 
Let the current direction be reverse.

Otherwise, 
    1.   Let d be the [current iteration](https://www.w3.org/TR/web-animations-1/#current-iteration).

    2.   If [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction) is `alternate-reverse` increment d by 1.

    3.   If `d % 2 == 0`, let the current direction be forwards, otherwise let the current direction be reverse. If d is infinity, let the current direction be forwards.

3.   If the current direction is forwards then return the [simple iteration progress](https://www.w3.org/TR/web-animations-1/#simple-iteration-progress).

Otherwise, return `1.0 - simple iteration progress`.

### 4.10. Time transformations[](https://www.w3.org/TR/web-animations-1/#time-transformations)

It is often desirable to control the rate at which an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) progresses. For example, easing the rate of animation can create a sense of momentum and produce a more natural effect. The CSS Easing Functions Module [[CSS-EASING-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-easing-1) defines [timing functions](https://www.w3.org/TR/css-easing-1/#easing-function) for this purpose.

[Animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) have one [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) associated with them. The default timing function is the [linear timing function](https://www.w3.org/TR/css-easing-1/#linear-easing-function).

#### 4.10.1. Calculating the transformed progress[](https://www.w3.org/TR/web-animations-1/#calculating-the-transformed-progress)

The transformed progress is calculated from the [directed progress](https://www.w3.org/TR/web-animations-1/#directed-progress) using the following steps:

1.   If the [directed progress](https://www.w3.org/TR/web-animations-1/#directed-progress) is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved), return unresolved.

2.   Calculate the value of the before flag as follows:

    1.   Determine the current direction using the procedure defined in [§ 4.9.1 Calculating the directed progress](https://www.w3.org/TR/web-animations-1/#calculating-the-directed-progress).

    2.   If the current direction is forwards, let going forwards be true, otherwise it is false.

    3.   The before flag is set if the animation effect is in the [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase) and going forwards is true; or if the animation effect is in the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase) and going forwards is false.

3.   Return the result of evaluating the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) passing [directed progress](https://www.w3.org/TR/web-animations-1/#directed-progress) as the [input progress value](https://www.w3.org/TR/css-easing-1/#input-progress-value) and before flag as the [before flag](https://www.w3.org/TR/css-easing-1/#before-flag).

### 4.11. The iteration progress[](https://www.w3.org/TR/web-animations-1/#the-iteration-progress)

The iteration progress of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is simply its [transformed progress](https://www.w3.org/TR/web-animations-1/#transformed-progress).

## 5. Animation model[](https://www.w3.org/TR/web-animations-1/#animation-model)

_This section is non-normative_

For some kinds of [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect), the Web Animations _animation model_ takes the [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) and [current iteration](https://www.w3.org/TR/web-animations-1/#current-iteration) values produced by the _timing model_ and uses them to calculate a corresponding output.

The output of each such animation effect is then combined with that of others using an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) before being applied to the target properties (see [§ 5.4 Combining effects](https://www.w3.org/TR/web-animations-1/#combining-effects)).

### 5.1. Introduction[](https://www.w3.org/TR/web-animations-1/#introduction-to-the-animation-model)

An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) has zero or more associated properties that it affects in response to changes to its timing output. These properties are referred to as the effect’s target properties.

Given an [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress), a [current iteration](https://www.w3.org/TR/web-animations-1/#current-iteration), and an [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value), an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) produces an effect value for each [animatable](https://www.w3.org/TR/web-animations-1/#concept-animatable)[target property](https://www.w3.org/TR/web-animations-1/#target-property) by applying the procedures from the [animation type](https://www.w3.org/TR/web-animations-1/#animation-type) appropriate to the property.

### 5.2. Animating properties[](https://www.w3.org/TR/web-animations-1/#animating-properties)

Unless otherwise specified, all CSS properties are animatable. How property values combine is defined by the Animation type line in each property’s property definition table:

not animatable The property is not animatable. It is not processed when listed in an animation keyframe, and is not affected by transitions. 
Note: Properties are typically excluded from animation because animating them would create excessive complications. For example, properties defining animation parameters are [not animatable](https://www.w3.org/TR/web-animations-1/#not-animatable) since doing so would create complex recursive behavior.

Note: An [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) that targets only properties that are [not animatable](https://www.w3.org/TR/web-animations-1/#not-animatable) will still exhibit the usual behavior for an animation effect such as firing events and delaying the fulfillment of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)’s [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise).

discrete The property’s values cannot be meaningfully combined, thus it is [not additive](https://www.w3.org/TR/css-values-4/#not-additive) and [interpolation](https://www.w3.org/TR/css-values-4/#interpolation) swaps from V a to V b at 50% (p=0.5), i.e. 
$V_{result} = \left{\begin{matrix} V_{start} & \text{if}\textrm{ } p < 0.5 \\ V_{end} & \text{if}\textrm{ } p \geq 0.5 \end{matrix}\right$

by computed value Corresponding individual components of the [computed values](https://www.w3.org/TR/css-cascade-5/#computed-value) are combined (interpolated, added, or accumulated) using the indicated procedure for that value type (see [CSS Values 4 § 3 Combining Values: Interpolation, Addition, and Accumulation](https://www.w3.org/TR/css-values-4/#combining-values)). If the number of components or the types of corresponding components do not match, or if any component value uses [discrete](https://www.w3.org/TR/web-animations-1/#discrete) animation and the two corresponding values do not match, then the property values combine as discrete. repeatable list[](https://www.w3.org/TR/web-animations-1/#repeatable-list) Same as [by computed value](https://www.w3.org/TR/web-animations-1/#by-computed-value) except that if the two lists have differing numbers of items, they are first repeated to the least common multiple number of items. Each item is then combined by computed value. If a pair of values cannot be combined or if any component value uses [discrete](https://www.w3.org/TR/web-animations-1/#discrete) animation, then the property values combine as discrete. 
Note: The repeatable list concept ensures that a list that is conceptually repeated to a certain length (as [background-origin](https://www.w3.org/TR/css-backgrounds-3/#propdef-background-origin) is repeated to the length of the [background-image](https://www.w3.org/TR/css-backgrounds-3/#propdef-background-image) list) or repeated infinitely will smoothly transition between any values, and so that the computed value will properly represent the result (and potentially be inherited correctly).

(See prose)  Some properties have specific interpolation behavior not covered by the above cases; in this case the animation behavior will be specified explicitly for that property. 
The [animation type](https://www.w3.org/TR/web-animations-1/#animation-type) of properties that do not yet include an Animation type line in their property definition, is defined in [Appendix A: Animation types of existing properties](https://www.w3.org/TR/web-animations-1/#animation-types).

#### 5.2.1. Custom Properties[](https://www.w3.org/TR/web-animations-1/#custom-properties)

For [custom properties](https://www.w3.org/TR/css-variables-1/#custom-property) registered using the `registerProperty()` method for the [current global object](https://html.spec.whatwg.org/multipage/webappapis.html#current-global-object), the [animation type](https://www.w3.org/TR/web-animations-1/#animation-type) is [by computed value](https://www.w3.org/TR/web-animations-1/#by-computed-value), derived from the type used in the property’s [syntax definition](https://drafts.css-houdini.org/css-properties-values-api-1/#syntax-definition). Where there is no [computed value](https://www.w3.org/TR/css-cascade-5/#computed-value) type that corresponds to the property’s specified syntax (e.g. when the syntax is the [universal syntax definition](https://drafts.css-houdini.org/css-properties-values-api-1/#universal-syntax-definition)) or when the custom property is not registered, the animation type is [discrete](https://www.w3.org/TR/web-animations-1/#discrete).

### 5.3. Keyframe effects[](https://www.w3.org/TR/web-animations-1/#keyframe-effects)

Keyframe effects are a kind of [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) that use the output of the timing model to update CSS properties of an element or [pseudo-element](https://www.w3.org/TR/selectors-4/#pseudo-element) (such as `::before` or `::after`[[select]](https://www.w3.org/TR/web-animations-1/#biblio-select)) referred to as the effect target.

The [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) is comprised of an `Element` known as the target element and a [pseudo-element](https://www.w3.org/TR/selectors-4/#pseudo-element) selector known as the target pseudo-selector. If the effect target is an `Element`, the [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element) is that element and the [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector) is `null`. If the effect target is a pseudo-element, the target element is its [originating element](https://www.w3.org/TR/selectors-4/#originating-element) and the target pseudo-selector is as required to specify that particular pseudo-element.

Note that not all [effect targets](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) specified in this manner (such as [::part()](https://www.w3.org/TR/css-shadow-parts-1/#selectordef-part) pseudo-elements and unsupported pseudo-elements) have computed property values defined.

#### 5.3.1. Keyframes[](https://www.w3.org/TR/web-animations-1/#keyframes-section)

The [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) for a [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) are calculated by interpolating between a series of property values positioned at fractional offsets. Each set of property values indexed by an offset is called a keyframe.

The offset of a keyframe is a value in the range [0, 1] or the special value null. The list of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) for a [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) must be loosely sorted by offset which means that for each keyframe in the list that has a [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset) that is not null, the offset is greater than or equal to the offset of the previous keyframe in the list with a keyframe offset that is not null, if any.

The behavior when [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) overlap or have unsupported values is defined in [§ 5.3.4 The effect value of a keyframe effect](https://www.w3.org/TR/web-animations-1/#the-effect-value-of-a-keyframe-animation-effect).

Each keyframe also has a [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) associated with it that is applied to the period of time between the keyframe on which it is specified and the _next_ keyframe in the list. The timing function specified on the last keyframe in the list is never applied.

Each [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) may have a keyframe-specific composite operation that, if set, is applied to all values specified in that keyframe. The possible operations and their meanings are identical to those defined for the [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) associated with the [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) as a whole in [§ 5.4.4 Effect composition](https://www.w3.org/TR/web-animations-1/#effect-composition). If the [keyframe-specific composite operation](https://www.w3.org/TR/web-animations-1/#keyframe-specific-composite-operation) for a keyframe is not set, the composite operation specified for the keyframe effect as a whole is used for values specified in that keyframe.

#### 5.3.2. Computing property values[](https://www.w3.org/TR/web-animations-1/#computing-property-values)

To compute a property value given a property property, a value value, and an `Element`element: resolve value according to the "Computed Value" line of the property’s definition table, using the [computed values](https://www.w3.org/TR/css-cascade-5/#computed-value) of element as the context for resolving dependencies, and return the result.

Note: The [computed values](https://www.w3.org/TR/css-cascade-5/#computed-value) on element are not affected by this algorithm.

This algorithm implies that property values specified in keyframes can establish order dependencies. When [computing a property value](https://www.w3.org/TR/web-animations-1/#compute-a-property-value), the [computed values](https://www.w3.org/TR/css-cascade-5/#computed-value) of dependencies held by value must be calculated _first_.

var animation = elem.animate([{ fontSize: '10px', width: '10em' },
                              { fontSize: '20px', width: '20em' }], 1000);
animation.currentTime = 500;
console.log(getComputedStyle(elem).fontSize); // Should be 15px
console.log(getComputedStyle(elem).width); // Should be 225px

In this example, in order to [compute a property value](https://www.w3.org/TR/web-animations-1/#compute-a-property-value) for `10em`, we must know the [computed value](https://www.w3.org/TR/css-cascade-5/#computed-value) of [font-size](https://www.w3.org/TR/css-fonts-4/#propdef-font-size) on the [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element), which in turn is determined by the [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) for font-size, which in turn requires that we compute property values for font-size. Hence, computing property values are subject to ordering constraints.

#### 5.3.3. Calculating computed keyframes[](https://www.w3.org/TR/web-animations-1/#calculating-computed-keyframes)

Before calculating the [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) of a [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect), the property values on its [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) are [computed](https://www.w3.org/TR/web-animations-1/#computing-property-values), and the offset to use for any keyframes with a null [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset) is computed. The result of resolving these values is a set of computed keyframes.

The calculated [keyframe offsets](https://www.w3.org/TR/web-animations-1/#keyframe-offset) of a set of [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) that includes suitable values for each null keyframe offset are referred to as the computed keyframe offsets.

To produce [computed keyframe offsets](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset), we define a procedure to compute missing keyframe offsets that takes a sequence of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe), keyframes, and has the following steps:

1.   For each [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe), in keyframes, let the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of the keyframe be equal to its [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset) value.

2.   If keyframes contains more than one [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) and the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of the first keyframe in keyframes is null, set the computed keyframe offset of the first keyframe to 0.

3.   If the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of the last [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in keyframes is null, set its computed keyframe offset to 1.

4.   For each pair of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe)A and B where:

    *   A appears before B in keyframes, and

    *   A and B have a [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) that is not null, and

    *   all [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) between A and B have a null [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset),

calculate the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of each [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) between A and B as follows:

    1.   Let offset k be the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of a [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe)k.

    2.   Let n be the number of keyframes _between_ and including A and B minus 1.

    3.   Let index refer to the position of keyframe in the sequence of keyframes between A and B such that the first keyframe after A has an index of 1.

    4.   Set the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of keyframe to [offset](https://www.w3.org/TR/web-animations-1/#offsetk)A + (offset B − offset A) × index / n.

[Computed keyframes](https://www.w3.org/TR/web-animations-1/#computed-keyframes) are produced using the following procedure. Note that this procedure is only performed on a [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) having an [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) for which computed property values can be calculated.

1.   Let computed keyframes be an empty list of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe).

2.   For each keyframe in the list of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) specified on this [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect), perform the following steps:

    1.   Add a new empty [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe), computed keyframe, to computed keyframes.

    2.   For each property specified in keyframe:

        *   [Compute a property value](https://www.w3.org/TR/web-animations-1/#compute-a-property-value) using the value specified on keyframe as the value, and the [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element) as the element; then add the property and resulting value to computed keyframe.

        *   For shorthand properties, add the equivalent longhand properties.

        *   For logical properties [[CSS-LOGICAL-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-logical-1), add the [equivalent physical properties](https://drafts.csswg.org/css-writing-modes-4/#logical-to-physical)[[CSS-WRITING-MODES-4]](https://www.w3.org/TR/web-animations-1/#biblio-css-writing-modes-4) based on the computed value of [writing-mode](https://www.w3.org/TR/css-writing-modes-4/#propdef-writing-mode) and/or [direction](https://www.w3.org/TR/css-writing-modes-3/#propdef-direction) for the [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target).

For example, if keyframe has a value of "12pt" for the [border-width](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-width) property, the user agent may [compute a property value](https://www.w3.org/TR/web-animations-1/#compute-a-property-value) of "16px" for each of the longhand properties: [border-bottom-width](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-bottom-width), [border-left-width](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-left-width), [border-right-width](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-right-width), and [border-top-width](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-top-width). As a result, computed keyframe would _not_ have a value for the border-width property, but would instead include each of the longhand properties, and each with the value "16px".

If conflicts arise when expanding shorthand properties or replacing logical properties with physical properties, apply the following rules in order until the conflict is resolved:

        1.   Longhand properties override shorthand properties (e.g. [border-top-color](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-top-color) overrides [border-top](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-top)).

        2.   Shorthand properties with fewer longhand components override those with more longhand components (e.g. [border-top](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-top) overrides [border-color](https://www.w3.org/TR/css-backgrounds-3/#propdef-border-color)).

        3.   Physical properties override logical properties.

        4.   For shorthand properties with an equal number of longhand components, properties whose IDL name (see the [CSS property to IDL attribute](https://drafts.csswg.org/cssom/#css-property-to-idl-attribute) algorithm [[CSSOM]](https://www.w3.org/TR/web-animations-1/#biblio-cssom)) appears earlier when sorted in ascending order by the Unicode codepoints that make up each IDL name, override those who appear later.

3.   Apply the procedure to [compute missing keyframe offsets](https://www.w3.org/TR/web-animations-1/#compute-missing-keyframe-offsets) to computed keyframes.

4.   Return computed keyframes.

#### 5.3.4. The effect value of a keyframe effect[](https://www.w3.org/TR/web-animations-1/#the-effect-value-of-a-keyframe-animation-effect)

The [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) of a single property referenced by a [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) as one of its [target properties](https://www.w3.org/TR/web-animations-1/#target-property), for a given iteration progress, current iteration and underlying value is calculated as follows.

1.   If iteration progress is [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) abort this procedure.

2.   Let target property be the longhand property for which the [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) is to be calculated.

3.   If [animation type](https://www.w3.org/TR/web-animations-1/#animation-type) of the target property is [not animatable](https://www.w3.org/TR/web-animations-1/#not-animatable) abort this procedure since the effect cannot be applied.

4.   If the [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) does not have an [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target), or if the effect target cannot have computed property values calculated, abort this procedure.

5.   Define the neutral value for composition as a value which, when combined with an [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) using the [add](https://www.w3.org/TR/web-animations-1/#composite-operation-add)[composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation), produces the underlying value.

6.   Let property-specific keyframes be the result of getting the set of [computed keyframes](https://www.w3.org/TR/web-animations-1/#computed-keyframes) for this [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect).

7.   Remove any [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) from property-specific keyframes that do not have a property value for target property.

8.   If property-specific keyframes is empty, return underlying value.

9.   If there is no [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes with a [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of 0, create a new keyframe with a computed keyframe offset of 0, a property value set to the [neutral value for composition](https://www.w3.org/TR/web-animations-1/#neutral-value-for-composition), and a [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) of [add](https://www.w3.org/TR/web-animations-1/#composite-operation-add), and prepend it to the beginning of property-specific keyframes.

10.   Similarly, if there is no [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes with a [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of 1, create a new keyframe with a computed keyframe offset of 1, a property value set to the [neutral value for composition](https://www.w3.org/TR/web-animations-1/#neutral-value-for-composition), and a [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) of [add](https://www.w3.org/TR/web-animations-1/#composite-operation-add), and append it to the end of property-specific keyframes.

11.   Let interval endpoints be an empty sequence of keyframes.

12.   Populate interval endpoints by following the steps from the first matching condition from below:

If iteration progress< 0 and there is more than one [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes with a [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of 0, 
Add the first [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes to interval endpoints.

If iteration progress ≥ 1 and there is more than one [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes with a [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of 1, 
Add the last [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes to interval endpoints.

Otherwise, 
    1.   Append to interval endpoints the last [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes whose [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) is less than or equal to iteration progress and less than 1. If there is no such keyframe (because, for example, the [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) is negative), add the last keyframe whose computed keyframe offset is 0.

    2.   Append to interval endpoints the next [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in property-specific keyframes after the one added in the previous step.

13.   For each keyframe in interval endpoints:

    1.   If keyframe has a [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) that is _not_[replace](https://www.w3.org/TR/web-animations-1/#composite-operation-replace), or keyframe has no composite operation and the composite operation of this [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) is _not_ replace, then perform the following steps:

        1.   Let composite operation to use be the [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) of keyframe, or if it has none, the composite operation of this [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect).

        2.   Let value to combine be the property value of target property specified on keyframe.

        3.   Replace the property value of target property on keyframe with the result of combining underlying value (V a) and value to combine (V b) using the procedure for the composite operation to use corresponding to the target property’s [animation type](https://www.w3.org/TR/web-animations-1/#animation-type).

14.   If there is only one keyframe in interval endpoints return the property value of target property on that keyframe.

15.   Let start offset be the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of the first keyframe in interval endpoints.

16.   Let end offset be the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of last keyframe in interval endpoints.

17.   Let interval distance be the result of evaluating 
```
(iteration progress - start offset) /
(end offset - start offset)
```
.

18.   Let transformed distance be the result of evaluating the [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) associated with the first keyframe in interval endpoints passing interval distance as the input progress.

19.   Return the result of applying the [interpolation procedure](https://www.w3.org/TR/css-values-4/#interpolation) defined by the [animation type](https://www.w3.org/TR/web-animations-1/#animation-type) of the target property, to the values of the target property specified on the two keyframes in interval endpoints taking the first such value as V start and the second as V end and using transformed distance as the interpolation parameter p.

Note that this procedure assumes the following about the list of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) specified on the effect:

*   Each [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) has a specified [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) in the range [0, 1].

*   The list of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) is sorted in ascending order by [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset).

*   For a given property, there is at most one specified property value on each keyframe.

It is the responsibility of the user of the model (for example, a declarative markup or programming interface) to ensure these conditions are met.

For example, for the [programming interface](https://www.w3.org/TR/web-animations-1/#programming-interface) defined by this specification, these conditions are met by the procedure to produce the [computed keyframes](https://www.w3.org/TR/web-animations-1/#computed-keyframes) that become the input to this procedure.

Note: this procedure permits overlapping [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe). The behavior is that at the point of overlap the output value jumps to the value of the last defined keyframe at that offset. For overlapping keyframes at 0 or 1, the output value for [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) values less than 0 or greater than or equal to 1 is the value of the first keyframe or the last keyframe in keyframes respectively.

Note that [computed keyframes](https://www.w3.org/TR/web-animations-1/#computed-keyframes) are "live": user-agents must behave as if they are recreated every time the [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) is calculated.

For example, if there is an ongoing transition on the [font-size](https://www.w3.org/TR/css-fonts-4/#propdef-font-size) property from `10px` to `20px`, a property value specified as `1em` in a [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) would during [keyframe computation](https://www.w3.org/TR/web-animations-1/#calculating-computed-keyframes) resolve against the [computed value](https://www.w3.org/TR/css-cascade-5/#computed-value) in the range [`10px`, `20px`] produced by the transition on font-size.

[](https://www.w3.org/TR/web-animations-1/#issue-9e46aa87) In the presence of certain timing functions, the input iteration progress to an animation effect is not limited to the range [0, 1]. Currently, however, keyframe offsets _are_ limited to the range [0, 1] and property values are simply extrapolated for input iteration progress values outside this range.

We have considered removing this restriction since some cases exist where it is useful to be able to specify non-linear changes in property values at iteration progress values outside the range [0, 1]. One example is an animation that interpolates from green to yellow but has an overshoot timing function that makes it temporarily interpolate "beyond" yellow to red before settling back to yellow.

While this effect could be achieved by modification of the keyframes and timing function, this approach seems to break the model’s separation of timing concerns from animation effects.

It is not clear how this effect should be achieved but we note that allowing keyframe offsets outside [0, 1] may make the currently specified behavior where keyframes at offset 0 and 1 are synthesized as necessary, inconsistent.

See [section 4 (Keyframe offsets outside [0, 1]) of minuted discussion from Tokyo 2013 F2F](https://lists.w3.org/Archives/Public/public-fx/2013AprJun/0184.html).

[<https://github.com/w3c/csswg-drafts/issues/2081>](https://github.com/w3c/csswg-drafts/issues/2081)

### 5.4. Combining effects[](https://www.w3.org/TR/web-animations-1/#combining-effects)

_This section is non-normative_

After calculating the [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) for a [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect), they are applied to the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [target properties](https://www.w3.org/TR/web-animations-1/#target-property).

Since it is possible for multiple [in effect](https://www.w3.org/TR/web-animations-1/#in-effect)[keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect) to target the same property it is often necessary to combine the results of several keyframe effects together. This process is called compositing and is based on establishing an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) for each property targeted by an in effect[animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

After [compositing](https://www.w3.org/TR/web-animations-1/#composite) the results of [keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect) together, the composited result is combined with other values specified for the [target property](https://www.w3.org/TR/web-animations-1/#target-property).

The arrangement is illustrated below:

![Image 14: Overview of the application of effect values to their target properties](https://www.w3.org/TR/web-animations-1/images/animation-cascade.svg)

 Overview of the application of [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) to their [target properties](https://www.w3.org/TR/web-animations-1/#target-property).  
 The results of [keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect) targeting the same property are composited together using an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack).  
 The result of this composition is then inserted into the CSS cascade at an appropriate point. 

For the first part of this operation—combining [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) that target the same [property](https://www.w3.org/TR/web-animations-1/#target-property)— it is necessary to determine both _how_[keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect) are combined with one another, as well as the _order_ in which they are applied, that is, their relative _composite order_.

The matter of _how_[effect values](https://www.w3.org/TR/web-animations-1/#effect-value) are combined is governed by the [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) of the corresponding [keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect).

The relative _composite order_ of [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) is determined by an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) established for each animated property.

#### 5.4.1. Animation classes[](https://www.w3.org/TR/web-animations-1/#animation-classes)

This specification provides a common animation model intended to be used by other specifications that define markup or programming interfaces on top of this model. The particular markup or programming interface that generated an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) defines its animation class.

Further specifications may define specialized behavior for composite ordering between different classes of animations or within a particular class.

_This section is non-normative_

For example, animations whose [class](https://www.w3.org/TR/web-animations-1/#animation-class) is "CSS animation" are defined as having a _higher_ composite order than animations whose class is "CSS transition" but _lower_ than other animations without a specific class.

Within the set of "CSS animation" objects, specialized composite ordering is defined based on the [animation-name](https://www.w3.org/TR/css-animations-1/#propdef-animation-name) property amongst other factors.

#### 5.4.2. The effect stack[](https://www.w3.org/TR/web-animations-1/#the-effect-stack)

An effect stack is associated with each property [targeted](https://www.w3.org/TR/web-animations-1/#target-property) by one or more [keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect). The [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) establishes the relative composite order of keyframe effects.

The relative composite order of any two [keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect), A and B, within an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) is established by comparing their properties as follows:

1.   Let the associated animation of an animation effect be the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)[associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

2.   Sort A and B by applying the following conditions in turn until the order is resolved,

    1.   If A and B’s [associated animations](https://www.w3.org/TR/web-animations-1/#animation-effect-associated-animation) differ by [class](https://www.w3.org/TR/web-animations-1/#animation-class), sort by any inter-class composite order defined for the corresponding classes.

    2.   If A and B are still not sorted, sort by any [class](https://www.w3.org/TR/web-animations-1/#animation-class)-specific composite order defined by the common class of A and B’s [associated animations](https://www.w3.org/TR/web-animations-1/#animation-effect-associated-animation).

    3.   If A and B are still not sorted, sort by the position of their [associated animations](https://www.w3.org/TR/web-animations-1/#animation-effect-associated-animation) in the [global animation list](https://www.w3.org/TR/web-animations-1/#global-animation-list).

[Animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) that sort earlier have _lower_ composite order.

#### 5.4.3. Calculating the result of an effect stack[](https://www.w3.org/TR/web-animations-1/#calculating-the-result-of-an-effect-stack)

In order to calculate the final value of an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack), the [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) of each [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) in the stack are combined in composite order.

Each step in the process of evaluating an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) takes an underlying value as input.

For each [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) in the stack, the appropriate [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) from the keyframe effect is combined with the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) to produce a new value. This resulting value becomes the underlying value for combining the next keyframe effect in the stack.

The final value of an [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack), called the composited value, is simply the result of combining the [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) of the final (highest composite order) [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) in the stack with the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) at that point.

#### 5.4.4. Effect composition[](https://www.w3.org/TR/web-animations-1/#effect-composition)

The specific operation used to combine an [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) with an [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) is determined by the composite operation of the [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) that produced the effect value.

This specification defines three [composite operations](https://www.w3.org/TR/web-animations-1/#composite-operation) as follows:

replace
The result of compositing the [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) with the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) is simply the effect value.

add
The [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) is [added](https://www.w3.org/TR/css-values-4/#addition) to the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value). For [animation types](https://www.w3.org/TR/web-animations-1/#animation-type) where the addition operation is defined such that it is not commutative, the order of the operands is `underlying value + effect value`.

accumulate
The [effect value](https://www.w3.org/TR/web-animations-1/#effect-value) is [accumulated](https://www.w3.org/TR/css-values-4/#accumulation) onto the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value). For [animation types](https://www.w3.org/TR/web-animations-1/#animation-type) where the accumulation operation is defined such that it is not commutative, the order of the operands is underlying value followed by effect value.

#### 5.4.5. Applying the composited result[](https://www.w3.org/TR/web-animations-1/#applying-the-composited-result)

Applying a [composited value](https://www.w3.org/TR/web-animations-1/#composited-value) to a [target property](https://www.w3.org/TR/web-animations-1/#target-property) is achieved by adding a specified value to the CSS cascade.

The level of the cascade to which this specified value is added depends on the [class](https://www.w3.org/TR/web-animations-1/#animation-class) of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)[associated with](https://www.w3.org/TR/web-animations-1/#animation-effect-associated-animation) the effect with the highest composite order in the [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) for a given property. By default, the specified value is added to the "Animation declarations" level of the cascade ([[css-cascade-3]](https://www.w3.org/TR/web-animations-1/#biblio-css-cascade-3)).

_This section is non-normative_

For example, if the effect with the highest composite order is associated with a "CSS transition"-class animation, the [composited value](https://www.w3.org/TR/web-animations-1/#composited-value) will be added to "Transition declarations" level of the cascade.

The [composited value](https://www.w3.org/TR/web-animations-1/#composited-value) calculated for a CSS [target property](https://www.w3.org/TR/web-animations-1/#target-property) is applied using the following process.

1.   Calculate the base value of the property as the value generated for that property by computing the computed value for that property in the absence of animations.

2.   Establish the [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) for the property (see [§ 5.4.2 The effect stack](https://www.w3.org/TR/web-animations-1/#the-effect-stack)).

3.   Calculate the [composited value](https://www.w3.org/TR/web-animations-1/#composited-value) of the [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) passing in the base value of the property as the initial [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) (see [§ 5.4.3 Calculating the result of an effect stack](https://www.w3.org/TR/web-animations-1/#calculating-the-result-of-an-effect-stack)).

4.   Insert the [composited value](https://www.w3.org/TR/web-animations-1/#composited-value) into the CSS cascade at the level defined for the [class](https://www.w3.org/TR/web-animations-1/#animation-class) of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)[associated with](https://www.w3.org/TR/web-animations-1/#animation-effect-associated-animation) the effect at the top of the [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) established for the target property.

### 5.5. Replacing animations[](https://www.w3.org/TR/web-animations-1/#replacing-animations)

_This section is non-normative_

Using the programming interface defined in this specification, it is possible to repeatedly trigger new animations that contribute to an element’s animated style indefinitely.

For example, consider the following code:

elem.addEventListener('mousemove', evt => {
  circle.animate(
    { transform: `translate(${evt.clientX}px, ${evt.clientY}px)` },
    { duration: 500, fill: 'forwards' }
  );
});

This will generate a new forwards-filling animation each time the mouse is moved, quickly producing hundreds, even thousands of forwards-filling animations.

If the user agent is required to retain _all_ such animations, the list of animations would grow in an unbounded fashion, producing a memory leak.

This section defines a mechanism that causes overridden animations to be automatically removed unless the author explicitly requests they be retained.

#### 5.5.1. Replace state[](https://www.w3.org/TR/web-animations-1/#animation-replace-state)

An [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) maintains a replace state that may be one of the following values:

*   active

*   removed

*   persisted

The initial value of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)'s [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) is [active](https://www.w3.org/TR/web-animations-1/#active-replace-state).

The [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) of an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) whose [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) is [removed](https://www.w3.org/TR/web-animations-1/#removed-replace-state) are not included in the [effect stacks](https://www.w3.org/TR/web-animations-1/#effect-stack) of their [target properties](https://www.w3.org/TR/web-animations-1/#target-property).

#### 5.5.2. Removing replaced animations[](https://www.w3.org/TR/web-animations-1/#removing-replaced-animations)

An [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is replaceable if _all_ of the following conditions are true:

*   The existence of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is _not_ prescribed by markup. That is, it is _not_ a CSS animation with an [owning element](https://drafts.csswg.org/css-animations-2/#owning-element), nor a CSS transition with an [owning element](https://drafts.csswg.org/css-transitions-2/#owning-element).

*   The [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)'s [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) is [finished](https://www.w3.org/TR/web-animations-1/#play-state-finished).

*   The [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)'s [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) is _not_[removed](https://www.w3.org/TR/web-animations-1/#removed-replace-state).

*   The [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is associated with a [monotonically increasing](https://www.w3.org/TR/web-animations-1/#monotonically-increasing-timeline)[timeline](https://www.w3.org/TR/web-animations-1/#timeline).

*   The [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) has an [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect).

*   The [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)'s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) is [in effect](https://www.w3.org/TR/web-animations-1/#in-effect).

*   The [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)'s [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) has an [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target).

When asked to remove replaced animations for a `Document`, doc, then for every [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation, that:

*   has an [associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation)[animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) whose [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) is a [descendant](https://dom.spec.whatwg.org/#concept-tree-descendant) of doc, and

*   is [replaceable](https://www.w3.org/TR/web-animations-1/#replaceable-animation), and

*   has a [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) of [active](https://www.w3.org/TR/web-animations-1/#active-replace-state), and

*   for which there exists for each [target property](https://www.w3.org/TR/web-animations-1/#target-property) of every [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)[associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with animation, an animation effect associated with a [replaceable](https://www.w3.org/TR/web-animations-1/#replaceable-animation)[animation](https://www.w3.org/TR/web-animations-1/#concept-animation) with a higher [composite order](https://www.w3.org/TR/web-animations-1/#animation-composite-order) than animation that includes the same target property

perform the following steps:

1.   Set animation’s [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) to [removed](https://www.w3.org/TR/web-animations-1/#removed-replace-state).

2.   [Create](https://dom.spec.whatwg.org/#concept-event-create) an `AnimationPlaybackEvent`, removeEvent.

3.   Set removeEvent’s `type` attribute to [remove](https://www.w3.org/TR/web-animations-1/#remove-event).

4.   Set removeEvent’s `currentTime` attribute to the [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of animation.

5.   Set removeEvent’s `timelineTime` attribute to the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) with which animation is associated.

6.   If animation has a [document for timing](https://www.w3.org/TR/web-animations-1/#animation-document-for-timing), then append removeEvent to its document for timing's [pending animation event queue](https://www.w3.org/TR/web-animations-1/#pending-animation-event-queue) along with its target, animation. For the [scheduled event time](https://www.w3.org/TR/web-animations-1/#scheduled-event-time), use the result of applying the procedure to convert [timeline time to origin-relative time](https://www.w3.org/TR/web-animations-1/#timeline-time-to-origin-relative-time) to the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) with which animation is associated.

Otherwise, [queue a task](https://html.spec.whatwg.org/multipage/webappapis.html#queue-a-task) to [dispatch](https://dom.spec.whatwg.org/#concept-event-dispatch)removeEvent at animation. The task source for this task is the [DOM manipulation task source](https://html.spec.whatwg.org/multipage/webappapis.html#dom-manipulation-task-source).

### 5.6. Side effects of animation[](https://www.w3.org/TR/web-animations-1/#side-effects-section)

For every property targeted by at least one [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) that is [current](https://www.w3.org/TR/web-animations-1/#current) or [in effect](https://www.w3.org/TR/web-animations-1/#in-effect), and which is associated with an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) whose [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) is _not_[removed](https://www.w3.org/TR/web-animations-1/#removed-replace-state), the user agent must act as if the [will-change](https://www.w3.org/TR/css-will-change-1/#propdef-will-change) property ([[css-will-change-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-will-change-1)) on the [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) includes the property.

_This section is non-normative_

As a result of the above requirement, if an animation targets, for example, the [transform](https://www.w3.org/TR/css-transforms-1/#propdef-transform) property of an element, a [stacking context](https://www.w3.org/TR/CSS21/visuren.html#x43) will be created for the [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) so long as the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) is in the [before phase](https://www.w3.org/TR/web-animations-1/#animation-effect-before-phase), the [active phase](https://www.w3.org/TR/web-animations-1/#animation-effect-active-phase) or, if it has a [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode) of "forwards" or "both", the [after phase](https://www.w3.org/TR/web-animations-1/#animation-effect-after-phase).

## 6. Programming interface[](https://www.w3.org/TR/web-animations-1/#programming-interface)

_This section is non-normative_

In addition to the abstract model described above, Web Animations also defines a programming interface to the model. This interface can be used to inspect and extend animations produced by declarative means or for directly producing animations when a procedural approach is more suitable.

### 6.1. Time values in the programming interface[](https://www.w3.org/TR/web-animations-1/#time-values-in-the-programming-interface)

[Time values](https://www.w3.org/TR/web-animations-1/#time-value) are represented in the programming interface with the type `double`. [Unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) time values are represented by the value `null`.

### 6.2. The `AnimationTimeline` interface[](https://www.w3.org/TR/web-animations-1/#the-animationtimeline-interface)

[Timelines](https://www.w3.org/TR/web-animations-1/#timeline) are represented in the Web Animations API by the `AnimationTimeline` interface.

[[Exposed](https://webidl.spec.whatwg.org/#Exposed)=Window]
interface `AnimationTimeline` {
    readonly attribute [double](https://webidl.spec.whatwg.org/#idl-double)? [currentTime](https://www.w3.org/TR/web-animations-1/#dom-animationtimeline-currenttime);
};

`currentTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), readonly, nullable
Returns the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) for this timeline or `null` if this timeline is [inactive](https://www.w3.org/TR/web-animations-1/#inactive-timeline).

### 6.3. The `DocumentTimeline` interface[](https://www.w3.org/TR/web-animations-1/#the-documenttimeline-interface)

[Document timelines](https://www.w3.org/TR/web-animations-1/#document-timeline), including the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline), are represented in the Web Animations API by the `DocumentTimeline` interface.

dictionary `DocumentTimelineOptions` {
  [DOMHighResTimeStamp](https://www.w3.org/TR/hr-time-3/#dom-domhighrestimestamp) [originTime](https://www.w3.org/TR/web-animations-1/#dom-documenttimelineoptions-origintime) = 0;
};

[[Exposed](https://webidl.spec.whatwg.org/#Exposed)=Window]
interface `DocumentTimeline` : [AnimationTimeline](https://www.w3.org/TR/web-animations-1/#animationtimeline) {
  [constructor](https://www.w3.org/TR/web-animations-1/#dom-documenttimeline-documenttimeline)(optional [DocumentTimelineOptions](https://www.w3.org/TR/web-animations-1/#dictdef-documenttimelineoptions) [options](https://www.w3.org/TR/web-animations-1/#dom-documenttimeline-documenttimeline-options-options) = {});
};

`DocumentTimeline (options)`
Creates a new `DocumentTimeline`. The `Document` with which the timeline is associated is the `Document`[associated](https://html.spec.whatwg.org/multipage/browsers.html#concept-document-window) with the `Window` that is the [current global object](https://html.spec.whatwg.org/multipage/webappapis.html#current-global-object).

`options`
Configuration parameters for the newly-created timeline. This specification defines only the `originTime` member but other specifications may extend this set.

### 6.4. The `Animation` interface[](https://www.w3.org/TR/web-animations-1/#the-animation-interface)

[Animations](https://www.w3.org/TR/web-animations-1/#concept-animation) are represented in the Web Animations API by the `Animation` interface.

[[Exposed](https://webidl.spec.whatwg.org/#Exposed)=Window]
interface `Animation` : [EventTarget](https://dom.spec.whatwg.org/#eventtarget) {
    [constructor](https://www.w3.org/TR/web-animations-1/#dom-animation-animation)(optional [AnimationEffect](https://www.w3.org/TR/web-animations-1/#animationeffect)? [effect](https://www.w3.org/TR/web-animations-1/#dom-animation-animation-effect-timeline-effect) = null,
                optional [AnimationTimeline](https://www.w3.org/TR/web-animations-1/#animationtimeline)? [timeline](https://www.w3.org/TR/web-animations-1/#dom-animation-animation-effect-timeline-timeline));
             attribute [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString)                [id](https://www.w3.org/TR/web-animations-1/#dom-animation-id);
             attribute [AnimationEffect](https://www.w3.org/TR/web-animations-1/#animationeffect)?         [effect](https://www.w3.org/TR/web-animations-1/#dom-animation-effect);
             attribute [AnimationTimeline](https://www.w3.org/TR/web-animations-1/#animationtimeline)?       [timeline](https://www.w3.org/TR/web-animations-1/#dom-animation-timeline);
             attribute [double](https://webidl.spec.whatwg.org/#idl-double)?                  [startTime](https://www.w3.org/TR/web-animations-1/#dom-animation-starttime);
             attribute [double](https://webidl.spec.whatwg.org/#idl-double)?                  [currentTime](https://www.w3.org/TR/web-animations-1/#dom-animation-currenttime);
             attribute [double](https://webidl.spec.whatwg.org/#idl-double)                   [playbackRate](https://www.w3.org/TR/web-animations-1/#dom-animation-playbackrate);
    readonly attribute [AnimationPlayState](https://www.w3.org/TR/web-animations-1/#enumdef-animationplaystate)       [playState](https://www.w3.org/TR/web-animations-1/#dom-animation-playstate);
    readonly attribute [AnimationReplaceState](https://www.w3.org/TR/web-animations-1/#enumdef-animationreplacestate)    [replaceState](https://www.w3.org/TR/web-animations-1/#dom-animation-replacestate);
    readonly attribute [boolean](https://webidl.spec.whatwg.org/#idl-boolean)                  [pending](https://www.w3.org/TR/web-animations-1/#dom-animation-pending);
    readonly attribute [Promise](https://webidl.spec.whatwg.org/#idl-promise)<[Animation](https://www.w3.org/TR/web-animations-1/#animation)>       [ready](https://www.w3.org/TR/web-animations-1/#dom-animation-ready);
    readonly attribute [Promise](https://webidl.spec.whatwg.org/#idl-promise)<[Animation](https://www.w3.org/TR/web-animations-1/#animation)>       [finished](https://www.w3.org/TR/web-animations-1/#dom-animation-finished);
             attribute [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)             [onfinish](https://www.w3.org/TR/web-animations-1/#dom-animation-onfinish);
             attribute [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)             [oncancel](https://www.w3.org/TR/web-animations-1/#dom-animation-oncancel);
             attribute [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)             [onremove](https://www.w3.org/TR/web-animations-1/#dom-animation-onremove);
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [cancel](https://www.w3.org/TR/web-animations-1/#dom-animation-cancel)();
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [finish](https://www.w3.org/TR/web-animations-1/#dom-animation-finish)();
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [play](https://www.w3.org/TR/web-animations-1/#dom-animation-play)();
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [pause](https://www.w3.org/TR/web-animations-1/#dom-animation-pause)();
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [updatePlaybackRate](https://www.w3.org/TR/web-animations-1/#dom-animation-updateplaybackrate)([double](https://webidl.spec.whatwg.org/#idl-double) [playbackRate](https://www.w3.org/TR/web-animations-1/#dom-animation-updateplaybackrate-playbackrate-playbackrate));
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [reverse](https://www.w3.org/TR/web-animations-1/#dom-animation-reverse)();
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [persist](https://www.w3.org/TR/web-animations-1/#dom-animation-persist)();
    [[CEReactions](https://html.spec.whatwg.org/multipage/custom-elements.html#cereactions)]
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined) [commitStyles](https://www.w3.org/TR/web-animations-1/#dom-animation-commitstyles)();
};

`Animation (effect, timeline)`
Creates a new `Animation` object using the following procedure.

1.   Let animation be a new `Animation` object.

2.   Run the procedure to [set the timeline of an animation](https://www.w3.org/TR/web-animations-1/#animation-set-the-timeline-of-an-animation) on animation passing timeline as the new timeline or, if a timeline argument is missing, passing the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) of the `Document`[associated](https://html.spec.whatwg.org/multipage/browsers.html#concept-document-window) with the `Window` that is the [current global object](https://html.spec.whatwg.org/multipage/webappapis.html#current-global-object).

3.   Run the procedure to [set the associated effect of an animation](https://www.w3.org/TR/web-animations-1/#animation-set-the-associated-effect-of-an-animation) on animation passing source as the new effect.

`effect`
An optional value which, if not null, specifies the [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) to assign to the newly created [animation](https://www.w3.org/TR/web-animations-1/#concept-animation).

`timeline`
An optional value which, if present, specifies the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) with which to associate the newly-created [animation](https://www.w3.org/TR/web-animations-1/#concept-animation). If missing, the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) of the `Document`[associated](https://html.spec.whatwg.org/multipage/browsers.html#concept-document-window) with the `Window` that is the [current global object](https://html.spec.whatwg.org/multipage/webappapis.html#current-global-object) is used.

`id`,  of type [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString)
A string used to identify the animation.

`effect`,  of type [AnimationEffect](https://www.w3.org/TR/web-animations-1/#animationeffect), nullable
The [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect) of this animation. Setting this attribute updates the object’s associated effect using the procedure to [set the associated effect of an animation](https://www.w3.org/TR/web-animations-1/#animation-set-the-associated-effect-of-an-animation).

`timeline`,  of type [AnimationTimeline](https://www.w3.org/TR/web-animations-1/#animationtimeline), nullable
The [timeline](https://www.w3.org/TR/web-animations-1/#timeline) associated with this animation. Setting this attribute updates the object’s timeline using the procedure to [set the timeline of an animation](https://www.w3.org/TR/web-animations-1/#animation-set-the-timeline-of-an-animation).

`startTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), nullable
Returns the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of this animation. Setting this attribute updates the start time using the procedure to [set the start time](https://www.w3.org/TR/web-animations-1/#set-the-start-time) of this object to the new value.

`currentTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), nullable
The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of this animation. Setting this attribute follows the procedure to [set the current time](https://www.w3.org/TR/web-animations-1/#animation-set-the-current-time) of this object to the new value.

`playbackRate`,  of type [double](https://webidl.spec.whatwg.org/#idl-double)
The [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) of this animation. Setting this attribute follows the procedure to [set the playback rate](https://www.w3.org/TR/web-animations-1/#set-the-playback-rate) of this object to the new value.

Setting this attribute performs a synchronous update to the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) meaning that it does not make any attempt to synchronize with the playback state of animations running on a separate process or thread. As a result, setting the `playbackRate` for an in-flight animation may cause it to jump.

To set the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) for an in-flight animation such that it smoothly updates, use the asynchronous `updatePlaybackRate()` method.

`playState`,  of type [AnimationPlayState](https://www.w3.org/TR/web-animations-1/#enumdef-animationplaystate), readonly
The [play state](https://www.w3.org/TR/web-animations-1/#animation-play-state) of this animation.

`replaceState`,  of type [AnimationReplaceState](https://www.w3.org/TR/web-animations-1/#enumdef-animationreplacestate), readonly
The [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) of this animation.

`pending`,  of type [boolean](https://webidl.spec.whatwg.org/#idl-boolean), readonly
Returns true if this animation has a [pending play task](https://www.w3.org/TR/web-animations-1/#pending-play-task) or a [pending pause task](https://www.w3.org/TR/web-animations-1/#pending-pause-task).

`ready`,  of type Promise<[Animation](https://www.w3.org/TR/web-animations-1/#animation)>, readonly
Returns the [current ready promise](https://www.w3.org/TR/web-animations-1/#current-ready-promise) for this object.

`finished`,  of type Promise<[Animation](https://www.w3.org/TR/web-animations-1/#animation)>, readonly
Returns the [current finished promise](https://www.w3.org/TR/web-animations-1/#current-finished-promise) for this object.

`onfinish`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
The event handler for the [finish event](https://www.w3.org/TR/web-animations-1/#finish-event).

`oncancel`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
The event handler for the [cancel event](https://www.w3.org/TR/web-animations-1/#cancel-event).

`onremove`,  of type [EventHandler](https://html.spec.whatwg.org/multipage/webappapis.html#eventhandler)
The event handler for the [remove event](https://www.w3.org/TR/web-animations-1/#remove-event).

`void cancel()`
Clears all effects caused by this animation and aborts its playback by running the [cancel an animation](https://www.w3.org/TR/web-animations-1/#cancel-an-animation) procedure for this object.

`void finish()`
Seeks the animation to the [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end) in the current direction by running the [finish an animation](https://www.w3.org/TR/web-animations-1/#finish-an-animation) procedure for this object.

DOMException of type `InvalidStateError`
Raised if this animation’s [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) is zero, or if this animation’s playback rate is > zero and the [associated effect end](https://www.w3.org/TR/web-animations-1/#associated-effect-end) is infinity.

`void play()`
Begins or resumes playback of the animation by running the procedure to [play an animation](https://www.w3.org/TR/web-animations-1/#play-an-animation) passing true as the value of the auto-rewind flag.

`void pause()`
Suspends the playback of this animation by running the procedure to [pause an animation](https://www.w3.org/TR/web-animations-1/#pause-an-animation) for this object.

`void updatePlaybackRate(playbackRate)`
Performs an asynchronous update of the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) of this animation by performing the [seamlessly update the playback rate](https://www.w3.org/TR/web-animations-1/#seamlessly-update-the-playback-rate) procedure, passing `playbackRate` as the new playback rate.

`playbackRate`
A finite real number specifying the updated playback rate to use.

`void reverse()`
Inverts the [playback rate](https://www.w3.org/TR/web-animations-1/#playback-rate) of this animation and plays it using the [reverse an animation](https://www.w3.org/TR/web-animations-1/#reverse-an-animation) procedure for this object. As with [play()](https://www.w3.org/TR/web-animations-1/#dom-animation-play), this method unpauses the animation and, if the animation has already finished playing in the reversed direction, seeks to the start of the [associated effect](https://www.w3.org/TR/web-animations-1/#animation-associated-effect).

`void persist()`
Sets this animation’s [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) to [persisted](https://www.w3.org/TR/web-animations-1/#persisted-replace-state).

`void commitStyles()`
Writes the current [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) produced by this animation’s [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) to their corresponding [effect targets](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target)' inline style using the [commit computed styles](https://www.w3.org/TR/web-animations-1/#commit-computed-styles) procedure.

Unlike most other methods defined on this interface, calling this method _does_ trigger a [style change event](https://www.w3.org/TR/css-transitions-1/#style-change-event) (see [§ 6.13 Model liveness](https://www.w3.org/TR/web-animations-1/#model-liveness)).

Since the procedure to [commit computed styles](https://www.w3.org/TR/web-animations-1/#commit-computed-styles) includes the [effect values](https://www.w3.org/TR/web-animations-1/#effect-value) for the animation even if it is [removed](https://www.w3.org/TR/web-animations-1/#removed-replace-state), this method is useful for retaining the effect of an animation after it has been replaced (see [§ 5.5.2 Removing replaced animations](https://www.w3.org/TR/web-animations-1/#removing-replaced-animations)) without retaining the actual animation.

Note that the values committed are the _computed_ values produced by the [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) at the time when this method is called. Since these values are computed values, they do not reflect to changes to context such as responding to changes to CSS variables or recalculating em units based on changes to the computed font-size in the way the values produced by a live animation would.

In order to retain full fidelity of a filling animation’s result after it has been replaced (see [§ 5.5 Replacing animations](https://www.w3.org/TR/web-animations-1/#replacing-animations)), the `persist()` method may be used, but note that doing so will mean the animation continues to consume resources.

To commit computed styles for an [animation](https://www.w3.org/TR/web-animations-1/#concept-animation), animation:

1.   Let targets be the [set](https://infra.spec.whatwg.org/#ordered-set) of all [effect targets](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) for [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect)[associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with animation.

2.   [For each](https://infra.spec.whatwg.org/#list-iterate)target in targets:

    1.   If target is not an element capable of having a [style attribute](https://drafts.csswg.org/css-style-attr/#style-attribute)[[CSS-STYLE-ATTR]](https://www.w3.org/TR/web-animations-1/#biblio-css-style-attr) (for example, it is a pseudo-element or is an element in a document format for which style attributes are not defined) [throw](https://webidl.spec.whatwg.org/#dfn-throw) a "`NoModificationAllowedError`" `DOMException` and abort these steps.

    2.   If, after applying any pending style changes, target is not [being rendered](https://html.spec.whatwg.org/multipage/browsers.html#being-rendered), [throw](https://webidl.spec.whatwg.org/#dfn-throw) an "`InvalidStateError`" `DOMException` and abort these steps.

The definition of [being rendered](https://html.spec.whatwg.org/multipage/browsers.html#being-rendered)[[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html) with regards to [display: contents](https://www.w3.org/TR/css-display-3/#propdef-display) is still [under discussion](https://github.com/whatwg/html/issues/1837). For the purpose of this procedure, we assume that an element with display: contents that otherwise would have associated layout boxes (i.e. it is [connected](https://dom.spec.whatwg.org/#connected) and not part of a display: none subtree) _is_ being rendered. 
    3.   Let inline style be the result of getting the [CSS declaration block](https://www.w3.org/TR/cssom-1/#css-declaration-block) corresponding to target’s [style attribute](https://drafts.csswg.org/css-style-attr/#style-attribute). If target does not [have](https://dom.spec.whatwg.org/#concept-element-attribute-has) a style attribute, let inline style be a new empty CSS declaration block with the [owner node](https://www.w3.org/TR/cssom-1/#cssstyledeclaration-owner-node) set to target.

    4.   Let targeted properties be the [set](https://infra.spec.whatwg.org/#ordered-set) of physical longhand properties that are a [target property](https://www.w3.org/TR/web-animations-1/#target-property) for at least one [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)[associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with animation whose [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) is target.

    5.   For each property, property, in targeted properties:

        1.   Let partialEffectStack be a copy of the [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack) for property on target.

        2.   If animation’s [replace state](https://www.w3.org/TR/web-animations-1/#replace-state) is [removed](https://www.w3.org/TR/web-animations-1/#removed-replace-state), add all [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect)[associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation) with animation whose [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) is target and which include property as a [target property](https://www.w3.org/TR/web-animations-1/#target-property) to partialEffectStack.

        3.   Remove from partialEffectStack any [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) whose [associated](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation)[animation](https://www.w3.org/TR/web-animations-1/#concept-animation) has a higher [composite order](https://www.w3.org/TR/web-animations-1/#animation-composite-order) than animation.

        4.   Let effect value be the result of calculating the result of partialEffectStack for property using target’s computed style (see [§ 5.4.3 Calculating the result of an effect stack](https://www.w3.org/TR/web-animations-1/#calculating-the-result-of-an-effect-stack)).

        5.   [Set a CSS declaration](https://www.w3.org/TR/cssom-1/#set-a-css-declaration)property for effect value in inline style.

    6.   [Update style attribute for](https://www.w3.org/TR/cssom-1/#update-style-attribute-for)inline style.

#### 6.4.1. The `AnimationPlayState` enumeration[](https://www.w3.org/TR/web-animations-1/#the-animationplaystate-enumeration)

enum `AnimationPlayState` { `"idle"`[](https://www.w3.org/TR/web-animations-1/#dom-animationplaystate-idle), `"running"`[](https://www.w3.org/TR/web-animations-1/#dom-animationplaystate-running), `"paused"`[](https://www.w3.org/TR/web-animations-1/#dom-animationplaystate-paused), `"finished"`[](https://www.w3.org/TR/web-animations-1/#dom-animationplaystate-finished) };
`idle`
Corresponds to the [idle play state](https://www.w3.org/TR/web-animations-1/#play-state-idle).

`running`
Corresponds to the [running play state](https://www.w3.org/TR/web-animations-1/#play-state-running).

`paused`
Corresponds to the [paused play state](https://www.w3.org/TR/web-animations-1/#play-state-paused).

`finished`
Corresponds to the [finished play state](https://www.w3.org/TR/web-animations-1/#play-state-finished).

#### 6.4.2. The `AnimationReplaceState` enumeration[](https://www.w3.org/TR/web-animations-1/#the-animationreplacestate-enumeration)

enum `AnimationReplaceState` { `"active"`[](https://www.w3.org/TR/web-animations-1/#dom-animationreplacestate-active), `"removed"`[](https://www.w3.org/TR/web-animations-1/#dom-animationreplacestate-removed), `"persisted"`[](https://www.w3.org/TR/web-animations-1/#dom-animationreplacestate-persisted) };
`active`
Corresponds to the [active replace state](https://www.w3.org/TR/web-animations-1/#active-replace-state).

`removed`
Corresponds to the [removed replace state](https://www.w3.org/TR/web-animations-1/#removed-replace-state).

`persisted`
Corresponds to the [persisted replace state](https://www.w3.org/TR/web-animations-1/#persisted-replace-state).

### 6.5. The `AnimationEffect` interface[](https://www.w3.org/TR/web-animations-1/#the-animationeffect-interface)

[Animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect) are represented in the Web Animations API by the abstract `AnimationEffect` interface.

[[Exposed](https://webidl.spec.whatwg.org/#Exposed)=Window]
interface `AnimationEffect` {
    [EffectTiming](https://www.w3.org/TR/web-animations-1/#dictdef-effecttiming)         [getTiming](https://www.w3.org/TR/web-animations-1/#dom-animationeffect-gettiming)();
    [ComputedEffectTiming](https://www.w3.org/TR/web-animations-1/#dictdef-computedeffecttiming) [getComputedTiming](https://www.w3.org/TR/web-animations-1/#dom-animationeffect-getcomputedtiming)();
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined)            [updateTiming](https://www.w3.org/TR/web-animations-1/#dom-animationeffect-updatetiming)(optional [OptionalEffectTiming](https://www.w3.org/TR/web-animations-1/#dictdef-optionaleffecttiming) [timing](https://www.w3.org/TR/web-animations-1/#dom-animationeffect-updatetiming-timing-timing) = {});
};

In future, we may expose 
```
any onupdate (double? progress,
double currentIteration, Animatable? target, any
underlyingValue)
```
 so that the animation effects can be driven apart from the timing model.

`getTiming()`
Returns the specified timing properties for this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

For the correspondence between the members of the returned `EffectTiming` object and properties of the [timing model](https://www.w3.org/TR/web-animations-1/#timing-model), see the the `EffectTiming` interface.

`getComputedTiming()`
Returns the calculated timing properties for this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

Although some of the attributes of the object returned by `getTiming()` and `getComputedTiming()` are common, their values may differ in the following ways:

*   `duration` – while `getTiming()` may return the string `auto`, `getComputedTiming()` must return a number corresponding to the calculated value of the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) as defined in the description of the `duration` member of the `EffectTiming` interface.

In this level of the specification, that simply means that an `auto` value is replaced by zero.

*   `fill` – likewise, while `getTiming()` may return the string `auto`, `getComputedTiming()` must return the specific [FillMode](https://www.w3.org/TR/web-animations-1/#enumdef-fillmode) used for timing calculations as defined in the description of the `fill` member of the `EffectTiming` interface.

In this level of the specification, that simply means that an `auto` value is replaced by the `none`[FillMode](https://www.w3.org/TR/web-animations-1/#enumdef-fillmode).

Note: It is likely that other timing members may be extended in future to include `auto`-like values. When performing timing calculations, authors are encouraged to use `getComputedTiming()` where possible to avoid incompatibility should the range or type of allowed specified values be changed.

In addition to possible differences in the values returned, compared to `getTiming()`, `getComputedTiming()` returns additional timing information as defined by the `ComputedEffectTiming` dictionary.

`updateTiming(timing)`
Updates the specified timing properties of this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) by performing the procedure to [update the timing properties of an animation effect](https://www.w3.org/TR/web-animations-1/#update-the-timing-properties-of-an-animation-effect) passing the `timing` parameter as input.

`optional OptionalEffectTiming timing`
The timing properties to update. The timing properties corresponding to any members that do not [exist](https://infra.spec.whatwg.org/#map-exists) on `timing` will _not_ be modified.

[](https://www.w3.org/TR/web-animations-1/#issue-178c6cfa) The `remove()` method can be used to remove an effect from either its parent group or animation. Should we keep it in level 1 and define it simply as removing the animation effect from its animation? [[Issue #2082]](https://github.com/w3c/csswg-drafts/issues/2082)

#### 6.5.1. The `EffectTiming` and `OptionalEffectTiming` dictionaries[](https://www.w3.org/TR/web-animations-1/#the-effecttiming-dictionaries)

The `EffectTiming` dictionary represents the timing properties of an `AnimationEffect`.

The `OptionalEffectTiming` dictionary is a variant of the `EffectTiming` dictionary that allows some members to not [exist](https://infra.spec.whatwg.org/#map-exists). This is used by the `updateTiming()` method of the `AnimationEffect` interface to perform a delta update to the timing properties of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

dictionary `EffectTiming` {
    [double](https://webidl.spec.whatwg.org/#idl-double)                             [delay](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-delay) = 0;
    [double](https://webidl.spec.whatwg.org/#idl-double)                             [endDelay](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-enddelay) = 0;
    [FillMode](https://www.w3.org/TR/web-animations-1/#enumdef-fillmode)                           [fill](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-fill) = "auto";
    [double](https://webidl.spec.whatwg.org/#idl-double)                             [iterationStart](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-iterationstart) = 0.0;
    [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double)                [iterations](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-iterations) = 1.0;
    ([unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double) or [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString)) [duration](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-duration) = "auto";
    [PlaybackDirection](https://www.w3.org/TR/web-animations-1/#enumdef-playbackdirection)                  [direction](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-direction) = "normal";
    [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString)                          [easing](https://www.w3.org/TR/web-animations-1/#dom-effecttiming-easing) = "linear";
};

dictionary `OptionalEffectTiming` {
    [double](https://webidl.spec.whatwg.org/#idl-double)                             [delay](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-delay);
    [double](https://webidl.spec.whatwg.org/#idl-double)                             [endDelay](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-enddelay);
    [FillMode](https://www.w3.org/TR/web-animations-1/#enumdef-fillmode)                           [fill](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-fill);
    [double](https://webidl.spec.whatwg.org/#idl-double)                             [iterationStart](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-iterationstart);
    [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double)                [iterations](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-iterations);
    ([unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double) or [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString)) [duration](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-duration);
    [PlaybackDirection](https://www.w3.org/TR/web-animations-1/#enumdef-playbackdirection)                  [direction](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-direction);
    [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString)                          [easing](https://www.w3.org/TR/web-animations-1/#dom-optionaleffecttiming-easing);
};

`delay`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), defaulting to `0`
The [start delay](https://www.w3.org/TR/web-animations-1/#start-delay) which represents the number of milliseconds from the [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) of the associated [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) to the start of the [active interval](https://www.w3.org/TR/web-animations-1/#active-interval).

`endDelay`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), defaulting to `0`
The [end delay](https://www.w3.org/TR/web-animations-1/#end-delay) which represents the number of milliseconds from the end of an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [active interval](https://www.w3.org/TR/web-animations-1/#active-interval) until its [end time](https://www.w3.org/TR/web-animations-1/#end-time).

`fill`,  of type [FillMode](https://www.w3.org/TR/web-animations-1/#enumdef-fillmode), defaulting to `"auto"`
The [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode) which defines the behavior of the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) outside its [active interval](https://www.w3.org/TR/web-animations-1/#active-interval).

When performing timing calculations the special string value `auto` is expanded to one of the [fill modes](https://www.w3.org/TR/web-animations-1/#fill-mode) recognized by the timing model as follows,

If the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) to which the fill mode is being is applied is a [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect), 
Use none as the [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode).

Otherwise, 
Use both as the [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode).

As described in [§ 4.6 Fill behavior](https://www.w3.org/TR/web-animations-1/#fill-behavior), authors are discouraged from using indefinitely filling animations.

`iterationStart`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), defaulting to `0.0`
The [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start) property which is a finite real number greater than or equal to zero representing the iteration index at which the animation effect begins and its progress through that iteration.

For example, a value of 0.5 indicates that the animation effect begins half way through its first iteration. A value of 1.2 indicates the animation effect begins 20% of the way through its second iteration.

Note that the value of `iterations` is effectively _added_ to the `iterationStart` such that an animation effect with an `iterationStart` of "0.5" and `iterations` of "2" will still repeat twice however it will begin and end half-way through its [iteration interval](https://www.w3.org/TR/web-animations-1/#iteration-interval).

`iterationStart` values greater than or equal to one are typically only useful in combination with an animation effect that has an [iteration composite operation](https://drafts.csswg.org/web-animations-2/#iteration-composite-operation) of accumulate or when the [current iteration](https://www.w3.org/TR/web-animations-1/#current-iteration) index is otherwise significant.

`iterations`,  of type [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double), defaulting to `1.0`
The [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect)’s [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count) property which is a real number greater than or equal to zero (including positive infinity) representing the number of times to the animation effect repeats.

This may be set to `+Infinity` to cause the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) to repeat forever (unless the duration of the effect is zero, in which case it will finish immediately).

`duration`,  of type `(unrestricted double or DOMString)`, defaulting to `"auto"`
The [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) which is a real number greater than or equal to zero (including positive infinity) representing the time taken to complete a single iteration of the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

In this level of this specification, the string value `auto` is treated as the value zero for the purpose of timing model calculations and for the result of the `duration` member returned from `getComputedTiming()`. If the author specifies the `auto` value user agents must, however, return `auto` for the `duration` member returned from `getTiming()`.

This is a forwards-compatibility measure since a future level of this specification is expected to introduce group effects where the `auto` value expands to include the duration of the child effects.

`direction`,  of type [PlaybackDirection](https://www.w3.org/TR/web-animations-1/#enumdef-playbackdirection), defaulting to `"normal"`
The [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction) of the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) which defines whether playback proceeds forwards, backwards, or alternates on each iteration.

`easing`,  of type [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString), defaulting to `"linear"`
The [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) used to scale the time to produce easing effects.

The syntax of the string is defined by the [<easing-function>](https://www.w3.org/TR/css-easing-1/#typedef-easing-function "Expands to: linear") production [[CSS-EASING-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-easing-1).

#### 6.5.2. The `FillMode` enumeration[](https://www.w3.org/TR/web-animations-1/#the-fillmode-enumeration)

enum `FillMode` { `"none"`[](https://www.w3.org/TR/web-animations-1/#dom-fillmode-none), `"forwards"`[](https://www.w3.org/TR/web-animations-1/#dom-fillmode-forwards), `"backwards"`[](https://www.w3.org/TR/web-animations-1/#dom-fillmode-backwards), `"both"`[](https://www.w3.org/TR/web-animations-1/#dom-fillmode-both), `"auto"`[](https://www.w3.org/TR/web-animations-1/#dom-fillmode-auto) };
`none`
No fill.

`forwards`
Fill forwards.

`backwards`
Fill backwards.

`both`
Fill backwards and forwards.

`auto`
No fill. In a subsequent level of this specification, this may produce different behavior for other types of [animation effects](https://www.w3.org/TR/web-animations-1/#animation-effect).

#### 6.5.3. The `PlaybackDirection` enumeration[](https://www.w3.org/TR/web-animations-1/#the-playbackdirection-enumeration)

enum `PlaybackDirection` { `"normal"`[](https://www.w3.org/TR/web-animations-1/#dom-playbackdirection-normal), `"reverse"`[](https://www.w3.org/TR/web-animations-1/#dom-playbackdirection-reverse), `"alternate"`[](https://www.w3.org/TR/web-animations-1/#dom-playbackdirection-alternate), `"alternate-reverse"`[](https://www.w3.org/TR/web-animations-1/#dom-playbackdirection-alternate-reverse) };
`normal`
All iterations are played as specified.

`reverse`
All iterations are played in the reverse direction from the order they are specified.

`alternate`
Even iterations are played as specified, odd iterations are played in the reverse direction from the order they are specified.

`alternate-reverse`
Even iterations are played in the reverse direction from the order they are specified, odd iterations are played as specified.

#### 6.5.4. Updating the timing of an `AnimationEffect`[](https://www.w3.org/TR/web-animations-1/#updating-animationeffect-timing)

To update the timing properties of an animation effect, effect, from an `EffectTiming` or `OptionalEffectTiming` object, input, perform the following steps:

1.   If the `iterationStart` member of input[exists](https://infra.spec.whatwg.org/#map-exists) and is less than zero, [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort this procedure.

Note: The reason for using a TypeError rather than a RangeError is to mirror the behavior of WebIDL’s [[EnforceRange]](https://webidl.spec.whatwg.org/#EnforceRange) annotation should that annotation be able to be used with floating-point values in the future.

2.   If the `iterations` member of input[exists](https://infra.spec.whatwg.org/#map-exists), and is less than zero or is the value `NaN`, [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort this procedure.

3.   If the `duration` member of input[exists](https://infra.spec.whatwg.org/#map-exists), and is less than zero or is the value `NaN`, [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort this procedure.

4.   If the `easing` member of input[exists](https://infra.spec.whatwg.org/#map-exists) but cannot be parsed using the [<easing-function>](https://www.w3.org/TR/css-easing-1/#typedef-easing-function "Expands to: linear") production [[CSS-EASING-1]](https://www.w3.org/TR/web-animations-1/#biblio-css-easing-1), [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort this procedure.

5.   Assign each member that [exists](https://infra.spec.whatwg.org/#map-exists) in input to the corresponding timing property of effect as follows:

    *   `delay` → [start delay](https://www.w3.org/TR/web-animations-1/#start-delay)

    *   `endDelay` → [end delay](https://www.w3.org/TR/web-animations-1/#end-delay)

    *   `fill` → [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode)

    *   `iterationStart` → [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start)

    *   `iterations` → [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count)

    *   `duration` → [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration)

    *   `direction` → [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction)

    *   `easing` → [timing function](https://www.w3.org/TR/css-easing-1/#easing-function)

#### 6.5.5. The `ComputedEffectTiming` dictionary[](https://www.w3.org/TR/web-animations-1/#the-computedeffecttiming-dictionary)

Timing properties calculated by the timing model are exposed using `ComputedEffectTiming` dictionary objects.

dictionary `ComputedEffectTiming` : [EffectTiming](https://www.w3.org/TR/web-animations-1/#dictdef-effecttiming) {
    [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double)  [endTime](https://www.w3.org/TR/web-animations-1/#dom-computedeffecttiming-endtime);
    [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double)  [activeDuration](https://www.w3.org/TR/web-animations-1/#dom-computedeffecttiming-activeduration);
    [double](https://webidl.spec.whatwg.org/#idl-double)?              [localTime](https://www.w3.org/TR/web-animations-1/#dom-computedeffecttiming-localtime);
    [double](https://webidl.spec.whatwg.org/#idl-double)?              [progress](https://www.w3.org/TR/web-animations-1/#dom-computedeffecttiming-progress);
    [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double)? [currentIteration](https://www.w3.org/TR/web-animations-1/#dom-computedeffecttiming-currentiteration);
};

`endTime`,  of type [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double)
The [end time](https://www.w3.org/TR/web-animations-1/#end-time) of the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) expressed in milliseconds since zero [local time](https://www.w3.org/TR/web-animations-1/#local-time) (that is, since the associated [animation](https://www.w3.org/TR/web-animations-1/#concept-animation)’s [start time](https://www.w3.org/TR/web-animations-1/#animation-start-time) if this animation effect is [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation)). This corresponds to the end of the animation effect’s active interval plus any [end delay](https://www.w3.org/TR/web-animations-1/#end-delay).

`activeDuration`,  of type [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double)
The [active duration](https://www.w3.org/TR/web-animations-1/#active-duration) of this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

`localTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), nullable
The [local time](https://www.w3.org/TR/web-animations-1/#local-time) of this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

This will be `null` if this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is not [associated with an animation](https://www.w3.org/TR/web-animations-1/#associated-with-an-animation).

`progress`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), nullable
The current [iteration progress](https://www.w3.org/TR/web-animations-1/#iteration-progress) of this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect).

`currentIteration`,  of type [unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double), nullable
The [current iteration](https://www.w3.org/TR/web-animations-1/#current-iteration) index beginning with zero for the first iteration.

In most cases this will be a (positive) integer. However, for a zero-duration animation that repeats infinite times, the value will be positive Infinity.

As with [unresolved](https://www.w3.org/TR/web-animations-1/#unresolved) times, an unresolved [current iteration](https://www.w3.org/TR/web-animations-1/#current-iteration) is represented by a null value.

### 6.6. The `KeyframeEffect` interface[](https://www.w3.org/TR/web-animations-1/#the-keyframeeffect-interface)

[Keyframe effects](https://www.w3.org/TR/web-animations-1/#keyframe-effect) are represented by the `KeyframeEffect` interface.

[[Exposed](https://webidl.spec.whatwg.org/#Exposed)=Window]
interface `KeyframeEffect` : [AnimationEffect](https://www.w3.org/TR/web-animations-1/#animationeffect) {
    [constructor](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-keyframeeffect)([Element](https://dom.spec.whatwg.org/#element)? [target](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-keyframeeffect-target-keyframes-options-target),
                [object](https://webidl.spec.whatwg.org/#idl-object)? [keyframes](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-keyframeeffect-target-keyframes-options-keyframes),
                optional ([unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double) or [KeyframeEffectOptions](https://www.w3.org/TR/web-animations-1/#dictdef-keyframeeffectoptions)) [options](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-keyframeeffect-target-keyframes-options-options) = {});
    [constructor](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-keyframeeffect-source)([KeyframeEffect](https://www.w3.org/TR/web-animations-1/#keyframeeffect) [source](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-keyframeeffect-source-source));
    attribute [Element](https://dom.spec.whatwg.org/#element)?           [target](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-target);
    attribute [CSSOMString](https://www.w3.org/TR/cssom-1/#cssomstring)?       [pseudoElement](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-pseudoelement);
    attribute [CompositeOperation](https://www.w3.org/TR/web-animations-1/#enumdef-compositeoperation) [composite](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-composite);
    [sequence](https://webidl.spec.whatwg.org/#idl-sequence)<[object](https://webidl.spec.whatwg.org/#idl-object)> [getKeyframes](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-getkeyframes)();
    [undefined](https://webidl.spec.whatwg.org/#idl-undefined)        [setKeyframes](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-setkeyframes)([object](https://webidl.spec.whatwg.org/#idl-object)? `keyframes`[](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-setkeyframes-keyframes-keyframes));
};

`KeyframeEffect (target, keyframes, options)`
Creates a new `KeyframeEffect` object using the following procedure:

1.   Create a new `KeyframeEffect` object, effect.

2.   Set the [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element) of effect to target.

3.   Set the [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector) to the result corresponding to the first matching condition from below.

If options is a `KeyframeEffectOptions` object with a `pseudoElement` property, 
Set the [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector) to the value of the `pseudoElement` property.

When assigning this property, the error-handling defined for the `pseudoElement` setter on the interface is applied. If the setter requires an exception to be thrown, this procedure must throw the same exception and abort all further steps.

Otherwise, 
Set the [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector) to `null`.

4.   Let timing input be the result corresponding to the first matching condition from below.

If options is a `KeyframeEffectOptions` object, 
Let timing input be options.

Otherwise (if options is a `double`), 
Let timing input be a new `EffectTiming` object with all members set to their default values and `duration` set to options.

5.   Call the procedure to [update the timing properties of an animation effect](https://www.w3.org/TR/web-animations-1/#update-the-timing-properties-of-an-animation-effect) of effect from timing input.

If that procedure causes an exception to be thrown, propagate the exception and abort this procedure.

6.   If options is a `KeyframeEffectOptions` object, assign the `composite` property of effect to the corresponding value from options.

When assigning this property, the error-handling defined for the corresponding setter on the `KeyframeEffect` interface is applied. If the setter requires an exception to be thrown for the value specified by options, this procedure must [throw](https://webidl.spec.whatwg.org/#dfn-throw) the same exception and abort all further steps.

7.   Initialize the set of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) by performing the procedure defined for `setKeyframes()` passing keyframes as the input.

`Element? target`
The [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element). This may be `null` for animations that do not target a specific element.

`object? keyframes`
The set of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) to use. The format and processing of this argument is defined in [§ 6.6.3 Processing a keyframes argument](https://www.w3.org/TR/web-animations-1/#processing-a-keyframes-argument).

`optional KeyframeEffectOptions options`
Either a number specifying the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) of the effect, or a collection of properties specifying the timing and behavior of the effect.

Examples of the usage of this constructor are given in [§ 6.6.1 Creating a new KeyframeEffect object](https://www.w3.org/TR/web-animations-1/#creating-a-new-keyframeeffect-object).

`KeyframeEffect (source)`
Creates a new `KeyframeEffect` object with the same properties as `source` using the following procedure:

1.   Create a new `KeyframeEffect` object, effect.

2.   Set the following properties of effect using the corresponding values of source:

    *   [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target),

    *   [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe),

    *   [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation), and

    *   all specified timing properties:

        *   [start delay](https://www.w3.org/TR/web-animations-1/#start-delay),

        *   [end delay](https://www.w3.org/TR/web-animations-1/#end-delay),

        *   [fill mode](https://www.w3.org/TR/web-animations-1/#fill-mode),

        *   [iteration start](https://www.w3.org/TR/web-animations-1/#iteration-start),

        *   [iteration count](https://www.w3.org/TR/web-animations-1/#iteration-count),

        *   [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration),

        *   [playback direction](https://www.w3.org/TR/web-animations-1/#playback-direction), and

        *   [timing function](https://www.w3.org/TR/css-easing-1/#easing-function).

Note: Unlike the `KeyframeEffect(target, keyframes, options)` constructor, we do not need to re-throw exceptions since the timing properties specified on source can be assumed to be valid.

`KeyframeEffect source`
The [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) from which to copy the properties that define the new keyframe effect.

`target`,  of type [Element](https://dom.spec.whatwg.org/#element), nullable
The [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element) being animated by this object (either the [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) if it is an `Element` or its [originating element](https://www.w3.org/TR/selectors-4/#originating-element) if it is a pseudo-element). This may be `null` for animations that do not target a specific element such as an animation that produces a sound using an audio API.

`pseudoElement`,  of type [CSSOMString](https://www.w3.org/TR/cssom-1/#cssomstring), nullable
The [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector). `null` if this effect has no [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) or if the effect target is an element (i.e. not a pseudo-element). When the effect target is a pseudo-element, this specifies the pseudo-element selector (e.g. `::before`).

On setting, sets the [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector) of the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) to the provided value after applying the following exceptions:

*   If the provided value is not `null` and is an invalid [<pseudo-element-selector>](https://www.w3.org/TR/selectors-4/#typedef-pseudo-element-selector), the user agent must [throw](https://webidl.spec.whatwg.org/#dfn-throw) a `DOMException` with error name `SyntaxError` and leave the [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector) of this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) unchanged.

Note, that invalid in this context follows the definition of an [invalid selector](https://www.w3.org/TR/selectors-4/#invalid-selector) defined in [[SELECTORS-4]](https://www.w3.org/TR/web-animations-1/#biblio-selectors-4) such that syntactically invalid pseudo-elements as well as pseudo-elements for which the user agent has no usable level of support are both deemed invalid.

*   If one of the legacy Selectors Level 2 single-colon selectors (':before', ':after', ':first-letter', or ':first-line') is specified, the [target pseudo-selector](https://www.w3.org/TR/web-animations-1/#effect-target-target-pseudo-selector) must be set to the equivalent two-colon selector (e.g. '::before').

`composite`,  of type [CompositeOperation](https://www.w3.org/TR/web-animations-1/#enumdef-compositeoperation)
The [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) used to composite this [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) with the [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack), as specified by one of the [CompositeOperation](https://www.w3.org/TR/web-animations-1/#compositeoperation) enumeration values.

On setting, sets the [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) property of this [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) to the provided value.

`sequence<object> getKeyframes()`
Returns the keyframes that make up this effect along with their [computed keyframe offsets](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset).

_This section is non-normative_

The result of this method is a sequence of objects of the following format:

dictionary ComputedKeyframe {
    // ... property-value pairs ...
    // i.e. DOMString propertyName
    double?                  offset = null;
    double                   computedOffset;
    DOMString                easing = "linear";
    CompositeOperationOrAuto composite = "auto";
};

The meaning and values of each member is as follows:

`offset`
The [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset) of the [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) specified as a number between 0.0 and 1.0 inclusive, or `null`.

This will be `null` if the [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) is to be automatically spaced between adjacent keyframes.

`computedOffset`
The [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) for this [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) calculated as part of running the [compute missing keyframe offsets](https://www.w3.org/TR/web-animations-1/#compute-missing-keyframe-offsets) procedure.

Unlike the `offset` member, the `computedOffset` is never null.

`easing`
The [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) used to transform the progress of time from this keyframe until the next keyframe in the series.

`composite`
The [keyframe-specific composite operation](https://www.w3.org/TR/web-animations-1/#keyframe-specific-composite-operation) used to combine the values specified in this keyframe with the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value).

This member will be `auto` if the [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) specified on the [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) is being used.

Since [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) are represented by a partially open-ended dictionary type that is not currently able to be expressed with WebIDL, the procedure used to prepare the result of this method is defined in prose below:

1.   Let result be an empty sequence of objects.

2.   Let keyframes be one of the following:

    1.   If this [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) is associated with a `CSSAnimation`, and its [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) have not been replaced by a successful call to `setKeyframes()`; the [computed keyframes](https://www.w3.org/TR/web-animations-1/#computed-keyframes) for this keyframe effect.

    2.   Otherwise, the result of applying the procedure [compute missing keyframe offsets](https://www.w3.org/TR/web-animations-1/#compute-missing-keyframe-offsets) to the [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) for this [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect).

Note: We return [computed keyframes](https://www.w3.org/TR/web-animations-1/#computed-keyframes) for CSS Animations because not all keyframes specified in CSS can be represented by a dictionary.

3.   For each keyframe in keyframes perform the following steps:

    1.   Initialize a dictionary object, output keyframe, using the following definition:

dictionary `BaseComputedKeyframe`[](https://www.w3.org/TR/web-animations-1/#dictdef-basecomputedkeyframe) {
     [double](https://webidl.spec.whatwg.org/#idl-double)?                  `offset` = null;
     [double](https://webidl.spec.whatwg.org/#idl-double)                   `computedOffset`;
     [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString)                `easing` = "linear";
     [CompositeOperationOrAuto](https://www.w3.org/TR/web-animations-1/#enumdef-compositeoperationorauto) `composite` = "auto";
};
    2.   Set the `offset`, `computedOffset`, `easing`, and `composite` members of output keyframe to the respective [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset), [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset), keyframe-specific [timing function](https://www.w3.org/TR/css-easing-1/#easing-function), and [keyframe-specific composite operation](https://www.w3.org/TR/web-animations-1/#keyframe-specific-composite-operation) values of keyframe.

    3.   For each animation property-value pair in keyframe, declaration, perform the following steps:

        1.   Let property name be the result of applying the [animation property name to IDL attribute name](https://www.w3.org/TR/web-animations-1/#animation-property-name-to-idl-attribute-name) algorithm to the property name of declaration.

        2.   Let IDL value be the result of serializing the property value of declaration by passing declaration to the algorithm to [serialize a CSS value](https://drafts.csswg.org/cssom/#serialize-a-css-value)[[CSSOM]](https://www.w3.org/TR/web-animations-1/#biblio-cssom).

        3.   Let value be the result of [converting](https://webidl.spec.whatwg.org/#DOMString-to-es)IDL value to an ECMAScript String value.

        4.   Call the [[[DefineOwnProperty]]](http://www.ecma-international.org/ecma-262/6.0/#sec-ordinary-object-internal-methods-and-internal-slots-defineownproperty-p-desc) internal method on output keyframe with property name property name, Property Descriptor { [[Writable]]: true, [[Enumerable]]: true, [[Configurable]]: true, [[Value]]: value } and Boolean flag false.

    4.   Append output keyframe to result.

4.   Return result.

`void setKeyframes(object? keyframes)`
Replaces the set of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) that make up this effect.

`object? keyframes`[](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffect-setkeyframes-keyframes)
A series of keyframes whose format and processing is defined by [§ 6.6.3 Processing a keyframes argument](https://www.w3.org/TR/web-animations-1/#processing-a-keyframes-argument).

This effect’s set of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) is replaced with the result of performing the procedure to [process a keyframes argument](https://www.w3.org/TR/web-animations-1/#process-a-keyframes-argument). If that procedure throws an exception, this effect’s keyframes are not modified.

#### 6.6.1. Creating a new `KeyframeEffect` object[](https://www.w3.org/TR/web-animations-1/#creating-a-new-keyframeeffect-object)

_This section is non-normative_

The `KeyframeEffect` constructor offers a number of approaches to creating new `KeyframeEffect` objects.

At its simplest, a `KeyframeEffect` object that changes the "left" property of `elem` to 100px over three seconds can be constructed as follows:

var effect = new KeyframeEffect(elem, { left: '100px' }, 3000);

The second parameter, representing the list of keyframes, may specify multiple properties. (See [§ 6.6.3 Processing a keyframes argument](https://www.w3.org/TR/web-animations-1/#processing-a-keyframes-argument).)

// Specify multiple properties at once
var effectA = new KeyframeEffect(elem, { left: '100px', top: '300px' }, 3000);

// Specify multiple keyframes
var effectB = new KeyframeEffect(elem, [ { left: '100px' }, { left: '300px' } ], 3000);

The third parameter, representing the animation’s timing, may simply be a number representing the [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) in milliseconds as above, or, to specify further timing properties such as the [start delay](https://www.w3.org/TR/web-animations-1/#start-delay), an `EffectTiming` object can be used, as follows:

var effect =
  new KeyframeEffect(elem, { left: '100px' }, { duration: 3000, delay: 2000 });

If the duration is not specified, a value of zero is used. It is possible to create an animation that simply sets a property without any interpolation as follows:

var effect =
  new KeyframeEffect(elem, { visibility: 'hidden' }, { fill: 'forwards' });

As described in [§ 4.6 Fill behavior](https://www.w3.org/TR/web-animations-1/#fill-behavior) however, using indefinitely filling animations in this way is discouraged.

Having created a `KeyframeEffect`, it can be played by adding it to an `Animation` and then playing that animation. For simple effects, however, the [`Element.animate`](https://www.w3.org/TR/web-animations-1/#extensions-to-the-element-interface) shortcut is more convenient since it performs these steps automatically. For example,

elem.animate({ left: '100px' }, 3000);

#### 6.6.2. Property names and IDL names[](https://www.w3.org/TR/web-animations-1/#property-name-conversion)

The animation property name to IDL attribute name algorithm for property is as follows:

1.   If property follows the [<custom-property-name>](https://www.w3.org/TR/css-variables-1/#typedef-custom-property-name) production, return property.

2.   If property refers to the CSS [float](https://drafts.csswg.org/css2/#propdef-float) property, return the string "cssFloat".

3.   If property refers to the CSS [offset](https://www.w3.org/TR/motion-1/#propdef-offset) property, return the string "cssOffset".

4.   Otherwise, return the result of applying the [CSS property to IDL attribute](https://drafts.csswg.org/cssom/#css-property-to-idl-attribute) algorithm [[CSSOM]](https://www.w3.org/TR/web-animations-1/#biblio-cssom) to property.

The IDL attribute name to animation property name algorithm for attribute is as follows:

1.   If attribute conforms to the [<custom-property-name>](https://www.w3.org/TR/css-variables-1/#typedef-custom-property-name) production, return attribute.

2.   If attribute is the string "cssFloat", then return an animation property representing the CSS [float](https://drafts.csswg.org/css2/#propdef-float) property.

3.   If attribute is the string "cssOffset", then return an animation property representing the CSS [offset](https://www.w3.org/TR/motion-1/#propdef-offset) property.

4.   Otherwise, return the result of applying the [IDL attribute to CSS property](https://drafts.csswg.org/cssom/#idl-attribute-to-css-property) algorithm [[CSSOM]](https://www.w3.org/TR/web-animations-1/#biblio-cssom) to attribute.

#### 6.6.3. Processing a `keyframes` argument[](https://www.w3.org/TR/web-animations-1/#processing-a-keyframes-argument)

_This section is non-normative_

The following methods all accept a set of keyframes as an argument:

*   the `KeyframeEffect(target, keyframes, options)` constructor,

*   the `setKeyframes()` method on the `KeyframeEffect` interface,

*   the `animate()` method of the `Animatable` interface mixin.

This argument may be specified in the one of two forms as illustrated below.

// The following two expressions produce the same result:
elem.animate([ { color: 'blue' },
               { color: 'green' },
               { color: 'red' },
               { color: 'yellow' } ], 2000);
elem.animate({ color: [ 'blue', 'green', 'red', 'yellow' ] }, 2000);

// Likewise, for a multi-property animation, the following two
// expressions are equivalent:
elem.animate([ { color: 'blue', left: '0px' },
               { color: 'green', left: '-20px' },
               { color: 'red', left: '100px' },
               { color: 'yellow', left: '50px'} ], 2000);
elem.animate({ color: [ 'blue', 'green', 'red', 'yellow' ],
               left: [ '0px', '-20px', '100px', '50px' ] }, 2000);

// Incidentally, the following three expressions are all equivalent:
elem.animate([ { color: 'red' } ], 1000);
elem.animate({ color: [ 'red' ] }, 1000);
elem.animate({ color: 'red' }, 1000);

The first form (the array-form) consists of an array of keyframes where each keyframe may specify at most one value per animation property. The second form (the object-form) consists of an object where each animation property may specify a single animation value or an array of animation values.

The first array-form is the canonical form and is the form returned by the `getKeyframes()` method.

[Keyframe offsets](https://www.w3.org/TR/web-animations-1/#keyframe-offset) can be specified using either form as illustrated below:

// The keyframes without offsets will automatically have offsets computed
// as 0 for the first keyframe, 0.65 for the middle keyframe, and 1 for the
// final keyframe.
elem.animate([ { color: 'blue' },
               { color: 'green', offset: 0.5 },
               { color: 'red' },
               { color: 'yellow', offset: 0.8 },
               { color: 'pink' } ], 2000);

// The following produces the same result. Note that it is not necessary to
// specify the last value: it will automatically be treated as 'null' and then
// the automatic assignment will apply as with the previous case.
elem.animate({ color: [ 'blue', 'green', 'red', 'yellow', 'pink' ],
               offset: [ null, 0.5, null, 0.8 ] }, 2000);

Likewise [timing functions](https://www.w3.org/TR/css-easing-1/#easing-function) and [keyframe-specific composite operations](https://www.w3.org/TR/web-animations-1/#keyframe-specific-composite-operation) may be specified in either form. The array-form allows specifying different values for each [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) whilst for the object-form, the list of values will be repeated as needed until each keyframe has been assigned a value.

// Since timing functions apply _between_ keyframes, even if we specify a
// a timing function on the last keyframe it will be ignored.
elem.animate([ { color: 'blue', easing: 'ease-in' },
               { color: 'green', easing: 'ease-out' },
               { color: 'yellow' } ], 2000);

// The following produces the same result.
elem.animate({ color: [ 'blue', 'green', 'yellow' ],
               easing: [ 'ease-in', 'ease-out' ] }, 2000);

// The repeating behavior makes assigning the same value to all keyframes
// simple:
elem.animate({ color: [ 'blue', 'green', 'yellow' ],
               easing: 'ease-in-out' }, 2000);

Note that the `easing` property in either form sets the _keyframe-specific timing function_. This is independent from the [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) that applies to the entire [iteration duration](https://www.w3.org/TR/web-animations-1/#iteration-duration) of the [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) as specified using a `KeyframeEffectOptions` object (or `KeyframeAnimationOptions` object when using the `animate()` method of the `Animatable` interface mixin).

In the following example, the two statements produce different results.

// Here, 'ease-in-out' is applied between each color value.
elem.animate({ color: [ 'blue', 'green', 'yellow' ],
               easing: 'ease-in-out' }, 2000);

// However, in this case, 'ease-in-out' is applied across the whole span
// of the animation, that is from 'blue' to 'yellow'.
elem.animate({ color: [ 'blue', 'green', 'yellow' ] },
             { duration: 2000, easing: 'ease-in-out' });

The type of the `keyframes` argument cannot be expressed in WebIDL since it relies on a partially-open dictionary type.

Conceptually, the type of this argument is equivalent to the following WebIDL-like definition:

dictionary Keyframe {
    // ... property-value pairs ...
    // i.e. DOMString propertyName
    double?                   offset = null;
    DOMString                 easing = "linear";
    CompositeOperationOrAuto  composite = "auto";
};

dictionary PropertyIndexedKeyframes {
    // ... property-value and property-valuelist pairs ...
    // i.e. (DOMString or sequence&lt;DOMString&gt;) propertyName
    (double? or sequence<double?>)                         offset = [];
    (DOMString or sequence<DOMString>)                     easing = [];
    (CompositeOperationOrAuto or sequence<CompositeOperationOrAuto>) composite = [];
};

typedef (sequence<Keyframe> or PropertyIndexedKeyframes) KeyframeArgument;

The meaning and allowed values of each argument is as follows:

offset 
The [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset) of the [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) specified as a number between 0.0 and 1.0 inclusive or `null`.

A `null` value indicates that the [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) should be automatically spaced between adjacent keyframes.

Specifying an offset outside the range [0.0, 1.0] will cause a TypeError to be thrown.

Keyframes that specify an offset must be provided in increasing order of offset. Adjacent and equal offsets, however, are permitted.

easing 
The [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) used to transform the progress of time from this keyframe until the next keyframe in the series.

The syntax and error-handling associated with parsing this string is identical to that defined for the `easing` attribute of the `EffectTiming` interface.

composite 
The [keyframe-specific composite operation](https://www.w3.org/TR/web-animations-1/#keyframe-specific-composite-operation) used to combine the values specified in this keyframe with the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value).

If `auto`, the [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) specified on the [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) will be used.

Since this type cannot be expressed in WebIDL, its processing is defined in prose following.

For each method that takes a `keyframes` argument, the procedure to [process a keyframes argument](https://www.w3.org/TR/web-animations-1/#process-a-keyframes-argument) is run on the input and the result of that procedure is retained.

First we define two supporting definitions.

The instruction, check the completion record of result, where result is a [completion record](http://www.ecma-international.org/ecma-262/6.0/#sec-completion-record-specification-type) from calling an ECMAScript operation, is equivalent to the following steps:

1.   If result is an [abrupt completion](http://www.ecma-international.org/ecma-262/6.0/#sec-completion-record-specification-type), [throw](https://webidl.spec.whatwg.org/#dfn-throw) the exception contained in the [[value]] field of result and abort the procedure.

[](https://www.w3.org/TR/web-animations-1/#issue-47a68024) What should we do if the [[type]] is break, continue, or return? Can it be?

2.   Replace result with the value contained in the [[value]] field of result.

The procedure to process a keyframe-like object, takes two arguments:

*   an ECMAScript object, keyframe input, and

*   an allow lists boolean flag

and returns a map from either property names to DOMString values if allow lists is false, or from property names to sequences of DOMString values otherwise, using the following procedure:

1.   Run the procedure to [convert an ECMAScript value to a dictionary type](https://webidl.spec.whatwg.org/#es-to-dictionary)[[WEBIDL]](https://www.w3.org/TR/web-animations-1/#biblio-webidl) with keyframe input as the ECMAScript value, and the dictionary type depending on the value of the allow lists flag as follows:

Store the result of this procedure as keyframe output.

2.   Build up a list of animatable properties as follows:

    1.   Let animatable properties be a list of property names (including shorthand properties that have longhand sub-properties that are animatable) that can be animated by the implementation.

    2.   Convert each property name in animatable properties to the equivalent IDL attribute by applying the [animation property name to IDL attribute name](https://www.w3.org/TR/web-animations-1/#animation-property-name-to-idl-attribute-name) algorithm.

3.   Let input properties be the result of calling the [EnumerableOwnNames](http://www.ecma-international.org/ecma-262/6.0/#sec-enumerableownnames) operation with keyframe input as the object.

4.   Make up a new list animation properties that consists of all of the properties that are in _both_ input properties and animatable properties, _or_ which are in input properties and conform to the [<custom-property-name>](https://www.w3.org/TR/css-variables-1/#typedef-custom-property-name) production.

5.   Sort animation properties in ascending order by the Unicode codepoints that define each property name.

6.   For each property name in animation properties,

    1.   Let raw value be the result of calling the [[[Get]]](http://www.ecma-international.org/ecma-262/6.0/#sec-ordinary-object-internal-methods-and-internal-slots-get-p-receiver) internal method on keyframe input, with property name as the property key and keyframe input as the receiver.

    2.   [Check the completion record](https://www.w3.org/TR/web-animations-1/#check-the-completion-record) of raw value.

    3.   Convert raw value to a DOMString or sequence of DOMStrings property values as follows:

    4.   Calculate the normalized property name as the result of applying the [IDL attribute name to animation property name](https://www.w3.org/TR/web-animations-1/#idl-attribute-name-to-animation-property-name) algorithm to property name.

    5.   Add a property to keyframe output with normalized property name as the property name, and property values as the property value.

7.   Return keyframe output.

The procedure to process a keyframes argument takes a nullable ECMAScript object, object, as input and returns a sequence of keyframes using the following procedure:

1.   If object is null, return an empty sequence of keyframes.

2.   Let processed keyframes be an empty sequence of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe).

3.   Let method be the result of [GetMethod](http://www.ecma-international.org/ecma-262/6.0/#sec-getmethod)(object, [@@iterator](http://www.ecma-international.org/ecma-262/6.0/#sec-well-known-symbols)).

4.   [Check the completion record](https://www.w3.org/TR/web-animations-1/#check-the-completion-record) of method.

5.   Perform the steps corresponding to the first matching condition from below,

If method is not undefined, 
    1.   Let iter be [GetIterator](http://www.ecma-international.org/ecma-262/6.0/#sec-getiterator)(object, method).

    2.   [Check the completion record](https://www.w3.org/TR/web-animations-1/#check-the-completion-record) of iter.

    3.   Repeat:

        1.   Let next be [IteratorStep](http://www.ecma-international.org/ecma-262/6.0/#sec-iteratorstep)(iter).

        2.   [Check the completion record](https://www.w3.org/TR/web-animations-1/#check-the-completion-record) of next.

        3.   If next is false abort this loop.

        4.   Let nextItem be [IteratorValue](http://www.ecma-international.org/ecma-262/6.0/#sec-iteratorvalue)(next).

        5.   [Check the completion record](https://www.w3.org/TR/web-animations-1/#check-the-completion-record) of nextItem.

        6.   If [Type](http://www.ecma-international.org/ecma-262/6.0/#sec-ecmascript-data-types-and-values)(nextItem) is not Undefined, Null or Object, then throw a TypeError and abort these steps.

        7.   Append to processed keyframes the result of running the procedure to [process a keyframe-like object](https://www.w3.org/TR/web-animations-1/#process-a-keyframe-like-object) passing nextItem as the keyframe input and with the allow lists flag set to false.

Otherwise, 
    1.   Let property-indexed keyframe be the result of running the procedure to [process a keyframe-like object](https://www.w3.org/TR/web-animations-1/#process-a-keyframe-like-object) passing object as the keyframe input and with the allow lists flag set to true.

    2.   For each member, m, in property-indexed keyframe, perform the following steps:

        1.   Let property name be the key for m.

        2.   If property name is "composite", or "easing", or "offset", skip the remaining steps in this loop and continue from the next member in property-indexed keyframe after m.

        3.   Let property values be the value for m.

        4.   Let property keyframes be an empty sequence of [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe).

        5.   For each value, v, in property values perform the following steps:

            1.   Let k be a new [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) with a null [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset).

            2.   Add the property-value pair, property name → v, to k.

            3.   Append k to property keyframes.

        6.   Apply the procedure to [compute missing keyframe offsets](https://www.w3.org/TR/web-animations-1/#compute-missing-keyframe-offsets) to property keyframes.

        7.   Add [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) in property keyframes to processed keyframes.

    3.   Sort processed keyframes by the [computed keyframe offset](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset) of each [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in increasing order.

    4.   Merge adjacent [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) in processed keyframes when they have equal [computed keyframe offsets](https://www.w3.org/TR/web-animations-1/#computed-keyframe-offset).

    5.   Let offsets be a sequence of [nullable](https://webidl.spec.whatwg.org/#dfn-nullable-type)`double` values assigned based on the type of the "offset" member of the property-indexed keyframe as follows:

`sequence<double?>`, 
The value of "offset" as-is.

`double?`, 
A sequence of length one with the value of "offset" as its single item, i.e. «`offset`», 
    6.   Assign each value in offsets to the [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset) of the [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) with corresponding position in processed keyframes until the end of either sequence is reached.

    7.   Let easings be a sequence of `DOMString` values assigned based on the type of the "easing" member of the property-indexed keyframe as follows:

`sequence<DOMString>`, 
The value of "easing" as-is.

`DOMString`, 
A sequence of length one with the value of "easing" as its single item, i.e. «`easing`», 
    8.   If easings is an empty sequence, let it be a sequence of length one containing the single value "linear", i.e. «"linear"».

    9.   If easings has fewer items than processed keyframes, repeat the elements in easings successively starting from the beginning of the list until easings has as many items as processed keyframes.

[](https://www.w3.org/TR/web-animations-1/#example-649bc6e3) For example, if processed keyframes has five items, and easings is the sequence «"ease-in", "ease-out"», easings would be repeated to become «"ease-in", "ease-out", "ease-in", "ease-out", "ease-in"».

    10.   If easings has more items than processed keyframes, store the excess items as unused easings.

    11.   Assign each value in easings to a property named "easing" on the [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) with the corresponding position in processed keyframes until the end of processed keyframes is reached.

    12.   If the "composite" member of the property-indexed keyframe is _not_ an empty sequence:

        1.   Let composite modes be a sequence of `CompositeOperationOrAuto` values assigned from the "composite" member of property-indexed keyframe. If that member is a single `CompositeOperationOrAuto` value operation, let composite modes be a sequence of length one, with the value of the "composite" as its single item.

        2.   As with easings, if composite modes has fewer items than processed keyframes, repeat the elements in composite modes successively starting from the beginning of the list until composite modes has as many items as processed keyframes.

        3.   Assign each value in composite modes that is not `auto` to the [keyframe-specific composite operation](https://www.w3.org/TR/web-animations-1/#keyframe-specific-composite-operation) on the [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) with the corresponding position in processed keyframes until the end of processed keyframes is reached.

6.   If processed keyframes is not [loosely sorted by offset](https://www.w3.org/TR/web-animations-1/#loosely-sorted-by-offset), [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort these steps.

7.   If there exist any [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe) in processed keyframes whose [keyframe offset](https://www.w3.org/TR/web-animations-1/#keyframe-offset) is non-null and less than zero or greater than one, [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort these steps.

8.   For each frame in processed keyframes, perform the following steps:

    1.   For each property-value pair in frame, parse the property value using the syntax specified for that property.

If the property value is invalid according to the syntax for the property, discard the property-value pair. User agents that provide support for diagnosing errors in content SHOULD produce an appropriate warning highlighting the invalid property value.

    2.   Let the [timing function](https://www.w3.org/TR/css-easing-1/#easing-function) of frame be the result of parsing the "easing" property on frame using the CSS syntax defined for the `easing` member of the `EffectTiming` dictionary.

If parsing the "easing" property fails, [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort this procedure.

Note: Using the CSS parser in both of the above steps implies that CSS comments and escaping are allowed but are not retained when the value is successfully parsed.

Note: In the case where the "easing" property fails to parse, it is important that the TypeError is thrown _after_ all reading the properties from object since failing to do so would be observable and will not match the behavior if partially open-ended dictionaries are later supported in WebIDL.

9.   Parse each of the values in unused easings using the CSS syntax defined for `easing` member of the `EffectTiming` interface, and if any of the values fail to parse, [throw](https://webidl.spec.whatwg.org/#dfn-throw) a TypeError and abort this procedure.

This final step is required in order to provide consistent behavior such that a TypeError is thrown in all of the following cases:

elem.animate({ easing: 'invalid' });
elem.animate({ easing: ['invalid'] });
elem.animate([{ easing: 'invalid' }]); 

#### 6.6.4. The `KeyframeEffectOptions` dictionary[](https://www.w3.org/TR/web-animations-1/#the-keyframeeffectoptions-dictionary)

Additional parameters may be passed to the 
```
KeyframeEffect(target, keyframes,
options)
```
 constructor by providing a `KeyframeEffectOptions` object.

dictionary `KeyframeEffectOptions` : [EffectTiming](https://www.w3.org/TR/web-animations-1/#dictdef-effecttiming) {
    [CompositeOperation](https://www.w3.org/TR/web-animations-1/#enumdef-compositeoperation) [composite](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffectoptions-composite) = "replace";
    [CSSOMString](https://www.w3.org/TR/cssom-1/#cssomstring)?       [pseudoElement](https://www.w3.org/TR/web-animations-1/#dom-keyframeeffectoptions-pseudoelement) = null;
};

`composite`,  of type [CompositeOperation](https://www.w3.org/TR/web-animations-1/#enumdef-compositeoperation), defaulting to `"replace"`
The [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) used to composite this animation with the [effect stack](https://www.w3.org/TR/web-animations-1/#effect-stack), as specified by one of the [CompositeOperation](https://www.w3.org/TR/web-animations-1/#compositeoperation) enumeration values. This is used for all [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) that specify a `auto`[keyframe-specific composite operation](https://www.w3.org/TR/web-animations-1/#keyframe-specific-composite-operation).

`pseudoElement`,  of type [CSSOMString](https://www.w3.org/TR/cssom-1/#cssomstring), nullable, defaulting to `null`
The [pseudo-element](https://www.w3.org/TR/selectors-4/#pseudo-element) selector (which must be valid or `null`) used to specify the [effect target](https://www.w3.org/TR/web-animations-1/#keyframe-effect-effect-target) given the [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element).

### 6.7. The `CompositeOperation` and `CompositeOperationOrAuto` enumerations[](https://www.w3.org/TR/web-animations-1/#the-compositeoperation-enumeration)

The possible values of an [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect)’s composition behavior are represented by the CompositeOperation enumeration.

enum `CompositeOperation` { ["replace"](https://www.w3.org/TR/web-animations-1/#dom-compositeoperation-replace), ["add"](https://www.w3.org/TR/web-animations-1/#dom-compositeoperation-add), ["accumulate"](https://www.w3.org/TR/web-animations-1/#dom-compositeoperation-accumulate) };
`replace`
Corresponds to the [replace](https://www.w3.org/TR/web-animations-1/#composite-operation-replace)[composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) value such that the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) overrides the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) it is combined with.

`add`
Corresponds to the [add](https://www.w3.org/TR/web-animations-1/#composite-operation-add)[composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) value such that the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [added](https://www.w3.org/TR/css-values-4/#addition) to the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value) with which it is combined.

`accumulate`
Corresponds to the [accumulate](https://www.w3.org/TR/web-animations-1/#composite-operation-accumulate)[composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) value such that the [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) is [accumulated](https://www.w3.org/TR/css-values-4/#accumulation) on to the [underlying value](https://www.w3.org/TR/web-animations-1/#underlying-value).

The possible values of a [keyframe](https://www.w3.org/TR/web-animations-1/#keyframe)'s composition behavior share the same values as the `CompositeOperation` enumeration along with the additional `auto` value.

enum `CompositeOperationOrAuto` { ["replace"](https://www.w3.org/TR/web-animations-1/#dom-compositeoperation-replace), ["add"](https://www.w3.org/TR/web-animations-1/#dom-compositeoperation-add), ["accumulate"](https://www.w3.org/TR/web-animations-1/#dom-compositeoperation-accumulate), ["auto"](https://www.w3.org/TR/web-animations-1/#dom-compositeoperationorauto-auto) };
`auto`
Indicates that the [composite operation](https://www.w3.org/TR/web-animations-1/#composite-operation) of the associated [keyframe effect](https://www.w3.org/TR/web-animations-1/#keyframe-effect) should be used.

### 6.8. The `Animatable` interface mixin[](https://www.w3.org/TR/web-animations-1/#the-animatable-interface-mixin)

Objects that may be the target of an `KeyframeEffect` object implement the `Animatable` interface mixin.

interface mixin `Animatable` {
    [Animation](https://www.w3.org/TR/web-animations-1/#animation)           [animate](https://www.w3.org/TR/web-animations-1/#dom-animatable-animate)([object](https://webidl.spec.whatwg.org/#idl-object)? [keyframes](https://www.w3.org/TR/web-animations-1/#dom-animatable-animate-keyframes-options-keyframes),
                                optional ([unrestricted double](https://webidl.spec.whatwg.org/#idl-unrestricted-double) or [KeyframeAnimationOptions](https://www.w3.org/TR/web-animations-1/#dictdef-keyframeanimationoptions)) [options](https://www.w3.org/TR/web-animations-1/#dom-animatable-animate-keyframes-options-options) = {});
    [sequence](https://webidl.spec.whatwg.org/#idl-sequence)<[Animation](https://www.w3.org/TR/web-animations-1/#animation)> [getAnimations](https://www.w3.org/TR/web-animations-1/#dom-animatable-getanimations)(optional [GetAnimationsOptions](https://www.w3.org/TR/web-animations-1/#dictdef-getanimationsoptions) [options](https://www.w3.org/TR/web-animations-1/#dom-animatable-getanimations-options-options) = {});
};

dictionary `KeyframeAnimationOptions` : [KeyframeEffectOptions](https://www.w3.org/TR/web-animations-1/#dictdef-keyframeeffectoptions) {
    [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString) [id](https://www.w3.org/TR/web-animations-1/#dom-keyframeanimationoptions-id) = "";
    [AnimationTimeline](https://www.w3.org/TR/web-animations-1/#animationtimeline)? [timeline](https://www.w3.org/TR/web-animations-1/#dom-keyframeanimationoptions-timeline);
};

dictionary `GetAnimationsOptions` {
    [boolean](https://webidl.spec.whatwg.org/#idl-boolean) [subtree](https://www.w3.org/TR/web-animations-1/#dom-getanimationsoptions-subtree) = false;
};

`Animation animate(keyframes, options)`
Performs the following steps:

1.   Let target be the object on which this method was called.

2.   Construct a new `KeyframeEffect` object, effect, in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of target by using the same procedure as the 
```
KeyframeEffect(target, keyframes,
options)
```
 constructor, passing target as the target argument, and the keyframes and options arguments as supplied.

If the above procedure causes an exception to be thrown, propagate the exception and abort this procedure.

3.   If options is a `KeyframeAnimationOptions` object, let timeline be the `timeline` member of options or, if `timeline` member of options is missing, be the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) of the [node document](https://dom.spec.whatwg.org/#concept-node-document) of the element on which this method was called.

4.   Construct a new `Animation` object, animation, in the [relevant Realm](https://html.spec.whatwg.org/multipage/webappapis.html#concept-relevant-realm) of target by using the same procedure as the `Animation()` constructor, passing effect and timeline as arguments of the same name.

5.   If options is a `KeyframeAnimationOptions` object, assign the value of the `id` member of options to animation’s `id` attribute.

6.   Run the procedure to [play an animation](https://www.w3.org/TR/web-animations-1/#play-an-animation) for animation with the auto-rewind flag set to true.

7.   Return animation.

_This section is non-normative_

The following code fragment:

var animation = elem.animate({ opacity: 0 }, 2000);
is roughly equivalent to:

var effect = new KeyframeEffect(elem, { opacity: 0 }, 2000);
var animation = new Animation(effect, elem.ownerDocument.timeline);
animation.play();

`keyframes`
The [keyframes](https://www.w3.org/TR/web-animations-1/#keyframe) to use. This value is passed to the 
```
KeyframeEffect(target, keyframes,
options)
```
 constructor as the keyframes parameter and has the same interpretation as defined for that constructor.

`options`
The timing and animation options for the created `KeyframeEffect` and `Animation`.

`sequence<Animation> getAnimations(options)`
Returns the set of [relevant animations](https://www.w3.org/TR/web-animations-1/#relevant-animations) for this object, or, if an `options` parameter is passed with `subtree` set to true, returns the set of [relevant animations for a subtree](https://www.w3.org/TR/web-animations-1/#relevant-animations-for-a-subtree) for this object.

The returned list is sorted using the composite order described for the associated [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) of effects in [§ 5.4.2 The effect stack](https://www.w3.org/TR/web-animations-1/#the-effect-stack).

Calling this method triggers a [style change event](https://www.w3.org/TR/css-transitions-1/#style-change-event) for the [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element). As a result, the returned list reflects the state _after_ applying any pending style changes to animation such as changes to animation-related style properties that have yet to be processed.

`options`
Parameters governing the set of animations returned by `getAnimations()`.

`id`,  of type [DOMString](https://webidl.spec.whatwg.org/#idl-DOMString), defaulting to `""`
The string to assign to the generated `Animation`'s `id` attribute.

`timeline`,  of type [AnimationTimeline](https://www.w3.org/TR/web-animations-1/#animationtimeline), nullable
An optional value which, if present, specifies the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) with which to associate the newly-created [animation](https://www.w3.org/TR/web-animations-1/#concept-animation).

`subtree`,  of type [boolean](https://webidl.spec.whatwg.org/#idl-boolean), defaulting to `false`
If true, indicates that [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) associated with an [animation effect](https://www.w3.org/TR/web-animations-1/#animation-effect) whose [target element](https://www.w3.org/TR/web-animations-1/#effect-target-target-element) is a [descendant](https://dom.spec.whatwg.org/#concept-tree-descendant) of the object on which `getAnimations()` is called should also be included in the result.

### 6.9. Extensions to the `Document` interface[](https://www.w3.org/TR/web-animations-1/#extensions-to-the-document-interface)

The following extensions are made to the `Document` interface defined in [[DOM]](https://www.w3.org/TR/web-animations-1/#biblio-dom).

partial interface [Document](https://html.spec.whatwg.org/#document) {
    readonly attribute [DocumentTimeline](https://www.w3.org/TR/web-animations-1/#documenttimeline) [timeline](https://www.w3.org/TR/web-animations-1/#dom-document-timeline);
};

`timeline`,  of type [DocumentTimeline](https://www.w3.org/TR/web-animations-1/#documenttimeline), readonly
The `DocumentTimeline` object representing the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline).

### 6.10. Extensions to the `DocumentOrShadowRoot` interface mixin[](https://www.w3.org/TR/web-animations-1/#extensions-to-the-documentorshadowroot-interface-mixin)

The following extensions are made to the `DocumentOrShadowRoot` interface mixin defined in [[DOM]](https://www.w3.org/TR/web-animations-1/#biblio-dom).

partial interface mixin [DocumentOrShadowRoot](https://dom.spec.whatwg.org/#documentorshadowroot) {
    [sequence](https://webidl.spec.whatwg.org/#idl-sequence)<[Animation](https://www.w3.org/TR/web-animations-1/#animation)> [getAnimations](https://www.w3.org/TR/web-animations-1/#dom-documentorshadowroot-getanimations)();
};

`sequence<Animation> getAnimations()`
Returns the set of [relevant animations for a subtree](https://www.w3.org/TR/web-animations-1/#relevant-animations-for-a-subtree) for the [document](https://dom.spec.whatwg.org/#concept-document) or [shadow root](https://dom.spec.whatwg.org/#concept-shadow-root) on which this method is called.

The returned list is sorted using the composite order described for the associated [animations](https://www.w3.org/TR/web-animations-1/#concept-animation) of effects in [§ 5.4.2 The effect stack](https://www.w3.org/TR/web-animations-1/#the-effect-stack).

Calling this method triggers a [style change event](https://www.w3.org/TR/css-transitions-1/#style-change-event) for the document. As a result, the returned list reflects the state _after_ applying any pending style changes to animation such as changes to animation-related style properties that have yet to be processed.

### 6.11. Extensions to the `Element` interface[](https://www.w3.org/TR/web-animations-1/#extensions-to-the-element-interface)

Since DOM Elements may be the target of an animation, the `Element` interface [[DOM]](https://www.w3.org/TR/web-animations-1/#biblio-dom) is extended as follows:

[Element](https://dom.spec.whatwg.org/#element) includes [Animatable](https://www.w3.org/TR/web-animations-1/#animatable);

This allows the following kind of usage.

elem.animate({ color: 'red' }, 2000);

### 6.12. The `AnimationPlaybackEvent` interface[](https://www.w3.org/TR/web-animations-1/#the-animationplaybackevent-interface)

[Animation playback events](https://www.w3.org/TR/web-animations-1/#animation-playback-events) are represented using the `AnimationPlaybackEvent` interface.

[[Exposed](https://webidl.spec.whatwg.org/#Exposed)=Window]
interface `AnimationPlaybackEvent` : [Event](https://dom.spec.whatwg.org/#event) {
    [constructor](https://www.w3.org/TR/web-animations-1/#dom-animationplaybackevent-animationplaybackevent)([DOMString](https://webidl.spec.whatwg.org/#idl-DOMString) `type`[](https://www.w3.org/TR/web-animations-1/#dom-animationplaybackevent-animationplaybackevent-type-eventinitdict-type), optional [AnimationPlaybackEventInit](https://www.w3.org/TR/web-animations-1/#dictdef-animationplaybackeventinit) `eventInitDict`[](https://www.w3.org/TR/web-animations-1/#dom-animationplaybackevent-animationplaybackevent-type-eventinitdict-eventinitdict) = {});
    readonly attribute [double](https://webidl.spec.whatwg.org/#idl-double)? [currentTime](https://www.w3.org/TR/web-animations-1/#dom-animationplaybackevent-currenttime);
    readonly attribute [double](https://webidl.spec.whatwg.org/#idl-double)? [timelineTime](https://www.w3.org/TR/web-animations-1/#dom-animationplaybackevent-timelinetime);
};
dictionary `AnimationPlaybackEventInit` : [EventInit](https://dom.spec.whatwg.org/#dictdef-eventinit) {
    [double](https://webidl.spec.whatwg.org/#idl-double)? [currentTime](https://www.w3.org/TR/web-animations-1/#dom-animationplaybackeventinit-currenttime) = null;
    [double](https://webidl.spec.whatwg.org/#idl-double)? [timelineTime](https://www.w3.org/TR/web-animations-1/#dom-animationplaybackeventinit-timelinetime) = null;
};

`AnimationPlaybackEvent(type, eventInitDict)`
Constructs a new `AnimationPlaybackEvent` object using the procedure defined for [constructing events](https://dom.spec.whatwg.org/#constructing-events)[[DOM]](https://www.w3.org/TR/web-animations-1/#biblio-dom).

`currentTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), readonly, nullable
The [current time](https://www.w3.org/TR/web-animations-1/#animation-current-time) of the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) that generated the event at the moment the event as queued. This will be `null` if the animation was [idle](https://www.w3.org/TR/web-animations-1/#play-state-idle) at the time the event was generated.

`timelineTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), readonly, nullable
The [time value](https://www.w3.org/TR/web-animations-1/#time-value) of the [timeline](https://www.w3.org/TR/web-animations-1/#timeline) with which the [animation](https://www.w3.org/TR/web-animations-1/#concept-animation) that generated the event is associated at the moment the event was queued. This will be `null` if the animation was not associated with an [active timeline](https://www.w3.org/TR/web-animations-1/#inactive-timeline) at the time the event was queued.

`currentTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), nullable, defaulting to `null`
See the description of the `currentTime` attribute.

`timelineTime`,  of type [double](https://webidl.spec.whatwg.org/#idl-double), nullable, defaulting to `null`
See the description of the `timelineTime` attribute.

### 6.13. Model liveness[](https://www.w3.org/TR/web-animations-1/#model-liveness)

Changes made to any part of the model, cause the entire timing model to be updated and any dependent style.

Unless otherwise stated, invoking the methods or constructors, or getting or setting the members of interfaces defined in the programming interface section of this specification does _not_ produce a [style change event](https://www.w3.org/TR/css-transitions-1/#style-change-event).

Note: Other specifications that extend this specification are expected to refine the requirements on [style change events](https://www.w3.org/TR/css-transitions-1/#style-change-event) by introducing circumstances where such events _are_ triggered. For example, when the interfaces in this specification represent animations defined by CSS markup, many of their methods will need to trigger style change events in order to reflect changes to the specified style.

_This section is non-normative_

Based on the above requirement and normative requirements elsewhere in this specification, the following invariants can be observed:

Changes made to the Web Animations model take effect immediately 
For example, if the `KeyframeEffect` associated with an `Animation` is seeked (see [§ 4.4.4 Setting the current time of an animation](https://www.w3.org/TR/web-animations-1/#setting-the-current-time-of-an-animation)) via the programming interface, the value returned when querying the animation’s `startTime` will reflect updated state of the model immediately.

// Initially animation.effect.getComputedTiming().localTime is 3000
animation.currentTime += 2000;
alert(animation.effect.getComputedTiming().localTime); // Displays "5000"

Querying the computed style of a property affected by animation returns the fully up-to-date state of the animation 
For example, if the used style of an element is queried immediately after applying a new `Animation` to that element, the result of the new animation will be incorporated in the value returned.

// Set opacity to 0 immediately
elem.animate({ opacity: 0 }, { fill: 'forwards' });
alert(window.getComputedStyle(elem).opacity); // Displays "0"

Changes made within the same task are synchronized such that the whole set of changes is rendered together 
As a result of changes to the model taking effect immediately combined with ECMAScript’s run-to-completion semantics, there should never be a situation where, for example, _only_ the changes to specified style are rendered without applying animation.

// Fade the opacity with fallback for browsers that don’t
// support Element.animate
elem.style.opacity = '0';
elem.animate([ { opacity: 1 }, { opacity: 0 } ], 500);

Note, however, that in the example above, a user agent may render a frame with _none_ of the above changes applied. This might happen, for example, if rendering occurs in a separate process that is scheduled to run shortly after the above task completes but before the changes can be communicated to the process.

The value returned by the `currentTime` attribute of a [document timeline](https://www.w3.org/TR/web-animations-1/#document-timeline) will not change within a task 
Due to the requirement on [timelines](https://www.w3.org/TR/web-animations-1/#timeline) to update their [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) each time the [update animations and send events](https://www.w3.org/TR/web-animations-1/#update-animations-and-send-events) procedure is run, querying the `currentTime` twice within a long block of code that is executed in the same script block will return the same value as shown in the following example.

var a = document.timeline.currentTime;
// ... many lines of code ...
var b = document.timeline.currentTime;
alert(b - a); // Displays 0

The time passed to a `requestAnimationFrame` callback will be equal to `document.timeline.currentTime`
Since HTML’s [event loop processing model](https://html.spec.whatwg.org/multipage/webappapis.html#event-loop-processing-model) defines that the procedure to [update animations and send events](https://www.w3.org/TR/web-animations-1/#update-animations-and-send-events) is performed prior to [running animation frame callbacks](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html.html#run-the-animation-frame-callbacks), and since the time passed to such callbacks is the same now timestamp is passed to both procedures, the [current time](https://www.w3.org/TR/web-animations-1/#timeline-current-time) of a the [default document timeline](https://www.w3.org/TR/web-animations-1/#document-default-document-timeline) should match the time passed to `requestAnimationFrame`.

window.requestAnimationFrame(function(now) {
  // Displays 0
  alert(now - document.timeline.currentTime);
});

Calling methods from this programming interface will generally _not_ cause transitions to be triggered 
Consider the following example:

// Setup transition start point
div.style.opacity = '1';
getComputedStyle(div).opacity;

// Setup transition end point
div.style.transition = 'opacity 1s';
div.style.opacity = '0';

// Fire an animation
div.animate({ opacity: [0.5, 1] }, 500);

// Wait for the transition to end -- the following will never be called!
div.addEventListener('transitionend', () => {
  console.log('transitionend');
});

In this case, calling `animate()` will _not_ trigger a [style change event](https://www.w3.org/TR/css-transitions-1/#style-change-event). As a result, the pending style change will be processed at the same time as the style change resulting from the new animation. Since the animation style will override the [before-change style](https://www.w3.org/TR/css-transitions-1/#before-change-style) and the [after-change style](https://www.w3.org/TR/css-transitions-1/#after-change-style), no transition will be generated and the event handler for the [transitionend](https://drafts.csswg.org/css-transitions/#transitionend) event will never be called.

The Media Fragments specification [[MEDIA-FRAGS]](https://www.w3.org/TR/web-animations-1/#biblio-media-frags) defines a means for addressing a temporal range of a media resource. The application of media fragments depends on the MIME type of the resource on which they are specified. For resources with the [SVG MIME type](https://svgwg.org/svg2-draft/mimereg.html#mime-registration)[[SVG11]](https://www.w3.org/TR/web-animations-1/#biblio-svg11), the application of temporal parameters is defined in the [Animation Elements](https://svgwg.org/specs/animation-elements/) specification.

Note: media fragments are defined to operate on resources based on their MIME type. As a result, temporal addressing may not be supported in all situations where Web Animations content is used.

## 8. Interaction with page display[](https://www.w3.org/TR/web-animations-1/#interaction-with-page-display)

HTML permits user agents to store [user-agent defined state](https://html.spec.whatwg.org/multipage/browsers.html#an-entry-with-persisted-user-state) along with a [session history entry](https://html.spec.whatwg.org/multipage/browsers.html#session-history-entry) so that as a user navigates between pages, the previous state of the page can be restored including state such as scroll position [[HTML]](https://www.w3.org/TR/web-animations-1/#biblio-html).

User agents that pause and resume [media elements](https://html.spec.whatwg.org/multipage/embedded-content.html#media-element) when the referencing document is unloaded and traversed, are encouraged to apply consistent handling to documents containing Web Animations content. If provided, this behavior SHOULD be achieved by adjusting the [time values](https://www.w3.org/TR/web-animations-1/#time-value) of any [timelines](https://www.w3.org/TR/web-animations-1/#timeline) that track wallclock time.

[](https://www.w3.org/TR/web-animations-1/#issue-a128cfff) Is this at odds with those [time values](https://www.w3.org/TR/web-animations-1/#time-value) being relative to `navigationStart` and with `requestAnimationFrame` using the same time as `document.timeline.currentTime`? [[Issue #2083]](https://github.com/w3c/csswg-drafts/issues/2083)

## 9. Implementation requirements[](https://www.w3.org/TR/web-animations-1/#implementation-requirements)

### 9.1. Precision of time values[](https://www.w3.org/TR/web-animations-1/#precision-of-time-values)

The internal representation of time values is implementation dependent however, it is RECOMMENDED that user agents be able to represent input time values with microsecond precision so that a [time value](https://www.w3.org/TR/web-animations-1/#time-value) (which nominally represents milliseconds) of 0.001 is distinguishable from 0.0.

### 9.2. Conformance criteria[](https://www.w3.org/TR/web-animations-1/#conformance-criteria)

This specification defines an abstract model for animation and, as such, for user agents that do not support scripting, there are no conformance criteria since there is no testable surface area.

User agents that do not support scripting, however, may implement additional technologies defined in terms of this specification in which case the definitions provided in this specification will form part of the conformance criteria of the additional technology.

A conforming scripted Web Animations user agent[](https://www.w3.org/TR/web-animations-1/#conforming-scripted-web-animations-user-agent) is a user agent that implements the API defined in [§ 6 Programming interface](https://www.w3.org/TR/web-animations-1/#programming-interface).

## 10. Acknowledgements[](https://www.w3.org/TR/web-animations-1/#acknowledgements)

Thank you to Steve Block, Michael Giuffrida, Ryan Seys, and Eric Willigers for their contributions to this specification.

Thank you also to Michiel "Pomax" Kamermans for help with the equations for a proposed smooth timing function although this feature has been deferred to a subsequent specification.

Our deep gratitude goes out to [Southern Star Animation](http://www.endemolshine.com.au/) for their kind generosity and patience in introducing the editors to the processes and techniques used producing broadcast animations.

## 11. Changes since last publication[](https://www.w3.org/TR/web-animations-1/#changes-since-last-publication)

The following changes have been made since the [8 September 2022 Working Draft](https://www.w3.org/TR/2022/WD-web-animations-1-20220908/):

*   Updated the procedure to [set the playback rate](https://www.w3.org/TR/web-animations-1/#set-the-playback-rate) to main the start time and swap start time position when playback rate is flipped on non-monotonic timelines.

*   Factored out the definition of [relevant animations](https://www.w3.org/TR/web-animations-1/#relevant-animations) for use by other specs.

*   Updated the definition of [current](https://www.w3.org/TR/web-animations-1/#current) animation effects such that they are considered current if they are non-idle and associated with non-increasing timelines.

*   Fixed a code example in the [§ 4.6 Fill behavior](https://www.w3.org/TR/web-animations-1/#fill-behavior) section.

The [changelog](https://github.com/w3c/csswg-drafts/commits/main/web-animations-1) provides a more detailed history.

## Appendix A: Animation types of existing properties[](https://www.w3.org/TR/web-animations-1/#animation-types)

Typically the [animation type](https://www.w3.org/TR/web-animations-1/#animation-type) of a property is included along with its definition. However, for some properties defined in older or very mature specifications the animation type information is not included. All such properties are assumed to have an animation type of [by computed value](https://www.w3.org/TR/web-animations-1/#by-computed-value) unless they are one of the exceptions listed below.

### Animation of [font-weight](https://www.w3.org/TR/css-fonts-4/#propdef-font-weight)[](https://www.w3.org/TR/web-animations-1/#animating-font-weight)

[font-weight](https://www.w3.org/TR/css-fonts-4/#propdef-font-weight) property values prior to level 4 are [combined](https://www.w3.org/TR/css-values-4/#combining-values) as follows:

*   [Interpolated](https://www.w3.org/TR/css-values-4/#interpolation) via discrete steps (multiples of 100). The interpolation happens in real number space as for [<number>](https://www.w3.org/TR/css-values-4/#number-value)s and is converted to an integer by rounding to the nearest multiple of 100, with values halfway between multiples of 100 rounded towards positive infinity.

*   [Addition](https://www.w3.org/TR/css-values-4/#addition) of [font-weight](https://www.w3.org/TR/css-fonts-4/#propdef-font-weight) values is defined as V result = V a + V b

Note: This definition is obsoleted by [[CSS-FONTS-4]](https://www.w3.org/TR/web-animations-1/#biblio-css-fonts-4) where the requirement that a [font-weight](https://www.w3.org/TR/css-fonts-4/#propdef-font-weight) value be a multiple of 100 is dropped. At that point the [animation type](https://www.w3.org/TR/web-animations-1/#animation-type) for font-weight is simply [by computed value](https://www.w3.org/TR/web-animations-1/#by-computed-value).

### Animation of [visibility](https://www.w3.org/TR/css-display-3/#propdef-visibility)[](https://www.w3.org/TR/web-animations-1/#animating-visibility)

For the [visibility](https://www.w3.org/TR/css-display-3/#propdef-visibility) property, [visible](https://www.w3.org/TR/css-display-3/#valdef-visibility-visible) is [interpolated](https://www.w3.org/TR/css-values-4/#interpolation) as a discrete step where values of p between 0 and 1 map to visible and other values of p map to the closer endpoint; if neither value is visible then [discrete](https://www.w3.org/TR/web-animations-1/#discrete) animation is used.

### Animation of [box-shadow](https://www.w3.org/TR/css-backgrounds-3/#propdef-box-shadow) and [text-shadow](https://www.w3.org/TR/css-text-decor-4/#propdef-text-shadow)[](https://www.w3.org/TR/web-animations-1/#animating-shadow-lists)

Animation the [box-shadow](https://www.w3.org/TR/css-backgrounds-3/#propdef-box-shadow) or [text-shadow](https://www.w3.org/TR/css-text-decor-4/#propdef-text-shadow) property follows the procedures for [combining](https://www.w3.org/TR/css-values-4/#combining-values)shadow lists as follows:

Each shadow in the list (treating none as a 0-length list) is interpolated component-wise as with [by computed value](https://www.w3.org/TR/web-animations-1/#by-computed-value) behavior. However, if both input shadows are inset or both input shadows are not inset, then the interpolated shadow must match the input shadows in that regard. If any pair of input shadows has one inset and the other not inset, the entire shadow-list uses [discrete](https://www.w3.org/TR/web-animations-1/#discrete) animation. If the lists of shadows have different lengths, then the shorter list is padded at the end with shadows whose color is [transparent](https://www.w3.org/TR/css-color-4/#valdef-color-transparent), all lengths are 0, and whose inset (or not) matches the longer list.

[Addition](https://www.w3.org/TR/css-values-4/#addition) of two [shadow lists](https://www.w3.org/TR/web-animations-1/#combining-shadow-lists)V a and V b is defined as [list](https://infra.spec.whatwg.org/#list) concatenation such that V result is equal to V a[extended](https://infra.spec.whatwg.org/#list-extend) with V b.

[Accumulation](https://www.w3.org/TR/css-values-4/#accumulation) of [shadow lists](https://www.w3.org/TR/web-animations-1/#combining-shadow-lists) follows the matching rules for interpolation above, performing addition on each component according to its type, or falling back to [discrete](https://www.w3.org/TR/web-animations-1/#discrete) animation if the inset values do not match.

Conformance requirements are expressed with a combination of descriptive assertions and RFC 2119 terminology. The key words “MUST”, “MUST NOT”, “REQUIRED”, “SHALL”, “SHALL NOT”, “SHOULD”, “SHOULD NOT”, “RECOMMENDED”, “MAY”, and “OPTIONAL” in the normative parts of this document are to be interpreted as described in RFC 2119. However, for readability, these words do not appear in all uppercase letters in this specification.

All of the text of this specification is normative except sections explicitly marked as non-normative, examples, and notes. [[RFC2119]](https://www.w3.org/TR/web-animations-1/#biblio-rfc2119)

Examples in this specification are introduced with the words “for example” or are set apart from the normative text with `class="example"`, like this:

Informative notes begin with the word “Note” and are set apart from the normative text with `class="note"`, like this:

Note, this is an informative note.

Advisements are normative sections styled to evoke special attention and are set apart from other normative text with `<strong class="advisement">`, like this: **UAs MUST provide an accessible alternative.**

A style sheet is conformant to this specification if all of its statements that use syntax defined in this module are valid according to the generic CSS grammar and the individual grammars of each feature defined in this module.

A renderer is conformant to this specification if, in addition to interpreting the style sheet as defined by the appropriate specifications, it supports all the features defined by this specification by parsing them correctly and rendering the document accordingly. However, the inability of a UA to correctly render a document due to limitations of the device does not make the UA non-conformant. (For example, a UA is not required to render color on a monochrome monitor.)

An authoring tool is conformant to this specification if it writes style sheets that are syntactically correct according to the generic CSS grammar and the individual grammars of each feature in this module, and meet all other conformance requirements of style sheets as described in this module.

So that authors can exploit the forward-compatible parsing rules to assign fallback values, CSS renderers **must** treat as invalid (and [ignore as appropriate](https://www.w3.org/TR/CSS21/conform.html#ignore)) any at-rules, properties, property values, keywords, and other syntactic constructs for which they have no usable level of support. In particular, user agents **must not** selectively ignore unsupported component values and honor supported values in a single multi-value property declaration: if any value is considered invalid (as unsupported values must be), CSS requires that the entire declaration be ignored.

Once a specification reaches the Candidate Recommendation stage, non-experimental implementations are possible, and implementors should release an unprefixed implementation of any CR-level feature they can demonstrate to be correctly implemented according to spec.

To establish and maintain the interoperability of CSS across implementations, the CSS Working Group requests that non-experimental CSS renderers submit an implementation report (and, if necessary, the testcases used for that implementation report) to the W3C before releasing an unprefixed implementation of any CSS features. Testcases submitted to W3C are subject to review and correction by the CSS Working Group.
