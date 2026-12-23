<?php /** Каталог беті: /katalog/ */
get_header(); global $wp_query; $n = $wp_query->post_count; $count = [];
foreach ($wp_query->posts as $p) foreach (array_merge(movi_terms('lustra_tur', $p->ID), movi_terms('lustra_bolme', $p->ID), movi_m('sale', $p->ID) ? ['sale'] : []) as $k) $count[$k] = ($count[$k] ?? 0) + 1;
$chips = ['' => movi_t('all'), 'sale' => movi_t('sale')]; foreach (MOVI_TYPES + MOVI_ROOMS as $s => $x) $chips[$s] = movi_term($s); ?>
<section class="cat">
  <h1><?php movi_e('catalog'); ?></h1>
  <div class="chips" data-found="<?php echo esc_attr(movi_t('found')); ?>"><ul aria-label="<?php echo esc_attr(movi_t('types')); ?>"><?php foreach ($chips as $s => $l) if (!$s || !empty($count[$s])) printf('<li><button class="chip" type="button" data-f="%s" aria-pressed="%s">%s <small>%d</small></button></li>', esc_attr($s), $s ? 'false' : 'true', esc_html($l), $s ? $count[$s] : $n); ?></ul></div>
  <p class="sr" id="found" role="status"></p>
  <ul class="grid" id="grid">
    <?php while (have_posts()) { the_post(); get_template_part('parts/card'); } ?>
    <li class="ask"><p><?php movi_e('ask'); ?></p><a class="btn" href="<?php echo esc_url(movi_wa(movi_t('ask_wa'))); ?>"><?php movi_e('ask_btn'); ?></a></li>
  </ul>
  <p class="empty" hidden><?php movi_e('empty'); ?></p>
</section>
<?php get_footer();
