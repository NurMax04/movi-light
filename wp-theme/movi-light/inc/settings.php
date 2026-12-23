<?php
/** Баптаулар беті: Сыртқы түрі → MOVI LIGHT. */
defined('ABSPATH') || exit;

function movi_defaults() {
    return ['variant' => 1, 'phone' => '77001500200', 'open' => 9, 'close' => 19, 'map' => '', 'instagram' => 'https://www.instagram.com/movi_light/'];
}
function movi_opt($k) {
    static $o = null;
    if ($o === null) $o = array_merge(movi_defaults(), array_filter((array) get_option('movi', []), function ($v) { return $v !== ''; }));
    return $o[$k] ?? '';
}
function movi_fields() {
    return [
        'variant' => ['Дизайн нұсқасы', 'select', [1 => '1. Хрусталь (3D люстра)', 2 => '2. Ақ зал (3D серуен)', 3 => '3. Салон (жылы, фото)']],
        'phone' => ['WhatsApp нөмірі', 'text', 'Тек цифр: 77001500200'],
        'instagram' => ['Instagram сілтемесі', 'url', ''],
        'map' => ['Карта сілтемесі', 'url', '2GIS не Google Maps. Бос болса, түйме геолокацияны WhatsApp-тан сұрайды.'],
        'open' => ['Ашылатын сағаты', 'number', ''], 'close' => ['Жабылатын сағаты', 'number', ''],
        'addr_kk' => ['Мекенжай (қазақша)', 'text', ''], 'addr_ru' => ['Мекенжай (орысша)', 'text', ''],
        'h1_kk' => ['Басты тақырып (қазақша)', 'text', ''], 'h1_ru' => ['Басты тақырып (орысша)', 'text', ''],
        'say_kk' => ['Басты беттегі сөйлем (қазақша)', 'text', ''], 'say_ru' => ['Басты беттегі сөйлем (орысша)', 'text', ''],
    ];
}
add_action('admin_menu', function () { add_theme_page('MOVI LIGHT', 'MOVI LIGHT', 'edit_theme_options', 'movi', 'movi_settings_page'); });
add_action('admin_init', function () {
    register_setting('movi', 'movi', ['type' => 'array', 'sanitize_callback' => function ($in) {
        $out = [];
        foreach (movi_fields() as $k => $f) {
            $v = isset($in[$k]) ? trim((string) $in[$k]) : '';
            if ($f[1] === 'url') $v = esc_url_raw($v);
            elseif ($k === 'phone') $v = preg_replace('/\D/', '', $v);
            elseif ($f[1] === 'number' || $f[1] === 'select') $v = $v === '' ? '' : absint($v);
            else $v = sanitize_text_field($v);
            $out[$k] = $v;
        }
        return $out;
    }]);
});
function movi_settings_page() {
    $o = (array) get_option('movi', []); $d = movi_defaults(); $text = json_decode(file_get_contents(MOVI_DIR . '/inc/text.json'), true);
    echo '<div class="wrap"><h1>MOVI LIGHT</h1><form method="post" action="options.php">';
    settings_fields('movi');
    echo '<table class="form-table">';
    foreach (movi_fields() as $k => $f) {
        $v = $o[$k] ?? ''; $hint = $d[$k] ?? ''; $help = is_string($f[2]) ? $f[2] : '';
        if (preg_match('/^(.+)_(kk|ru)$/', $k, $m)) $hint = $text[$m[1]][$m[2]] ?? '';
        echo '<tr><th><label for="m-' . esc_attr($k) . '">' . esc_html($f[0]) . '</label></th><td>';
        if ($f[1] === 'select') {
            echo '<select id="m-' . esc_attr($k) . '" name="movi[' . esc_attr($k) . ']">';
            foreach ($f[2] as $n => $l) echo '<option value="' . (int) $n . '"' . selected((int) ($v ?: $hint), $n, false) . '>' . esc_html($l) . '</option>';
            echo '</select>';
        } else printf('<input id="m-%1$s" name="movi[%1$s]" type="%2$s" value="%3$s" placeholder="%4$s" class="regular-text">', esc_attr($k), esc_attr($f[1]), esc_attr($v), esc_attr($hint));
        if ($help) echo '<p class="description">' . esc_html($help) . '</p>';
        echo '</td></tr>';
    }
    echo '</table>'; submit_button('Сақтау'); echo '</form>';
    movi_import_box();
    echo '</div>';
}

/* ---- Байланыс көмекшілері ---- */
function movi_phone_h() { return preg_replace('/^(\d)(\d{3})(\d{3})(\d{2})(\d{2})$/', '+$1 $2 $3 $4 $5', movi_opt('phone')); }
function movi_wa($text = '') { return 'https://wa.me/' . movi_opt('phone') . ($text ? '?text=' . rawurlencode($text) : ''); }
function movi_map() { return movi_opt('map') ? [movi_opt('map'), movi_t('map')] : [movi_wa(movi_t('geo_wa')), movi_t('geo')]; }
function movi_hours() { return sprintf('%02d:00–%02d:00', movi_opt('open'), movi_opt('close')); }
