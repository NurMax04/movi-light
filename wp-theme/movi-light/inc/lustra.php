<?php
/** Люстра: жазба түрі, бөлімдері, баға мен сипаттама өрістері. */
defined('ABSPATH') || exit;

const MOVI_TYPES = ['inst' => ['Инсталляция', 'Инсталляции'], 'crystal' => ['Хрусталь', 'Хрусталь'], 'ring' => ['LED сақина', 'LED-кольца'], 'arm' => ['Рожковый', 'Рожковые'], 'pend' => ['Аспалы', 'Подвесные']];
const MOVI_ROOMS = ['living' => ['Қонақ бөлме', 'Гостиная'], 'kitchen' => ['Асүй', 'Кухня'], 'stairs' => ['Баспалдақ', 'Лестница']];

function movi_register() {
    register_post_type('lustra', [
        'labels' => ['name' => 'Люстралар', 'singular_name' => 'Люстра', 'add_new' => 'Люстра қосу', 'add_new_item' => 'Жаңа люстра', 'edit_item' => 'Люстраны өзгерту', 'all_items' => 'Барлық люстра', 'search_items' => 'Люстра іздеу', 'featured_image' => 'Басты суреті', 'set_featured_image' => 'Суретін таңдау'],
        'public' => true, 'has_archive' => 'katalog', 'rewrite' => ['slug' => 'katalog', 'with_front' => false], 'menu_icon' => 'dashicons-lightbulb', 'menu_position' => 4,
        'supports' => ['title', 'editor', 'thumbnail', 'page-attributes'], 'show_in_rest' => false,
    ]);
    foreach (['lustra_tur' => ['Түрлері', 'Түрі'], 'lustra_bolme' => ['Бөлмелер', 'Бөлме']] as $t => $l)
        register_taxonomy($t, 'lustra', ['labels' => ['name' => $l[0], 'singular_name' => $l[1]], 'hierarchical' => true, 'public' => false, 'show_ui' => true, 'show_admin_column' => true]);
}
add_action('init', 'movi_register');
add_action('pre_get_posts', function ($q) {
    if (!is_admin() && $q->is_main_query() && $q->is_post_type_archive('lustra')) { $q->set('posts_per_page', 300); $q->set('orderby', ['menu_order' => 'ASC', 'date' => 'DESC']); }
});

/** Барлық өріс бір жерде: кілті => [жазуы, түрі]. */
function movi_meta_fields() {
    return ['price' => ['Бағасы, ₸ (бос болса «Бағасын сұраңыз»)', 'number'], 'old' => ['Ескі бағасы, ₸', 'number'], 'off' => ['Жеңілдік, % (ескі баға белгісіз болса)', 'number'], 'from' => ['«бастап» деп жазу', 'check'], 'sale' => ['Жеңілдікте', 'check'],
        'spec' => ['Қысқаша (қазақша)', 'text'], 'name_ru' => ['Атауы (орысша)', 'text'], 'spec_ru' => ['Қысқаша (орысша)', 'text'], 'text_ru' => ['Сипаттамасы (орысша)', 'area'],
        'params' => ['Параметрлері (әр жолға: Диаметрі: 80 см)', 'area'], 'params_ru' => ['Параметрлері, орысша', 'area'], 'gallery' => ['Қосымша суреттер (медиа нөмірлері, үтірмен)', 'text'], 'post' => ['Instagram посты (сілтеме)', 'url'], 'wide' => ['Каталогта жалпақ көрсету', 'check']];
}
add_action('add_meta_boxes', function () { add_meta_box('movi', 'Бағасы мен сипаттамасы', 'movi_meta_box', 'lustra', 'normal', 'high'); });
function movi_meta_box($p) {
    wp_nonce_field('movi_meta', 'movi_nonce');
    echo '<style>.movi-f{display:grid;grid-template-columns:230px 1fr;gap:10px 16px;align-items:start}.movi-f input:not([type=checkbox]),.movi-f textarea{width:100%}</style><div class="movi-f">';
    foreach (movi_meta_fields() as $k => $f) {
        $v = get_post_meta($p->ID, "_movi_$k", true); $n = 'movi_f[' . esc_attr($k) . ']';
        echo '<label for="mf-' . esc_attr($k) . '">' . esc_html($f[0]) . '</label><div>';
        if ($f[1] === 'check') echo '<input id="mf-' . esc_attr($k) . '" type="checkbox" name="' . $n . '" value="1"' . checked($v, '1', false) . '>';
        elseif ($f[1] === 'area') echo '<textarea id="mf-' . esc_attr($k) . '" rows="4" name="' . $n . '">' . esc_textarea($v) . '</textarea>';
        else echo '<input id="mf-' . esc_attr($k) . '" type="' . esc_attr($f[1]) . '" name="' . $n . '" value="' . esc_attr($v) . '">';
        echo '</div>';
    }
    echo '</div>';
}
add_action('save_post_lustra', function ($id) {
    if (!isset($_POST['movi_nonce']) || !wp_verify_nonce(sanitize_key($_POST['movi_nonce']), 'movi_meta') || !current_user_can('edit_post', $id) || (defined('DOING_AUTOSAVE') && DOING_AUTOSAVE)) return;
    $in = isset($_POST['movi_f']) ? (array) wp_unslash($_POST['movi_f']) : [];
    foreach (movi_meta_fields() as $k => $f) {
        $v = $in[$k] ?? '';
        $v = $f[1] === 'area' ? sanitize_textarea_field($v) : ($f[1] === 'url' ? esc_url_raw($v) : ($f[1] === 'number' ? ($v === '' ? '' : absint($v)) : sanitize_text_field($v)));
        $v === '' ? delete_post_meta($id, "_movi_$k") : update_post_meta($id, "_movi_$k", $v);
    }
});
add_filter('manage_lustra_posts_columns', function ($c) { return array_slice($c, 0, 2) + ['price' => 'Бағасы'] + $c; });
add_action('manage_lustra_posts_custom_column', function ($c, $id) { if ($c === 'price') echo esc_html(wp_strip_all_tags(movi_price($id))); }, 10, 2);

