<?php defined('ABSPATH') || exit; $cat = movi_url('/katalog/'); $hall = movi_pick(['three-rings', 'black-gold-8', 'glass-leaves', 'ribbon', 'stairs-wave', 'white-bells', 'gold-80', 'kitchen-black', 'leaf-2', 'curl-6']); $teal = movi_pick('teal-stones')[0] ?? null; ?>
<section class="gate" id="gate">
  <div class="gate-in">
    <div class="gate-room"><div class="gr"><?php movi_img('room', [560, 820, 1122], '(min-width:900px) 100vw,(max-aspect-ratio:2/3) 67vh,100vw', 1122, 1821, movi_t('b_in_p'), 'fetchpriority="high"'); ?></div></div>
    <canvas class="gate-wall" aria-hidden="true"></canvas>
    <div class="gate-say"><h1><?php movi_e('h1'); ?></h1><p><?php movi_e('say'); ?></p><p class="acts"><a class="btn" href="<?php echo esc_url($cat); ?>"><?php movi_e('go_catalog'); ?></a></p></div>
    <div class="gate-in-say"><h2><?php movi_e('b_in_h'); ?></h2><p><?php movi_e('b_in_p'); ?></p><?php if ($teal) { ?><p class="acts"><a class="btn" href="<?php echo esc_url(movi_link($teal->ID)); ?>"><?php movi_e('more'); ?></a></p><?php } ?></div>
  </div>
</section>
<section class="hall" id="hall" style="--n:<?php echo count($hall); ?>">
  <div class="hall-in"><svg class="hall-bg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><?php foreach ([['a', 0, 1, '#E3EBEB'], ['b', 1, 0, '#E9F0F0'], ['c', -1, 0, '#DCE7E7'], ['d', 0, -1, '#B9CBCD']] as $g) printf('<linearGradient id="h%s" x1="%d" y1="%d" x2="%d" y2="%d"><stop stop-color="%s"/><stop offset="1" stop-color="#FDFEFE"/></linearGradient>', $g[0], $g[1] < 0, $g[2] < 0, $g[1] > 0, $g[2] > 0, $g[3]); ?></defs><path fill="#fff" d="M0 0h100v100H0z"/><path fill="url(#ha)" d="M0 0h100L54 40.5h-8z"/><path fill="url(#hb)" d="M0 0l46 40.5V48L0 100z"/><path fill="url(#hc)" d="M100 0L54 40.5V48l46 52z"/><path fill="url(#hd)" d="M0 100l46-52h8l46 52z"/></svg>
    <h2><?php movi_e('b_hall_h'); ?></h2>
    <div class="world">
      <?php for ($i = 0; $i < count($hall) + 2; $i++) echo '<i class="lamp" style="--i:' . $i . '"></i><i class="shine" style="--i:' . $i . '"></i>'; ?>
      <?php foreach ($hall as $i => $p) { ?><a class="frame <?php echo $i % 2 ? 'r' : 'l'; ?>" style="--i:<?php echo $i; ?>" href="<?php echo esc_url(movi_link($p->ID)); ?>"><span><?php echo movi_pic(get_post_thumbnail_id($p->ID), '(min-width:900px) 430px,46vw'); ?></span><b><?php echo esc_html(movi_name($p->ID)); ?></b></a><?php } ?>
      <a class="end" style="--i:<?php echo count($hall); ?>" href="<?php echo esc_url($cat); ?>"><b><?php movi_e('b_end'); ?></b><span class="btn"><?php echo esc_html(str_replace('#', wp_count_posts('lustra')->publish, movi_t('all_n'))); ?></span></a>
    </div>
  </div>
</section>
<section class="kinds">
  <h2><?php movi_e('b_types'); ?></h2>
  <ul><?php foreach (['inst' => 'amber', 'crystal' => 'oval-120', 'ring' => 'ice-rings', 'arm' => 'gold-crystal', 'pend' => 'bubbles'] as $s => $x) { $t = get_term_by('slug', $s, 'lustra_tur'); $p = movi_pick($x)[0] ?? null; if (!$t || !$p) continue; ?>
    <li><a href="<?php echo esc_url($cat . '?tur=' . $s); ?>"><span class="k-pic"><?php echo movi_pic(get_post_thumbnail_id($p->ID), '140px'); ?></span><b><?php echo esc_html(movi_term($s)); ?></b><small><?php echo (int) $t->count; ?></small></a></li><?php } ?></ul>
</section>
<?php $ball = movi_pick('white-balls')[0] ?? null; if ($ball) { ?>
<section class="modes" data-mode="mid">
  <div class="m-pic"><?php echo movi_pic(get_post_thumbnail_id($ball->ID), '(min-width:900px) 50vw,100vw', ['alt' => movi_t('modes_alt')]); ?><i class="warm"></i><i class="cold"></i></div>
  <div class="m-say"><h2><?php movi_e('modes_h'); ?></h2><p><?php movi_e('modes_p'); ?></p>
    <div class="m-set"><?php foreach (['warm' => ['#FFC27A', 86], 'mid' => ['#FFF3DF', 116], 'cold' => ['#CFE3FF', 146]] as $k => $c) { $d = 'M6 9L54 38V' . ($c[1] - 3) . 'L6 ' . ($c[1] - 32) . 'Z'; ?><button type="button" data-set="<?php echo $k; ?>" aria-pressed="<?php echo $k === 'mid' ? 'true' : 'false'; ?>"><svg viewBox="0 0 60 <?php echo $c[1] + 4; ?>" aria-hidden="true"><path d="<?php echo $d; ?>" fill="<?php echo $c[0]; ?>" stroke="<?php echo $c[0]; ?>" stroke-width="8" stroke-linejoin="round"/></svg><?php movi_e($k); ?></button><?php } ?></div>
    <p class="acts"><a class="btn alt" href="<?php echo esc_url(movi_link($ball->ID)); ?>"><?php movi_e('modes_btn'); ?></a></p></div>
</section><?php } ?>
<section class="size"><?php get_template_part('parts/size'); ?></section>
<section class="store"><?php get_template_part('parts/store'); ?></section>
