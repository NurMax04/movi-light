<?php defined('ABSPATH') || exit; $cat = movi_url('/katalog/'); ?>
<section class="day" id="day">
  <div class="day-in">
    <?php foreach (['day', 'night'] as $k) { ?><div class="<?php echo $k; ?>-pic"><?php movi_img($k, [560, 941], '(min-width:900px) 60vw,(max-aspect-ratio:9/16) 57vh,100vw', 941, 1672, $k === 'day' ? movi_name(movi_pick('gold-80')[0]->ID ?? 0) : '', $k === 'day' ? 'fetchpriority="high"' : 'fetchpriority="low"'); ?></div><?php } ?>
    <div class="day-say on"><h1><?php movi_e('h1'); ?></h1><p><?php movi_e('say'); ?></p><p class="acts"><a class="btn" href="<?php echo esc_url($cat); ?>"><?php movi_e('go_catalog'); ?></a></p></div>
    <p class="day-say line"><?php movi_e('c_day'); ?></p>
    <p class="day-say line"><?php movi_e('c_night'); ?></p>
  </div>
</section>
<section class="quote"><p><?php movi_e('c_quote'); ?></p></section>
<section class="walk" id="walk">
  <div class="walk-in"><div class="walk-row">
    <h2><?php movi_e('c_rooms'); ?></h2>
    <?php foreach (['living' => [941, 1175], 'kitchen' => [1199, 1312], 'stairs' => [941, 1672]] as $k => $s) { ?><a class="walk-room" href="<?php echo esc_url($cat . '?tur=' . $k); ?>"><span><?php movi_img($k, $k === 'kitchen' ? [560, 1100] : [560, 941], '(min-width:900px) 56vw,86vw', $s[0], $s[1]); ?></span><b><?php echo esc_html(movi_term($k)); ?></b></a><?php } ?>
  </div></div>
</section>
<section class="touch" id="touch">
  <div class="t-pic"><?php movi_img('touch', [560, 1122], '100vw', 1122, 1401); ?><canvas class="t-dark" width="256" height="256"></canvas><i class="t-dot"></i></div>
  <div class="t-say"><h2><?php movi_e('c_touch_h'); ?></h2><p><?php movi_e('c_touch_p'); ?></p></div>
</section>
<section class="sel">
  <h2><?php movi_e('c_sel'); ?></h2>
  <ul><?php foreach (movi_pick(['three-rings', 'amber', 'leaf-2', 'curl-sale', 'white-flowers', 'glass-leaves']) as $post) { setup_postdata($GLOBALS['post'] = $post); get_template_part('parts/card', null, ['sizes' => '(min-width:900px) 40vw,70vw', 'wide' => '(min-width:900px) 90vw,100vw']); } wp_reset_postdata(); ?></ul>
  <p class="acts"><a class="btn" href="<?php echo esc_url($cat); ?>"><?php echo esc_html(str_replace('#', wp_count_posts('lustra')->publish, movi_t('all_n'))); ?></a></p>
</section>
<section class="size"><?php get_template_part('parts/size'); ?></section>
<section class="store"><?php get_template_part('parts/store'); ?></section>
