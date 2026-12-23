<?php
/** Екі тіл. Қазақшасы /, орысшасы /ru/ мекенжайында тұрады, бөлек плагин керек емес. */
defined('ABSPATH') || exit;

(function () {
    $GLOBALS['movi_lang'] = 'kk';
    if (is_admin() || empty($_SERVER['REQUEST_URI'])) return;
    $home = rtrim((string) parse_url(get_option('home'), PHP_URL_PATH), '/');
    $uri = wp_unslash($_SERVER['REQUEST_URI']);
    if (preg_match('#^' . preg_quote($home, '#') . '/ru(?=/|\?|$)#', $uri, $m)) {
        $GLOBALS['movi_lang'] = 'ru';
        $rest = substr($uri, strlen($m[0]));
        $_SERVER['REQUEST_URI'] = $home . ($rest === '' || $rest[0] !== '/' ? '/' . $rest : $rest);
        add_filter('redirect_canonical', '__return_false');
    }
})();

function movi_lang() { return $GLOBALS['movi_lang']; }
function movi_is_ru() { return movi_lang() === 'ru'; }

/** Сайт ішіндегі сілтеме, қазіргі тілде. */
function movi_url($path = '/', $lang = null) {
    $lang = $lang ?: movi_lang();
    return home_url(($lang === 'ru' ? '/ru' : '') . '/' . ltrim($path, '/'));
}
function movi_path_of($url) { return substr($url, strlen(untrailingslashit(home_url()))) ?: '/'; }
/** Осы беттің басқа тілдегі мекенжайы. */
function movi_here($lang) {
    if (is_singular()) $p = movi_path_of(get_permalink());
    elseif (is_post_type_archive('lustra')) $p = movi_path_of(get_post_type_archive_link('lustra'));
    else $p = '/';
    return movi_url($p, $lang);
}

/** Мәтін: inc/text.json, баптаулардан өзгертілген болса, сол алынады. */
function movi_t($key) {
    static $all = null;
    if ($all === null) $all = json_decode(file_get_contents(MOVI_DIR . '/inc/text.json'), true);
    $own = movi_opt($key . '_' . movi_lang());
    if ($own) return $own;
    return $all[$key][movi_lang()] ?? $key;
}
function movi_e($key) { echo esc_html(movi_t($key)); }

add_filter('language_attributes', function () { return 'lang="' . movi_lang() . '"'; });
add_action('wp_head', function () {
    if (is_404()) return;
    printf('<link rel="alternate" hreflang="kk" href="%s"><link rel="alternate" hreflang="ru" href="%s">' . "\n", esc_url(movi_here('kk')), esc_url(movi_here('ru')));
}, 2);
remove_action('wp_head', 'rel_canonical');
add_action('wp_head', function () { if (!is_404()) printf('<link rel="canonical" href="%s">' . "\n", esc_url(movi_here(movi_lang()))); }, 2);