/* ---- Шығару көмекшілері ---- */
function movi_m($k, $id = null) { return get_post_meta($id ?: get_the_ID(), "_movi_$k", true); }
function movi_name($id = null) { $id = $id ?: get_the_ID(); $ru = movi_is_ru() ? movi_m('name_ru', $id) : ''; return preg_replace('/(\d) (?=\p{L})/u', "$1\u{a0}", $ru ?: get_the_title($id)); }
function movi_spec($id = null) { return (movi_is_ru() ? movi_m('spec_ru', $id) : '') ?: movi_m('spec', $id); }
function movi_num($n) { return number_format((float) $n, 0, '', "\u{a0}") . "\u{a0}₸"; }
function movi_price($id = null) {
    $p = movi_m('price', $id);
    if (!$p) return esc_html(movi_t('no_price'));
    $s = movi_m('from', $id) ? str_replace('#', movi_num($p), movi_t('from')) : movi_num($p);
    $o = movi_m('old', $id);
    return '<b>' . esc_html($s) . '</b>' . ($o ? ' <s>' . esc_html(movi_num($o)) . '</s>' : '');
}
function movi_off($id = null) { if ($x = (int) movi_m('off', $id)) return $x; $p = (float) movi_m('price', $id); $o = (float) movi_m('old', $id); return $o > $p && $p ? round((1 - $p / $o) * 100) : 0; }
function movi_terms($tax, $id = null) { $t = get_the_terms($id ?: get_the_ID(), $tax); return $t && !is_wp_error($t) ? wp_list_pluck($t, 'slug') : []; }
function movi_term($slug) { $a = MOVI_TYPES[$slug] ?? MOVI_ROOMS[$slug] ?? null; if ($a) return $a[movi_is_ru() ? 1 : 0]; foreach (['lustra_tur', 'lustra_bolme'] as $x) if ($t = get_term_by('slug', $slug, $x)) return $t->name; return $slug; }
function movi_link($id = null) { return movi_url(movi_path_of(get_permalink($id ?: get_the_ID()))); }
function movi_pic($id, $sizes, $attr = []) { return wp_get_attachment_image($id, 'movi-900', false, $attr + ['sizes' => $sizes, 'loading' => 'lazy', 'decoding' => 'async', 'alt' => '']); }
function movi_ask($id = null) { return movi_wa(movi_t('wa_one') . "\n" . movi_name($id) . ' ' . get_permalink($id ?: get_the_ID())); }
function movi_get($args = []) { return get_posts($args + ['post_type' => 'lustra', 'numberposts' => -1, 'orderby' => 'menu_order', 'order' => 'ASC']); }
/** Белгілі люстраны табу: демо кілті бойынша, жоқ болса, ретімен. */
function movi_pick($slugs) {
    $out = []; foreach ((array) $slugs as $s) if ($p = get_page_by_path($s, OBJECT, 'lustra')) $out[] = $p;
    return $out ?: array_slice(movi_get(), 0, count((array) $slugs));
}
