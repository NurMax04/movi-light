<?php defined('ABSPATH') || exit; $cat = movi_url('/katalog/');
$steps = [['a_cas_h', 'a_cas_p', 'crystal'], ['a_ins_h', 'a_ins_p', 'inst'], ['a_sta_h', 'a_sta_p', 'stairs']]; $b = 'variants/1/'; ?>
<section class="scene" id="scene" data-src="<?php echo esc_url(movi_asset($b . 'crystal.js')); ?>?v=<?php echo esc_attr(substr(md5_file(MOVI_DIR . "/{$b}crystal.js"), 0, 8)); ?>" data-mode="warm">
  <div class="stage">
    <picture class="poster"><source media="(min-width:900px)" type="image/avif" srcset="<?php echo esc_url(movi_asset($b . 'poster-d.avif')); ?>"><source type="image/avif" srcset="<?php echo esc_url(movi_asset($b . 'poster-m.avif')); ?>"><img src="<?php echo esc_url(movi_asset($b . 'poster-m.webp')); ?>" width="780" height="1688" alt="" fetchpriority="high"></picture>
    <canvas id="crystal" aria-hidden="true"></canvas>
    <div class="step on" data-i="0"><h1><?php movi_e('h1'); ?></h1><p><?php movi_e('say'); ?></p><p class="acts"><a class="btn" href="<?php echo esc_url($cat); ?>"><?php movi_e('go_catalog'); ?></a></p></div>
    <?php foreach ($steps as $i => $s) { ?><div class="step" data-i="<?php echo $i + 1; ?>"><h2><?php movi_e($s[0]); ?></h2><p><?php movi_e($s[1]); ?></p><p class="acts"><a class="btn alt" href="<?php echo esc_url($cat . '?tur=' . $s[2]); ?>"><?php movi_e('a_see'); ?></a></p></div><?php } ?>
    <div class="step" data-i="4"><h2><?php movi_e('a_mod_h'); ?></h2><p><?php movi_e('a_mod_p'); ?></p>
      <div class="temps"><?php foreach (['warm' => '#FFB765', 'mid' => '#FFF0DA', 'cold' => '#BFD9FF'] as $k => $c) printf('<button type="button" data-set="%s" aria-pressed="%s"><i style="background:%s"></i>%s</button>', $k, $k === 'warm' ? 'true' : 'false', $c, esc_html(movi_t($k))); ?><button type="button" class="power" aria-pressed="true" aria-label="<?php echo esc_attr(movi_t('power')); ?>"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v8M6.300 6.800a8 8 0 1 0 11.400 0"/></svg></button></div></div>
  </div>
</section>
<section class="real">
  <h2><?php movi_e('a_real_h'); ?></h2>
  <ul class="rail"><?php foreach (movi_pick(['gold-80', 'amber', 'three-rings', 'curl-sale', 'crystal-rain', 'black-gold-8', 'white-balls', 'triangle-led']) as $post) { setup_postdata($GLOBALS['post'] = $post); get_template_part('parts/card', null, ['sizes' => '(min-width:900px) 330px,68vw', 'wide' => '(min-width:900px) 660px,100vw']); } wp_reset_postdata(); ?></ul>
  <p class="acts"><a class="btn" href="<?php echo esc_url($cat); ?>"><?php echo esc_html(str_replace('#', wp_count_posts('lustra')->publish, movi_t('all_n'))); ?></a></p>
</section>
<section class="size"><?php get_template_part('parts/size'); ?></section>
<section class="store"><?php get_template_part('parts/store'); ?></section>
