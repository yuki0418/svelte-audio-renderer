# Changelog

## [0.1.1](https://github.com/yuki0418/svelte-audio-renderer/compare/v0.1.0...v0.1.1) (2026-11-30)


### Bug Fixes

* exclude the generated CHANGELOG.md from prettier so releases pass lint ([485f281](https://github.com/yuki0418/svelte-audio-renderer/commit/485f281225909fb6bf3a095a100e5d8124e8f0e8))

## [0.1.0](https://github.com/yuki0418/svelte-audio-renderer/compare/v0.0.1...v0.1.0) (2026-11-30)


### Features

* add a documentation site with guides, API reference and live examples ([1756786](https://github.com/yuki0418/svelte-audio-renderer/commit/17567867b4d28217d1e7ba8a00fbe7ea3cda00ba))
* add a drum machine example with sample-accurate scheduling ([dde9f24](https://github.com/yuki0418/svelte-audio-renderer/commit/dde9f247613c08825ee36f07cb220e7cfa24c4a6))
* add a polyphonic synth example with filter envelope and FM mode ([db41be0](https://github.com/yuki0418/svelte-audio-renderer/commit/db41be0f11b250d3d641fc419a2acc2d955af06b))
* add a spatial audio example with draggable panner sources ([8b05087](https://github.com/yuki0418/svelte-audio-renderer/commit/8b05087e00b697fe94a0e4b9a2068f0e810b149f))
* add an effects rack example with a recursive, reorderable chain ([3c0d4af](https://github.com/yuki0418/svelte-audio-renderer/commit/3c0d4af3eec95ec793d2f80df5ec1feaac26bfaa))
* add audioNode attachment helper for direct AudioNode access ([64267b3](https://github.com/yuki0418/svelte-audio-renderer/commit/64267b302a361bf4539b27bc3d254bf981f53ce3))
* add audioWorklet with creation options and custom AudioParams ([dd8f069](https://github.com/yuki0418/svelte-audio-renderer/commit/dd8f069a4efaa43811ef591259b10acb3ae5f050))
* add channelSplitter and channelMerger with output/input connection attributes ([195c713](https://github.com/yuki0418/svelte-audio-renderer/commit/195c713a25a8d2c07afd96b32289ff523c8ad2a2))
* add effect and analyser nodes with string numbers and default reset ([b47ba83](https://github.com/yuki0418/svelte-audio-renderer/commit/b47ba83cb436742e0298b2df583fff58ccdf055f))
* add element types for svelte-check generated from Web Audio node types ([62cfb94](https://github.com/yuki0418/svelte-audio-renderer/commit/62cfb94e47f33649dc263b6de75df81d0e14d01c))
* add keyboard example with polyphonic keyed each ([f5e9e95](https://github.com/yuki0418/svelte-audio-renderer/commit/f5e9e95e947f14da0500f8c4e4fb19b338a14427))
* add oscillator, bufferSource and constantSource with start/stop scheduling ([6d7d1c5](https://github.com/yuki0418/svelte-audio-renderer/commit/6d7d1c5b08cc87663528f12a5c5d749b15d2e794))
* add renderer foundation with tree, createRoot and test setup ([bfa9163](https://github.com/yuki0418/svelte-audio-renderer/commit/bfa916344181c7147a3cf81c893817b95f526002))
* add Web Audio custom renderer with oscillator and gain ([96d05be](https://github.com/yuki0418/svelte-audio-renderer/commit/96d05be6bf299d2b384fe3130c8d76e6495a5a99))
* connect child nodes into parent AudioParams with the param attribute ([e819cf5](https://github.com/yuki0418/svelte-audio-renderer/commit/e819cf5da70ce9132c00a7fafe985d8411b78d08))
* create, connect and configure gain nodes ([5e00560](https://github.com/yuki0418/svelte-audio-renderer/commit/5e005608fefdceafded48a13329247424fdea012))
* embed audio components in other renderers with setAudioContext and make SSR safe ([fe711e5](https://github.com/yuki0418/svelte-audio-renderer/commit/fe711e551a0d514a68938229c518570ac0837b3e))
* forward element events like onended to the AudioNode ([8e48285](https://github.com/yuki0418/svelte-audio-renderer/commit/8e482858d6a8c06856dbad220f1ff5632791cb09))
* smooth live AudioParam changes with setTargetAtTime ([bfd19a0](https://github.com/yuki0418/svelte-audio-renderer/commit/bfd19a005baa7cab837e04643067a821f62ffa7b))
* support creation-time options, live-only media nodes and skip read-only properties ([97aa01d](https://github.com/yuki0418/svelte-audio-renderer/commit/97aa01dec2a22ad3a6296b338f780848003231fb))
