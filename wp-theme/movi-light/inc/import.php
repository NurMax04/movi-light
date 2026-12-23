<?php
/** Дайын 35 люстраны суретімен қоса жүктеу: Сыртқы түрі → MOVI LIGHT → «Люстраларды жүктеу». */
defined('ABSPATH') || exit;

function movi_demo() { return json_decode(file_get_contents(MOVI_DIR . '/demo/catalog.json'), true); }
function movi_demo_image($name, $parent, $title) {
    $src = MOVI_DIR . "/demo/img/$name.webp";
    if (!is_file($src)) return 0;
    require_once ABSPATH . 'wp-admin/includes/image.php';
    $up = wp_upload_bits("movi-$name.webp", null, file_get_contents($src));
    if (!empty($up['error'])) return 0;
    $id = wp_insert_attachment(['post_mime_type' => 'image/webp', 'post_title' => $title, 'post_status' => 'inherit'], $up['file'], $parent);
    wp_update_attachment_metadata($id, wp_generate_attachment_metadata($id, $up['file']));
    update_post_meta($id, '_wp_attachment_image_alt', $title);
    return $id;
}
/** Бір люстраны қосады. Бұрын қосылғанын қайталамайды. */
function movi_import_one($i) {
    $all = movi_demo(); if (!isset($all[$i])) return false;
    $p = $all[$i];
    if (get_page_by_path($p['id'], OBJECT, 'lustra')) return true;
    foreach (['lustra_tur' => MOVI_TYPES, 'lustra_bolme' => MOVI_ROOMS] as $tax => $list) foreach ($list as $slug => $n) if (!term_exists($slug, $tax)) wp_insert_term($n[0], $tax, ['slug' => $slug]);
    $id = wp_insert_post(['post_type' => 'lustra', 'post_status' => 'publish', 'post_title' => $p['name'], 'post_name' => $p['id'], 'post_content' => $p['text'], 'menu_order' => $i]);
    $lines = function ($a) { return implode("\n", array_map(function ($x) { return "$x[0]: $x[1]"; }, $a ?: [])); };
    $meta = ['price' => $p['price'] ?? '', 'old' => $p['old'] ?? '', 'off' => $p['off'] ?? '', 'from' => !empty($p['from']) ? '1' : '', 'sale' => !empty($p['sale']) ? '1' : '', 'wide' => !empty($p['wide']) ? '1' : '', 'spec' => $p['spec'],
        'name_ru' => $p['ru']['name'], 'spec_ru' => $p['ru']['spec'], 'text_ru' => $p['ru']['text'], 'params' => $lines($p['params'] ?? []), 'params_ru' => $lines($p['ru']['params'] ?? []), 'post' => 'https://www.instagram.com/p/' . $p['post'] . '/'];
    $pics = $p['imgs'] ?? [$p['id']]; $ids = [];
    foreach ($pics as $n) if ($a = movi_demo_image($n, $id, $p['name'])) $ids[] = $a;
    if ($ids) set_post_thumbnail($id, array_shift($ids));
    $meta['gallery'] = implode(',', $ids);
    foreach ($meta as $k => $v) if ($v !== '') update_post_meta($id, "_movi_$k", $v);
    wp_set_object_terms($id, [$p['cat']], 'lustra_tur'); wp_set_object_terms($id, $p['rooms'] ?? [], 'lustra_bolme');
    return true;
}
add_action('wp_ajax_movi_import', function () {
    check_ajax_referer('movi_import'); if (!current_user_can('import')) wp_send_json_error();
    $i = absint($_POST['i'] ?? 0); movi_import_one($i); wp_send_json_success(['total' => count(movi_demo())]);
});
function movi_import_box() {
    $n = count(movi_demo()); ?>
    <hr><h2>Дайын люстралар</h2><p>Instagram парақшасынан жиналған <?php echo (int) $n; ?> үлгіні суретімен қоса қосады. Бұрын қосылғандары қайталанбайды.</p>
    <p><button class="button button-secondary" id="movi-imp">Люстраларды жүктеу</button> <span id="movi-imp-s"></span></p>
    <script>document.getElementById('movi-imp').onclick=async function(){this.disabled=true;const s=document.getElementById('movi-imp-s');for(let i=0;i<<?php echo (int) $n; ?>;i++){s.textContent=(i+1)+' / <?php echo (int) $n; ?>';const b=new URLSearchParams({action:'movi_import',i,_ajax_nonce:'<?php echo esc_js(wp_create_nonce('movi_import')); ?>'});await fetch(ajaxurl,{method:'POST',body:b})}s.textContent='Дайын';this.disabled=false}</script>
<?php }
add_action('admin_notices', function () {
    if (!current_user_can('import') || get_posts(['post_type' => 'lustra', 'numberposts' => 1, 'post_status' => 'any'])) return;
    echo '<div class="notice notice-info"><p>MOVI LIGHT: каталог әзірге бос. <a href="' . esc_url(admin_url('themes.php?page=movi')) . '">Дайын 35 люстраны жүктеу</a></p></div>';
});
