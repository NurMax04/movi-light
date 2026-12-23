<?php
/** Стиль бет ішіне салынады, скрипт кейін жүктеледі: телефонда бірінші экран бірден шығады. */
defined('ABSPATH') || exit;

function movi_asset($p) { return MOVI_URI . "/$p"; }
function movi_script($p) { printf('<script src="%s?v=%s" defer></script>' . "\n", esc_url(movi_asset($p)), esc_attr(substr(md5_file(MOVI_DIR . "/$p"), 0, 8))); }
function movi_view() { return is_front_page() ? 'home' : (is_post_type_archive('lustra') ? 'catalog' : (is_singular('lustra') ? 'item' : 'page')); }

add_action('wp_head', function () {
    $v = movi_variant(); $css = '';
    foreach (["assets/base.css", "variants/$v/style.css", is_front_page() ? "variants/$v/home.css" : 'assets/inner.css', is_front_page() ? '' : "variants/$v/inner.css"] as $f)
        if ($f && is_file(MOVI_DIR . "/$f")) $css .= file_get_contents(MOVI_DIR . "/$f");
    $css = preg_replace(['#/\*.*?\*/#s', '/\s*\n\s*/'], '', $css);
    $css = str_replace('url(~', 'url(' . MOVI_URI . '/', $css);
    foreach (json_decode(file_get_contents(MOVI_DIR . "/variants/$v/fonts.json"), true) as $f) printf('<link rel="preload" as="font" type="font/woff2" href="%s" crossorigin>' . "\n", esc_url(movi_asset("assets/fonts/$f")));
    echo '<style>' . $css . "</style>\n<script>document.documentElement.className='js'</script>\n"; // phpcs:ignore
    movi_script('assets/site.js');
    if (is_front_page()) { if (is_file(MOVI_DIR . "/variants/$v/home.js")) movi_script("variants/$v/home.js"); }
}, 5);
add_action('wp_head', function () {
    $d = is_singular('lustra') ? movi_name() . '. ' . movi_spec() : movi_t('desc');
    printf('<meta name="description" content="%s"><meta property="og:title" content="%s"><meta property="og:description" content="%s"><meta property="og:type" content="website">', esc_attr($d), esc_attr(wp_get_document_title()), esc_attr($d));
    $img = is_singular('lustra') ? get_the_post_thumbnail_url(null, 'movi-900') : movi_asset('variants/' . movi_variant() . '/og.jpg');
    printf('<meta property="og:image" content="%s"><link rel="icon" href="%s" type="image/svg+xml">' . "\n", esc_url($img), esc_url(movi_asset('assets/img/favicon.svg')));
}, 6);
add_filter('document_title_parts', function ($t) {
    if (is_front_page()) return ['title' => movi_t('title')];
    if (is_post_type_archive('lustra')) $t['title'] = movi_t('catalog_title');
    if (is_singular('lustra')) $t['title'] = movi_name();
    if (is_page('baylanys')) $t['title'] = movi_t('contacts');
    $t['site'] = 'MOVI LIGHT'; unset($t['tagline']); return $t;
});
add_filter('document_title_separator', function () { return '|'; });

/** Темаға керек емес WordPress файлдары. */
add_action('init', function () {
    remove_action('wp_head', 'print_emoji_detection_script', 7); remove_action('wp_print_styles', 'print_emoji_styles');
    remove_action('wp_head', 'wp_generator'); remove_action('wp_head', 'rsd_link'); remove_action('wp_head', 'wlwmanifest_link'); remove_action('wp_head', 'wp_shortlink_wp_head'); remove_action('wp_head', 'rest_output_link_wp_head'); remove_action('wp_head', 'wp_oembed_add_discovery_links'); remove_action('wp_head', 'feed_links', 2); remove_action('wp_head', 'feed_links_extra', 3); remove_action('wp_head', 'adjacent_posts_rel_link_wp_head', 10);
    remove_action('wp_enqueue_scripts', 'wp_enqueue_global_styles'); remove_action('wp_footer', 'wp_enqueue_global_styles', 1);
});
add_action('wp_enqueue_scripts', function () { foreach (['wp-block-library', 'classic-theme-styles', 'global-styles'] as $h) wp_dequeue_style($h); }, 100);
add_filter('wp_img_tag_add_auto_sizes', '__return_false');
add_filter('wp_speculation_rules_configuration', function () { return ['mode' => 'prefetch', 'eagerness' => 'moderate']; });
/** Нұсқа папкасындағы сурет: AVIF, қосалқысы WebP. */
function movi_img($name, $widths, $sizes, $w, $h, $alt = '', $attr = 'loading="lazy"') {
    $b = movi_asset('variants/' . movi_variant() . "/$name");
    printf('<picture><source type="image/avif" srcset="%s" sizes="%s"><img src="%s" width="%d" height="%d" alt="%s" decoding="async" %s></picture>', esc_attr(implode(',', array_map(function ($x) use ($b) { return "$b-$x.avif {$x}w"; }, $widths))), esc_attr($sizes), esc_url("$b.webp"), $w, $h, esc_attr($alt), $attr); // phpcs:ignore
}
