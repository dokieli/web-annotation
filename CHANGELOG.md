# Changelog

## [1.2.1](https://github.com/dokieli/web-annotation/compare/v1.2.0...v1.2.1) (2026-11-29)


### Bug Fixes

* encode attribute values and data-carrying text in HTML serialization ([#5](https://github.com/dokieli/web-annotation/issues/5)) ([b3610ff](https://github.com/dokieli/web-annotation/commit/b3610ffccd71c6ac2e4c2cfa6e586d15555e4aba))

## [1.2.0](https://github.com/dokieli/web-annotation/compare/v1.1.0...v1.2.0) (2026-11-28)


### Features

* export selectorToHTML, add 'first' selectorType, encode quote text ([#3](https://github.com/dokieli/web-annotation/issues/3)) ([978c673](https://github.com/dokieli/web-annotation/commit/978c673724b38dee14f8bf1ea5c614fe1c0d6533))

## [1.1.0](https://github.com/dokieli/web-annotation/compare/v1.0.1...v1.1.0) (2026-08-10)


### Features

* **parse:** read arbitrary JSON-LD with a built-in parser ([bc7050a](https://github.com/dokieli/web-annotation/commit/bc7050ab50110b20a09128cd0f799dd1fedecd02))

## [1.0.1](https://github.com/dokieli/web-annotation/compare/v1.0.0...v1.0.1) (2026-07-09)


### Bug Fixes

* Update refined by markup structure and use specific labels ([f474a4e](https://github.com/dokieli/web-annotation/commit/f474a4e01f66855f88c054a2f5cd79fc77079eb4))

## 1.0.0 (2026-07-08)

Making it so! Initial release of `@dokieli/web-annotation` - a W3C Web Annotation implementation. Source code derived and extended from https://git.dokie.li/web-annotation/ .

### Features

* Create, serialize, and parse W3C Web Annotations, with JSON-LD and HTML+RDFa output.
* Typed selectors (TextQuote, TextPosition, Fragment, XPath, Range) and states (TimeState, HttpRequestState), including cross-node RangeSelector.
* DOM anchoring: compute selectors from a selection, resolve any selector back to a Range, and apply/restore highlight marks.
* Validated against the W3C `web-annotation-tests` conformance suite.
