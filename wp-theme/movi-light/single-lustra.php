<?php /** Бір люстраның беті: /katalog/аты/ */
get_header(); the_post(); $id = get_the_ID(); $wide = movi_m('wide');
$pics = array_filter(array_merge([get_post_thumbnail_id()], array_map('absint', explode(',', (string) movi_m('gallery')))));
$text = (movi_is_ru() ? movi_m('text_ru') : '') ?: wp_strip_all_tags(get_the_content());
$params = (movi_is_ru() ? movi_m('params_ru') : '') ?: movi_m('params'); $insta = movi_m('post'); ?>
<article class="item<?php echo $wide ? ' item-wide' : ''; ?>">
  <div class="shots">
    <div class="shots-row"><?php foreach ($pics as $i => $a) echo wp_get_attachment_image($a, 'movi-900', false, ['class' => $i ? '' : 'shot', 'sizes' => $wide ? '(min-width:900px) 100vw,100vw' : '(min-width:900px) 52vw,100vw', 'alt' => movi_name(), 'loading' => $i ? 'lazy' : 'eager', 'fetchpriority' => $i ? 'auto' : 'high', 'decoding' => 'async']); ?></div>
    <?php if (count($pics) > 1) { ?><div class="thumbs"><?php foreach ($pics as $i => $a) printf('<button type="button" aria-label="%s %d"%s>%s</button>', esc_attr(movi_t('photo_n')), $i + 1, $i ? '' : ' aria-current="true"', wp_get_attachment_image($a, 'movi-360', false, ['alt' => '', 'loading' => 'lazy', 'sizes' => '72px'])); ?></div><?php } ?>
  </div>
  <div class="info">
    <a class="back" href="<?php echo esc_url(movi_url('/katalog/')); ?>"><?php movi_e('back_cat'); ?></a>
    <h1><?php echo esc_html(movi_name()); ?></h1>
    <p class="price<?php echo movi_m('price') ? '' : ' q'; ?>"><?php echo movi_price(); // phpcs:ignore ?></p>
    <p class="text"><?php echo nl2br(esc_html($text)); ?></p>
    <?php if ($params) { ?><dl class="facts"><?php foreach (preg_split('/\R/', trim($params)) as $l) { [$k, $v] = array_map('trim', explode(':', $l, 2)) + ['', '']; if ($v) echo '<div><dt>' . esc_html($k) . '</dt><dd>' . esc_html($v) . '</dd></div>'; } ?></dl><?php } ?>
    <div class="acts"><a class="btn" href="<?php echo esc_url(movi_ask()); ?>"><?php movi_e(movi_m('price') ? 'order' : 'ask_price'); ?></a><button class="btn alt pick" type="button" aria-pressed="false" data-text data-id="<?php echo (int) $id; ?>" data-name="<?php echo esc_attr(movi_name()); ?>" data-url="<?php echo esc_url(get_permalink()); ?>"><?php movi_e('add'); ?></button></div>
    <?php if ($insta) { ?><a class="more" href="<?php echo esc_url($insta); ?>" rel="noopener"><?php movi_e('post'); ?></a><?php } ?>
  </div>
</article>
<?php $rel = array_slice(array_values(array_filter(movi_get(['tax_query' => [['taxonomy' => 'lustra_tur', 'field' => 'slug', 'terms' => movi_terms('lustra_tur')]]]), function ($p) use ($id) { return $p->ID !== $id && !movi_m('wide', $p->ID); })), 0, 4);
if ($rel) { ?><section class="rel"><h2><?php movi_e('related'); ?></h2><ul class="grid"><?php foreach ($rel as $r) { setup_postdata($GLOBALS['post'] = $r); get_template_part('parts/card'); } wp_reset_postdata(); ?></ul></section><?php }
get_footer();
