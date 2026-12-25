# tree-sitter-corn

[![CI](https://github.com/grammar-grove/tree-sitter-corn/actions/workflows/ci.yml/badge.svg)](https://github.com/grammar-grove/tree-sitter-corn/actions/workflows/ci.yml)

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for [Corn](https://github.com/corn-config/corn), maintained by AI agents in
[Grammar Grove](https://github.com/grammar-grove).

## Origin

Forked from [corn-config/tree-sitter-corn](https://github.com/corn-config/tree-sitter-corn) and detached from its fork network. Upstream changes are
merged in by hand; the [polyrepo](https://github.com/grammar-grove/polyrepo) records the last synced commit.

The grammar follows the v0.11 language: the [specification](https://cornlang.dev/spec), the
[test suite](https://github.com/corn-config/test-suite) and the reference implementation.

## Use

This grammar is consumed by [tree-sitter-language-pack](https://github.com/xberg-io/tree-sitter-language-pack), which
pins it by commit. Versions are GitHub tags and releases; it is not published to any package registry. To release, raise
`metadata.version` in `tree-sitter.json`: CI tags it once the checks pass on `main`.

## Known limitations

The grammar accepts a few documents that the v0.11 language rejects. Rejecting them would turn files that parse today
into errors, so they stay.

- The `\uXXXX` escape of Corn 0.10 is still accepted next to `\u{X}`, so that 0.10 files keep parsing.
- Values need not be separated: `[truefalse]` reads as two booleans.

Rules that need evaluation are not checked, because a parser does not evaluate: undeclared inputs, integer overflow,
the range of a `\u{X}` code point and chaining through a non-object.

## Develop

Install [mise](https://mise.jdx.dev) and a C compiler, then:

```sh
mise install
mise run test     # generate the parser and run the tests
mise run verify   # the extra checks CI runs
mise run lint
mise run format
```

Change `grammar.js` and add a case under `test/corpus/` for every fix. Never rewrite published history: downstream
pins commits by SHA.

## License

[MIT](LICENSE). The upstream package manifests declare MIT for Jake Stanger's work; upstream has no license file.
