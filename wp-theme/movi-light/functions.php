<?php
/** MOVI LIGHT темасы. Бөліктері inc/ ішінде. */
defined('ABSPATH') || exit;
define('MOVI_DIR', get_template_directory());
define('MOVI_URI', get_template_directory_uri());
foreach (['lang', 'settings', 'lustra', 'assets', 'import'] as $movi_part) require MOVI_DIR . "/inc/$movi_part.php";

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('html5', ['script', 'style', 'gallery', 'caption']);
    foreach ([360, 560, 900] as $w) add_image_size("movi-$w", $w, 0);
});

/** Бірінші іске қосқанда: сілтемелер түрі мен «Байланыс» беті. */
add_action('after_switch_theme', function () {
    if (!get_option('permalink_structure')) update_option('permalink_structure', '/%postname%/');
    if (!get_page_by_path('baylanys')) wp_insert_post(['post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Байланыс', 'post_name' => 'baylanys']);
    movi_register();
    flush_rewrite_rules();
});

/** Таңдалған дизайн: 1, 2 не 3. */
function movi_variant() {
    static $v = null;
    if ($v === null) $v = (int) apply_filters('movi_variant', movi_opt('variant'));
    return in_array($v, [1, 2, 3], true) ? $v : 1;
}
add_filter('body_class', function ($c) { $c[] = 'v' . movi_variant(); return $c; });
