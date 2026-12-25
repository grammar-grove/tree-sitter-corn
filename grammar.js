/**
 * @file Corn grammar for tree-sitter
 * @author Jake Stanger <mail@jstanger.dev>
 * @license MIT
 */

/* eslint-disable arrow-parens */
/* eslint-disable camelcase */
/* eslint-disable-next-line spaced-comment */
/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const INPUT_NAME = /[A-Za-z_][A-Za-z0-9_]*/;

/**
 * Digits of one radix, optionally separated by single underscores.
 *
 * @param {RegExp} digit
 */
function digits(digit) {
  return seq(repeat1(digit), repeat(seq("_", repeat1(digit))));
}

module.exports = grammar({
  name: "corn",

  extras: ($) => [$.comment, /\s/],

  rules: {
    source_file: ($) => seq(optional($.assign_block), $.object),

    assign_block: ($) => seq("let", "{", repeat($.assignment), "}", "in"),

    assignment: ($) => seq($.input, "=", $.value),

    input: (_) => token(seq("$", INPUT_NAME)),

    value: ($) => choice($.object, $.array, $.input, $.string, $.float, $.integer, $.boolean, $.null),

    object: ($) => seq("{", repeat($._object_value), "}"),

    _object_value: ($) => choice($.pair, $.spread),

    array: ($) => seq("[", repeat($._array_value), "]"),

    _array_value: ($) => choice($.value, $.spread),

    pair: ($) => seq($.path, "=", $.value),

    path: ($) => seq($.path_seg, repeat(seq(".", $.path_seg))),

    // Braces are excluded so that `}}` closes two objects, quotes are only valid around a whole segment. ~keep
    path_seg: (_) => choice(token(/[^\s.={}"']+/), token(seq("'", repeat1(choice(/[^'\\]/, /\\./)), "'"))),

    string: ($) => seq('"', repeat(choice(alias($._interpolation, $.input), $.char)), token.immediate('"')),

    // The `${name}` form exists only inside strings, where a bare `$name` is literal text. ~keep
    _interpolation: (_) => token.immediate(prec(3, seq("${", INPUT_NAME, "}"))),

    // Immediate, so that whitespace and `//` inside a string are not read as extras. ~keep
    char: (_) =>
      token.immediate(prec(2, choice(/[^"\\]/, /\\["\\nrt${}]/, /\\u\{[0-9a-fA-F]{1,6}\}/, /\\u[0-9a-fA-F]{4}/))),

    float: (_) => token(seq(optional("-"), /[0-9]+/, ".", /[0-9]*/, optional(seq(/[eE]/, /[+-]/, /[0-9]+/)))),

    integer: (_) =>
      token(
        seq(
          optional("-"),
          choice(
            seq("0x", digits(/[0-9a-fA-F]/)),
            seq("0o", digits(/[0-7]/)),
            seq("0b", digits(/[01]/)),
            digits(/[0-9]/),
          ),
        ),
      ),

    boolean: (_) => choice("true", "false"),

    null: (_) => "null",

    spread: ($) => seq("..", $.input),

    // Above path_seg, which matches a comment without spaces at the same length. ~keep
    comment: (_) => token(prec(1, seq("//", /[^\n]*/))),
  },
});
