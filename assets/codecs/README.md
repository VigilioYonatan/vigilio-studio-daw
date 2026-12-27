# Local audio encoders

These optional encoders are loaded separately by vigilio-codecs.js. They can be replaced by updating the source files and their integrity entries in sw.js.

- MP3 uses [LAME](https://lame.sourceforge.net/) through [@breezystack/lamejs 1.2.7](https://github.com/shijinyu/lamejs), LGPL-3.0. The file lame-1.2.7.js is the unmodified dist/lamejs.iife.js from [the package](https://registry.npmjs.org/@breezystack/lamejs/-/lamejs-1.2.7.tgz). See LAME-LICENSE.txt, LGPL-3.0-only.txt and GPL-3.0-only.txt.
- FLAC uses [libflacjs 5.6.0](https://github.com/mmig/libflac.js), MIT wrapper around [Xiph FLAC](https://xiph.org/flac/). The JavaScript and WebAssembly files are unmodified dist files from [the package](https://registry.npmjs.org/libflacjs/-/libflacjs-5.6.0.tgz). See FLAC-LICENSE.txt and the [libFLAC license](https://github.com/xiph/flac/blob/master/COPYING.Xiph).
