<?php
/**
 * autobuild/expr.php - a tiny, safe arithmetic evaluator for auto-built tools.
 * Supports numbers, field ids, + - * / ^ %, parentheses, unary minus, and the
 * functions min max round abs sqrt pow log exp floor ceil. Nothing else, so an
 * AI-written formula can never run code. The same grammar is implemented in
 * assets/js/tools/shared/auto-tool.js for the browser.
 */

declare(strict_types=1);

const AUTO_FUNCS = ['min', 'max', 'round', 'abs', 'sqrt', 'pow', 'log', 'exp', 'floor', 'ceil'];

function auto_tokens(string $expr): array
{
    if (strlen($expr) > 400) {
        throw new InvalidArgumentException('Formula too long');
    }
    preg_match_all('/\s*(\d+(?:\.\d+)?|[a-z_][a-z0-9_]*|[-+*\/^%(),])/A', $expr, $m);
    $joined = implode('', $m[0]);
    if (preg_replace('/\s+/', '', $joined) !== preg_replace('/\s+/', '', $expr)) {
        throw new InvalidArgumentException('Formula has characters that are not allowed');
    }
    return $m[1];
}

/** Evaluates $expr with $vars. Throws on anything unknown. */
function auto_eval(string $expr, array $vars): float
{
    $t = auto_tokens($expr);
    $i = 0;
    $peek = static function () use (&$t, &$i) { return $t[$i] ?? null; };
    $next = static function () use (&$t, &$i) { return $t[$i++] ?? null; };
    $parseExpr = null;
    $primary = static function () use (&$peek, &$next, &$parseExpr, $vars): float {
        $tok = $next();
        if ($tok === null) throw new InvalidArgumentException('Unexpected end of formula');
        if ($tok === '-') return -$GLOBALS['__auto_unary']();
        if ($tok === '+') return $GLOBALS['__auto_unary']();
        if ($tok === '(') { $v = $parseExpr(); if ($next() !== ')') throw new InvalidArgumentException('Missing )'); return $v; }
        if (is_numeric($tok)) return (float) $tok;
        if (in_array($tok, AUTO_FUNCS, true)) {
            if ($next() !== '(') throw new InvalidArgumentException('Expected ( after ' . $tok);
            $args = [];
            if ($peek() !== ')') { do { $args[] = $parseExpr(); } while ($peek() === ',' && $next() !== null); }
            if ($next() !== ')') throw new InvalidArgumentException('Missing ) after ' . $tok);
            switch ($tok) {
                case 'min': return (float) min($args ?: [0]);
                case 'max': return (float) max($args ?: [0]);
                case 'round': return round($args[0] ?? 0, (int) ($args[1] ?? 0));
                case 'abs': return abs($args[0] ?? 0);
                case 'sqrt': return sqrt($args[0] ?? 0);
                case 'pow': return pow($args[0] ?? 0, $args[1] ?? 1);
                case 'log': return log($args[0] ?? 0);
                case 'exp': return exp($args[0] ?? 0);
                case 'floor': return floor($args[0] ?? 0);
                case 'ceil': return ceil($args[0] ?? 0);
            }
        }
        if (array_key_exists($tok, $vars)) return (float) $vars[$tok];
        throw new InvalidArgumentException('Unknown name in formula: ' . $tok);
    };
    $power = static function () use (&$peek, &$next, $primary): float {
        $base = $primary();
        if ($peek() === '^') { $next(); return pow($base, $GLOBALS['__auto_unary']()); }
        return $base;
    };
    $GLOBALS['__auto_unary'] = $power;
    $term = static function () use (&$peek, &$next, $power): float {
        $v = $power();
        while (in_array($peek(), ['*', '/', '%'], true)) {
            $op = $next(); $r = $power();
            $v = $op === '*' ? $v * $r : ($op === '/' ? ($r == 0 ? NAN : $v / $r) : ($r == 0 ? NAN : fmod($v, $r)));
        }
        return $v;
    };
    $parseExpr = static function () use (&$peek, &$next, $term): float {
        $v = $term();
        while (in_array($peek(), ['+', '-'], true)) { $op = $next(); $r = $term(); $v = $op === '+' ? $v + $r : $v - $r; }
        return $v;
    };
    $v = $parseExpr();
    if ($i !== count($t)) throw new InvalidArgumentException('Unexpected ' . $t[$i] . ' in formula');
    return $v;
}
